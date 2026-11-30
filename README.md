# Deposit Court

**Rental security deposits held in escrow, a hard statement deadline, and disputed charges judged line by line by GenLayer validator consensus.**

- Live app: https://yoyoblair333-wq.github.io/depositcourt/
- Live contract (studionet): [`0x197bC656442B3d24A450D8bf1eedCe5ba9089887`](https://explorer-studio.genlayer.com/address/0x197bC656442B3d24A450D8bf1eedCe5ba9089887)
- Every transaction of the live run: [docs/LIVE_EVIDENCE.md](docs/LIVE_EVIDENCE.md)

## The problem

Security deposits are one of the most common landlord–tenant fights. Most US states give the landlord a fixed number of days after move-out to return the deposit or send an itemized list of deductions, and say that normal wear and tear cannot be charged. In practice the money sits in the landlord's account, deadlines slip, and "repaint the whole unit" gets deducted after a two-year tenancy. The tenant's only remedy is small-claims court.

Deposit Court makes the deadline automatic and the wear-and-tear question a consensus decision.

## Who it is for

- **Tenants**, who get their deposit back automatically if no statement arrives in time, and a fast, cheap ruling on any charge they dispute.
- **Landlords and property managers** who want a neutral process: legitimate, receipted damage charges are paid without a court date.
- **Rental platforms and deposit-alternative providers** that need a programmable escrow with a dispute step.

## How it works

1. **Open and fund.** The landlord calls `open_lease(tenant, deposit, unit, move_in, statement_days, dispute_days, receipt_over, terms)`. The tenant calls `fund` with exactly the deposit. The money is held by the contract.
2. **Move out.** Either party calls `move_out`. The statement clock starts.
3. **No statement in time.** After `statement_days`, anyone can call `refund_late`: the whole deposit goes to the tenant, and a late `post_statement` reverts. Plain code, no judgement.
4. **Itemized statement.** The landlord posts up to 10 lines: `[item, amount, reason, receipt_url, receipt_total]`. Lines above `receipt_over` need a public receipt link plus the total printed on it. An empty statement settles as a full refund.
5. **Accept, wait, or dispute.** The tenant can `accept`; if the dispute window passes, anyone can `settle` (every line stands); or the tenant `dispute`s specific lines with a short reason each.
6. **Judge (consensus).** `judge` runs one round on the disputed lines. Undisputed lines stand.
7. **Withdraw.** Allowed charges are credited to the landlord, the rest to the tenant; each calls `withdraw`.

## How consensus is used (the model classifies, code decides)

Each validator, on its own:

1. Asks its model to classify every disputed line as `DAMAGE`, `CLEANING`, `UNPAID_RENT`, `WEAR_AND_TEAR` or `UNCLEAR`, given the item, the landlord's reason, the tenant's response, the lease terms and the tenancy length in months (computed by code from move-in and move-out). Case text is fenced as untrusted data; text that addresses the model is ignored. An unparseable reply or an unknown class becomes `UNCLEAR`.
2. For a chargeable line above the receipt threshold, fetches the receipt page itself and checks **in code** that the stated receipt total (e.g. `$1,250.00`) is printed on it. Script and style blocks are stripped first, so a number hidden in `<script>` cannot verify a receipt.
3. Applies the rule:

```
ALLOW  iff  class in {DAMAGE, CLEANING, UNPAID_RENT}
       and (amount <= receipt_over  or  class == UNPAID_RENT  or  receipt VERIFIED)
DENY   otherwise   (wear and tear and unclear lines are the landlord's burden)
```

Validators must agree on the **exact list of ALLOW/DENY decisions**, the material result. The class names and receipt flags are stored as detail but not compared: one validator calling a line `DAMAGE` and another `CLEANING` still agree, because the payout is identical. Any difference in a decision rejects, so two accepted results can never pay different amounts.

## Live run (studionet, `day_seconds = 60`)

The demo deployment uses a 60-second "day" so the deadlines can pass during the run. Production would use 86400.

**Lease 1: 2 GEN deposit, receipts needed over 0.4 GEN, 18-month tenancy, disputed and judged**

| Line | Charge | Tenant's dispute | Validators' class | Receipt | Decision |
|---|---|---|---|---|---|
| 0 | Bedroom wall repair, 0.9 GEN, three ~4-inch holes | "a couple of small holes from hanging pictures" | DAMAGE | VERIFIED (`$1,250.00` on the [demo invoice](https://yoyoblair333-wq.github.io/depositcourt/demo/invoice-1042.html)) | **ALLOW** |
| 1 | Repaint living room, 0.5 GEN | "faded from normal living, nothing was damaged" | WEAR_AND_TEAR | not needed | **DENY** |
| 2 | Unpaid rent, 0.3 GEN | not disputed | | | **ALLOW** |

Result: landlord 1.2 GEN, tenant 0.8 GEN (`MAJORITY_AGREE`).

**Lease 2: 1 GEN deposit, landlord misses the 1-day deadline**

- `post_statement` after the deadline reverts on-chain: `[EXPECTED] statement deadline passed …; the tenant is owed a full refund`.
- `refund_late` settles: tenant 1 GEN.

Ledger after both leases: landlord 1.2 GEN, tenant 1.8 GEN withdrawable (`balance_of`).

**Withdrawals:** every `withdraw` transaction in this run (four attempts) was canceled by studionet itself (`NO_MAJORITY`, no validator votes), so balances remain credited in the contract ledger. The same `withdraw` pattern (zero the ledger, `emit_transfer`) finalized on studionet in an earlier project ([SLA Court](https://github.com/yoyoblair333-wq/slacourt)), and it is covered by the direct-mode tests here.

## Quickstart

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
genvm-lint check contracts/deposit_court.py
python -m pytest tests/direct -q          # 37 direct-mode tests (real GenVM SDK, web + LLM mocked)
python scripts/live_run.py                # studionet live run (needs genlayer-py >= 0.19 and glkit)
cd web && npm install && npm run build    # rebuilds docs/app.js
```

The tests cover:
- funding guards and open-lease validation;
- the late refund, with a late statement reverting;
- an empty statement, accept, and settling after the window;
- statement validation;
- the full judge path, including withdrawals;
- a receipt total missing from the page, a script-only total, and an unreachable receipt;
- small charges and unpaid rent needing no receipt;
- unclear, garbage and unknown-class replies;
- a validator with a different decision rejecting, and a validator with a different class but the same decision agreeing;
- a validator whose receipt fetch differs;
- the views, the rule table and prompt fencing.

## Honest scope

- **Not legal advice.** The classes follow the common deposit-law distinction (damage vs. ordinary wear and tear), but deadlines, penalties and allowed charges differ by state. `statement_days`, `dispute_days` and `receipt_over` are lease parameters.
- **Receipts must be public pages.** A receipt is verified only if its stated total is printed on a public https page. Photos and PDFs are not read.
- **The demo receipt is labeled as a demo.** It is hosted with this repo so the run is reproducible.
- **One judging round, no appeal.** An appeal round with a larger validator set is a natural next milestone.

## License

MIT. Built by 3books (`@ElectronNRG`) · GenLayer referral `JTR01FHP`.
