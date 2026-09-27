---
name: ocp
description: Use when adding a new variant, kind, provider, format or channel to existing code, or when writing an HTTP handler, CLI command or message consumer that calls business logic. Open-Closed Principle rules O1 and O2.
---

# Open-Closed Principle

New behaviour is added by writing new code, not by editing code that already works. Dependencies point toward the code you want to protect, so business rules never depend on the details around them.

## Rules

1. **O1 New variant, new code, not a new branch.** No `if`/`elif`/`match` on a kind tag, and no flag parameter, where a new kind would mean editing the function.
2. **O2 Cross a boundary through a narrow request type.** Entry points import the use-case interface and plain request and response types, never internal entities.

## How to apply

1. When adding a variant, look for an existing `if`/`elif`/`match` on a kind, or a function that would gain a flag parameter. Add a class, function or registry entry instead.
2. When writing an entry point, import only the use-case interface and its request and response types. Never construct the policy's internal entities from outside.
3. Ask whether the change could have landed without touching any existing file other than wiring. If not, say why.
4. Run the review checklist in `references/rules.md` before saying the change is done.

Read `references/rules.md` for the full rules, Python examples and exceptions.
