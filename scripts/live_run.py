#!/usr/bin/env python3
"""
Live run of Deposit Court on GenLayer studionet, driven by glkit.LiveRun
(https://github.com/yoyoblair333-wq/glkit). Resumable; every transaction is
recorded in live/run.json and rendered to docs/LIVE_EVIDENCE.md with
`python -m glkit evidence live/run.json docs/LIVE_EVIDENCE.md --refresh`.

The demo deployment uses day_seconds=60 so the deadlines can pass during the run.

Lease 1 (dispute + judge): 2 GEN deposit, receipts needed over 0.4 GEN.
  line 0  bedroom wall repair 0.9 GEN, receipt page (demo invoice) shows $1,250.00
  line 1  repaint living room 0.5 GEN, no receipt, tenant: "faded from normal living"
  line 2  unpaid rent 0.3 GEN, undisputed
  expected: ALLOW / DENY / ALLOW  -> landlord 1.2 GEN, tenant 0.8 GEN
Lease 2 (no statement in time): statement_days=1 (60 s); posting late reverts,
  refund_late returns the whole 1 GEN deposit.
"""

import os
import sys
import time
import json

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.environ.get("GLKIT_PATH", os.path.join(os.path.dirname(ROOT), "glkit")))

from glkit import LiveRun  # noqa: E402

GEN = 10 ** 18
RECEIPT = "https://yoyoblair333-wq.github.io/depositcourt/demo/invoice-1042.html"
LINES = [
    ["Bedroom wall repair", str(9 * GEN // 10),
     "Three holes about 4 inches across in the bedroom drywall, patched and repainted.", RECEIPT, "$1,250.00"],
    ["Repaint living room", str(5 * GEN // 10), "Living room walls repainted at move-out.", "", ""],
    ["Unpaid October rent (partial)", str(3 * GEN // 10), "October rent was short per the rent ledger.", "", ""],
]
RESPONSES = {
    "0": "There were a couple of small holes from hanging pictures, nothing like fist-sized.",
    "1": "I lived there 18 months. The paint was faded from normal living, nothing was damaged.",
}


def main():
    run = LiveRun(os.path.join(ROOT, "live", "run.json"), roles=["owner", "landlord", "tenant"],
                  keys_path=os.path.join(ROOT, "live", ".keys.json")).connect()
    dc = run.deploy("deploy_deposit_court", "owner", os.path.join(ROOT, "contracts", "deposit_court.py"), [60])
    tenant = run.s["roles"]["tenant"]

    # ---- lease 1: statement, dispute, judge
    run.write("open_lease_1", "landlord", dc, "open_lease",
              [tenant, 2 * GEN, "Unit 4B, 12 Elm St (demo)", "2025-05-01", 3, 5, 4 * GEN // 10, "No pets."])
    run.write("fund_lease_1", "tenant", dc, "fund", [1], value=2 * GEN)
    run.write("move_out_lease_1", "tenant", dc, "move_out", [1])
    run.write("post_statement_lease_1", "landlord", dc, "post_statement", [1, json.dumps(LINES)])
    run.write("dispute_lease_1", "tenant", dc, "dispute", [1, json.dumps(RESPONSES)])
    run.write("judge_lease_1", "tenant", dc, "judge", [1], fee="llm")
    run.note("lease_1", run.read(dc, "get_lease", [1]))

    # ---- lease 2: no statement in time
    run.write("open_lease_2", "landlord", dc, "open_lease",
              [tenant, GEN, "Unit 2A, 12 Elm St (demo)", "2026-01-15", 1, 1, 0, ""])
    run.write("fund_lease_2", "tenant", dc, "fund", [2], value=GEN)
    run.write("move_out_lease_2", "tenant", dc, "move_out", [2])
    if not run.step("post_statement_late_must_revert"):
        time.sleep(90)
    run.write("post_statement_late_must_revert", "landlord", dc, "post_statement", [2, json.dumps(LINES[2:])])
    run.write("refund_late_lease_2", "tenant", dc, "refund_late", [2])
    run.note("lease_2", run.read(dc, "get_lease", [2]))

    run.note("balance_landlord", run.read(dc, "balance_of", [run.s["roles"]["landlord"]]))
    run.note("balance_tenant", run.read(dc, "balance_of", [tenant]))
    run.write("withdraw_landlord", "landlord", dc, "withdraw", [])
    run.write("withdraw_tenant", "tenant", dc, "withdraw", [])
    if (run.step("withdraw_landlord") or {}).get("execution") != "SUCCESS" or \
            (run.step("withdraw_landlord") or {}).get("result") != "MAJORITY_AGREE":
        # studionet canceled the first try (NO_MAJORITY, no votes); send it again
        run.write("withdraw_landlord_retry", "landlord", dc, "withdraw", [])
    run.write("withdraw_twice_must_revert", "tenant", dc, "withdraw", [])
    run.note("stats", run.read(dc, "stats", []))
    run.finish()


if __name__ == "__main__":
    main()
