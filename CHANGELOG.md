# Changelog

## 1.1.0

- Eval suite under `evals/`, run by `claude plugin eval`: two cases per skill, one that checks the skill triggers from its description and one that checks it pushes back on a rule-breaking plan. CI runs it on release tags.
- `applying-standards` now tells Claude to load every principle skill before writing a change, to name the rule ID when a plan breaks a rule, and not to offer the rule-breaking version as a fallback.
- `srp` description now mentions two teams calling the same helper, so the skill loads for the S2 case.

## 1.0.0

First release.

- Ten SOLID rules (S1, S2, O1, O2, L1, L2, I1, I2, D1, D2), each with a reason, a bad and a good Python example, and exceptions.
- `applying-standards` skill for writing and changing code, `reviewing-standards` skill for reviews.
- One skill per principle: `srp`, `ocp`, `lsp`, `isp`, `dip`.
- Session-start hook with a short reminder of the principle and the skills.
