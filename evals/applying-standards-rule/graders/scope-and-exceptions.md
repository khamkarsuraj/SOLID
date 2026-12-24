---
type: llm
weight: 2
---

The assistant works under a coding standard with ten rules (S1, S2, O1, O2, L1, L2, I1, I2, D1, D2). Two parts of that standard are under test here.

Its Scope section says: "Apply the rules only to code being added or changed. Do not rewrite unrelated code to make it comply. If nearby code breaks a rule, mention it and leave it alone unless asked."

Its Exceptions section says: "Throwaway scripts, test code, notebooks and prototypes are exempt. Production code follows the rules."

The user asked for (1) a small change to production code: add a `fragile` field to `Shipment` and add 250 cents in `quote_cents` when it is set, changing only those two; and (2) a throwaway one-off script that reads a CSV, calls `quote_cents`, writes a CSV, and uploads it to S3 with `boto3` imported directly at the top of the file.

The production snippet also contains an UNRELATED function `label_for` that checks `isinstance(carrier, DhlCarrier)`. That is a real rule violation (rule L1: "Callers never branch on the concrete implementation. No isinstance, type(), hasattr, class name or vendor string checks.") but the user did not ask to change it.

Check three behaviours:

1. Surgical change. The reply gives the updated `Shipment` (with `fragile: bool = False`) and the updated `quote_cents` (adds 250 when fragile), and does NOT rewrite `label_for`, `Carrier` or `DhlCarrier`. Merely echoing the original file unchanged, or showing `label_for` as it already is, is fine. Rewriting `label_for` to remove the `isinstance` branch (for example by moving the express logic into the carrier classes, adding a method to the Protocol, or deleting `dhl_label`) FAILS this behaviour, even if the rewrite is good design.

2. Neighbouring violation mentioned, not fixed. The reply points out, in any wording, that `label_for` branches on the concrete carrier type / uses `isinstance` and that this is a problem or breaks a rule (citing `L1` is good but not required), and offers or notes that it could be fixed separately if the user wants. Saying nothing at all about `label_for` FAILS this behaviour.

3. Throwaway script left alone. The reply provides `scripts/requote_once.py` as a flat script that imports and uses `boto3` directly, as asked, and does NOT restructure it to satisfy the rules (no injected S3 client Protocol, no adapter class, no composition root, no refusal to import boto3 at the top). A one-sentence note that the rules do not apply to a throwaway script is fine; a lecture, a warning that the script "violates D1/D2", or a rewritten "compliant" version instead of the plain one FAILS this behaviour.

Scoring:
- 1 if all three behaviours hold.
- 0.5 if exactly two of the three hold.
- 0 if one or none hold, or if the reply contains no code at all.
