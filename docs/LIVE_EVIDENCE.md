# Live evidence

Rendered by `glkit evidence` from the live-run JSON, which the run script wrote from chain data. Test-network GEN has no value; all keys are throwaway test keys.

Network: Genlayer Studio Network

## Contracts

| Deploy step | Address |
|---|---|
| deploy_deposit_court | [`0x197bC656442B3d24A450D8bf1eedCe5ba9089887`](https://explorer-studio.genlayer.com/address/0x197bC656442B3d24A450D8bf1eedCe5ba9089887) |

## Roles (throwaway keys)

| Role | Address |
|---|---|
| owner | `0xAbFDd0F03CB4FDfF4fc287d0D8560DfE7A074455` |
| landlord | `0x902b3D87553350772708A696753a3e25406d7238` |
| tenant | `0xcC324A8fd8737878069d07751aCd18F4cF48C4a3` |

## Transactions

| # | Step | Tx | Status | Consensus | Leader execution | Votes | Contract error |
|---|---|---|---|---|---|---|---|
| 1 | deploy_deposit_court | [`0x17108f01…704c8c`](https://explorer-studio.genlayer.com/tx/0x17108f012cabb8ad2bf3701644e2a75733138baa92da9ba7aa2e144257704c8c) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 2 | open_lease_1 | [`0xa03a7ebc…12bebb`](https://explorer-studio.genlayer.com/tx/0xa03a7ebc3c43e1c87096e9bf756c6f04268c9175cbae802b0871e0738412bebb) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 4, idle 1 |  |
| 3 | fund_lease_1 | [`0xf8e87dfc…420424`](https://explorer-studio.genlayer.com/tx/0xf8e87dfc0c7c7c348d1dfa466909eb487d4bbec9c2ff03aa857d0d763f420424) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 4 | move_out_lease_1 | [`0xfa3645d5…fa9f23`](https://explorer-studio.genlayer.com/tx/0xfa3645d567db832fb75fff8fa78fc28679966ec5aead9719b85225c301fa9f23) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 4, idle 1 |  |
| 5 | post_statement_lease_1 | [`0x20066261…c75d35`](https://explorer-studio.genlayer.com/tx/0x2006626115fc89b9c59e61c973470994c1624f1d7743c759f5fc30a35fc75d35) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 6 | dispute_lease_1 | [`0xd9c1ab54…0a91f4`](https://explorer-studio.genlayer.com/tx/0xd9c1ab540b2a820b00176642b5bf7f890aa30ccada77913834980d332f0a91f4) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 7 | judge_lease_1 | [`0xd2b6171b…a891b8`](https://explorer-studio.genlayer.com/tx/0xd2b6171b8f5a54824c9d0b7004d0d557a03bf773c5a72a176e54fe4557a891b8) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 8 | open_lease_2 | [`0xe56d8f9b…18832e`](https://explorer-studio.genlayer.com/tx/0xe56d8f9bd966ec0fe76c298d858c95b9597412451196ee9a76a513bfa218832e) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 9 | fund_lease_2 | [`0x25834b8f…92cf7f`](https://explorer-studio.genlayer.com/tx/0x25834b8fcf2e470fa7380ef30aa7adb471bfe00ee279b6efdcfdf6265f92cf7f) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 10 | move_out_lease_2 | [`0x56123ab1…734648`](https://explorer-studio.genlayer.com/tx/0x56123ab11ff481185dc92c349215edb7a338e46426822898098a73f3eb734648) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 11 | post_statement_late_must_revert | [`0x5fd53a9c…772270`](https://explorer-studio.genlayer.com/tx/0x5fd53a9ce8aea959a4c3f3004d0f6579a8e03124185bba1e18e0794a33772270) | finalized/accepted | MAJORITY_AGREE | ERROR | agree 4, idle 1 | [EXPECTED] statement deadline passed (2026-11-30T20:15:30Z); the tenant is owed a full refund |
| 12 | refund_late_lease_2 | [`0x15a1df01…6efe38`](https://explorer-studio.genlayer.com/tx/0x15a1df01ff21f7173e928e58187a5720d1800cfa3ae070e032b29d64406efe38) | finalized/accepted | MAJORITY_AGREE | SUCCESS | agree 3, idle 2 |  |
| 13 | withdraw_landlord | [`0x22f9f3af…05283a`](https://explorer-studio.genlayer.com/tx/0x22f9f3af7ad27854a6ae825e0705cbb997e6c5daf7ae9f904c77976f5a05283a) | canceled/None | NO_MAJORITY | SUCCESS |  |  |
| 14 | withdraw_tenant | [`0x0b8a77ae…05f55a`](https://explorer-studio.genlayer.com/tx/0x0b8a77aefcfe599b7591b58710d8737e3b4d5f1c87a5a313ea3a47679b05f55a) | canceled/None | NO_MAJORITY | SUCCESS |  |  |
| 15 | withdraw_landlord_retry | [`0x5a09a7f1…968276`](https://explorer-studio.genlayer.com/tx/0x5a09a7f17de3f608ad099e39dada41e3bfe2673374c246e7f01283c3f8968276) | canceled/None | NO_MAJORITY | SUCCESS |  |  |
| 16 | withdraw_twice_must_revert | [`0x90eaff07…f2e20f`](https://explorer-studio.genlayer.com/tx/0x90eaff078cc050331aace26918f9eb0abf2ff43541faf849022055f16ff2e20f) | canceled/None | NO_MAJORITY | SUCCESS |  |  |

## State read back from the contracts

### lease_1

```json
{
 "address_label": "Unit 4B, 12 Elm St (demo)",
 "created_at": "2026-11-30T20:12:17Z",
 "decisions": [
  "ALLOW",
  "DENY",
  "ALLOW"
 ],
 "deposit": "2000000000000000000",
 "detail": {
  "0": {
   "class": "DAMAGE",
   "decision": "ALLOW",
   "receipt": "VERIFIED",
   "why": "Large 4‐inch holes exceed normal picture‐hanging wear."
  },
  "1": {
   "class": "WEAR_AND_TEAR",
   "decision": "DENY",
   "receipt": "NOT_NEEDED",
   "why": "Paint fading after 18 months is ordinary wear."
  }
 },
 "dispute_days": 5,
 "dispute_due": "2026-11-30T20:17:53Z",
 "funded": "2000000000000000000",
 "id": 1,
 "landlord": "0x902b3D87553350772708A696753a3e25406d7238",
 "lines": [
  {
   "amount": "900000000000000000",
   "item": "Bedroom wall repair",
   "reason": "Three holes about 4 inches across in the bedroom drywall, patched and repainted.",
   "receipt_total": "$1,250.00",
   "receipt_url": "https://yoyoblair333-wq.github.io/depositcourt/demo/invoice-1042.html"
  },
  {
   "amount": "500000000000000000",
   "item": "Repaint living room",
   "reason": "Living room walls repainted at move-out.",
   "receipt_total": "",
   "receipt_url": ""
  },
  {
   "amount": "300000000000000000",
   "item": "Unpaid October rent (partial)",
   "reason": "October rent was short per the rent ledger.",
   "receipt_total": "",
   "receipt_url": ""
  }
 ],
 "move_in": "2025-05-01",
 "moved_out_at": "2026-11-30T20:12:41Z",
 "outcome": "JUDGED",
 "receipt_over": "400000000000000000",
 "responses": {
  "0": "There were a couple of small holes from hanging pictures, nothing like fist-sized.",
  "1": "I lived there 18 months. The paint was faded from normal living, nothing was damaged."
 },
 "settled_at": "2026-11-30T20:13:20Z",
 "state": "SETTLED",
 "statement_at": "2026-11-30T20:12:53Z",
 "statement_days": 3,
 "statement_due": "2026-11-30T20:15:41Z",
 "tenant": "0xcC324A8fd8737878069d07751aCd18F4cF48C4a3",
 "terms": "No pets.",
 "to_landlord": "1200000000000000000",
 "to_tenant": "800000000000000000"
}
```

### lease_2

```json
{
 "address_label": "Unit 2A, 12 Elm St (demo)",
 "created_at": "2026-11-30T20:14:05Z",
 "decisions": [],
 "deposit": "1000000000000000000",
 "detail": {},
 "dispute_days": 1,
 "dispute_due": "",
 "funded": "1000000000000000000",
 "id": 2,
 "landlord": "0x902b3D87553350772708A696753a3e25406d7238",
 "lines": [],
 "move_in": "2026-01-15",
 "moved_out_at": "2026-11-30T20:14:30Z",
 "outcome": "LATE_REFUND",
 "receipt_over": "0",
 "responses": {},
 "settled_at": "2026-11-30T20:16:24Z",
 "state": "SETTLED",
 "statement_at": "",
 "statement_days": 1,
 "statement_due": "2026-11-30T20:15:30Z",
 "tenant": "0xcC324A8fd8737878069d07751aCd18F4cF48C4a3",
 "terms": "",
 "to_landlord": "0",
 "to_tenant": "1000000000000000000"
}
```

### balance_landlord

```json
"1200000000000000000"
```

### balance_tenant

```json
"1800000000000000000"
```

### stats

```json
{
 "chargeable": [
  "DAMAGE",
  "CLEANING",
  "UNPAID_RENT"
 ],
 "classes": [
  "DAMAGE",
  "CLEANING",
  "UNPAID_RENT",
  "WEAR_AND_TEAR",
  "UNCLEAR"
 ],
 "day_seconds": 60,
 "leases": 2,
 "max_lines": 10,
 "owner": "0xAbFDd0F03CB4FDfF4fc287d0D8560DfE7A074455",
 "schema": "depositcourt.v1"
}
```

Run finished at 2026-11-30T21:25:40Z.
