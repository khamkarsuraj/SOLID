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
