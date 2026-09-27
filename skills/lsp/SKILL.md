---
name: lsp
description: Use when writing a subclass, implementing a Protocol or ABC, adding a second backend or vendor behind an existing interface, or when a caller checks which implementation it received. Liskov Substitution Principle rules L1 and L2.
---

# Liskov Substitution Principle

Every implementation of an interface must work wherever the interface is expected, without the caller checking which one it got. A caller with an `isinstance` branch or a per-vendor special case is the symptom; the fix goes in the implementation or the interface.

## Rules

1. **L1 Callers never branch on the concrete implementation.** No `isinstance`, `type()`, `hasattr`, class name or vendor string checks.
2. **L2 An override honors the base contract, and a shared test suite proves it.** No stricter inputs, no optional returns, no new exception types; one contract test suite runs over every implementation.

## How to apply

1. When a caller needs to know which implementation it has, move that knowledge into the implementation or change the interface for everyone.
2. When overriding a method, accept everything the base accepts, return what the base promises, and raise only what the base documents.
3. When adding a second implementation, run it through the same contract tests as the first.
4. Run the review checklist in `references/rules.md` before saying the change is done.

Read `references/rules.md` for the full rules, Python examples and exceptions.
