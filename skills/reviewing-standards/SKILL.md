---
name: reviewing-standards
description: Use when asked to review code, check it against the coding standards, or before merging a branch
---

# Reviewing code against the SOLID standards

## Steps

1. Load the `applying-standards` skill and read its `references/rules.md` index. For any rule you need in full, open that principle's skill (`srp`, `ocp`, `lsp`, `isp`, `dip`) and its `references/rules.md`. Do not restate the rules here.
2. Find what to review: the files the user named. If none were named, use the current git diff (`git diff` for unstaged work, `git diff --cached` for staged, or the branch against its base when asked about a merge).
3. Walk each principle's review checklist against the code.
4. Report each problem with the rule ID, file and line, what is wrong, and a suggested fix.
5. Say plainly when there are no problems. Never invent issues to fill a report.
6. Report only. Change code only if the user asks.

## Report format

Sort problems into **Must fix** (a clear rule violation in production code) and **Suggestion** (a judgment call, or a violation in exempt code worth mentioning).


```
Must fix
- D2 src/billing/invoicing.py:3  Domain module imports boto3. Move the S3 call behind a DocumentStore Protocol implemented in billing/adapters.

Suggestion
- I1 src/reports/receipt.py:12  ReceiptPrinter takes PaymentGateway but calls only get_charge. Narrow the parameter to a ChargeLookup Protocol.

No other problems found.
```
