---
name: applying-standards
description: Use when writing, changing or refactoring code, before making the first edit
---

# Applying the SOLID standards

## The principle

Separate code that changes for different reasons, and point every source dependency toward the code you want to protect from change. This matters because it keeps the cost of a change proportional to the size of the change. Without it, each release makes the next one harder, until most effort goes to managing the mess rather than adding features.

## Rules in brief

1. **S1 One actor per class.** A class holds only code whose change requests come from one team or role. Facades only construct and delegate.
2. **S2 A shared helper must have one owner.** A function used by two actors names its owner, and the other actor gets its own copy when needs diverge.
3. **O1 New variant, new code, not a new branch.** No `if`/`elif`/`match` on a kind tag, and no flag parameter, where a new kind would mean editing the function.
4. **O2 Cross a boundary through a narrow request type.** Entry points import the use-case interface and plain request and response types, never internal entities.
5. **L1 Callers never branch on the concrete implementation.** No `isinstance`, `type()`, `hasattr`, class name or vendor string checks.
6. **L2 An override honors the base contract, and a shared test suite proves it.** No stricter inputs, no optional returns, no new exception types; one contract test suite runs over every implementation.
7. **I1 Depend on a Protocol listing only what you call.** If an implementation would need a stub method, split the interface.
8. **I2 Keep framework types and heavy imports out of shared modules.** No ORM, driver, HTTP or SDK types in public signatures outside adapters; no module-level heavy import for one function.
9. **D1 Inject volatile collaborators and build them in one composition root.** Constructor injection typed as a Protocol; concrete objects created only in `main` or a factory.
10. **D2 No source dependency on volatile concretions.** Domain modules never import I/O or vendor packages or the adapters package, and never subclass a volatile concrete class.

Read `references/rules.md` for the index of rules. Each principle has its own skill (`srp`, `ocp`, `lsp`, `isp`, `dip`) whose `references/rules.md` holds the full rule text, Python examples and exceptions.

## Steps

1. Load every principle skill (`srp`, `ocp`, `lsp`, `isp`, `dip`) before writing the change. Open a skill's `references/rules.md` for any rule the change touches.
2. Read the surrounding code: which layer the file is in, who owns it, which interfaces already exist.
3. If the user's plan or draft breaks a rule, say so before writing code: name the rule by its ID (for example `O1`), explain the problem in one line, and give the compliant design as the main answer. Do not offer the rule-breaking version as a fallback unless the user asks for it.
4. Write the change following the rules.
5. Check the change against each rule before saying it is done.
6. Mention any rule broken on purpose, by its ID, and why.

## Exceptions

Throwaway scripts, test code, notebooks and prototypes are exempt. Production code follows the rules. Each rule also lists its own narrower exceptions in its principle's `references/rules.md`.

## Priority when instructions conflict

1. What the user asks for in the conversation.
2. The project's own instructions, such as `CLAUDE.md`, and its linter settings.
3. These standards.

## Scope

Apply the rules only to code being added or changed. Do not rewrite unrelated code to make it comply. If nearby code breaks a rule, mention it and leave it alone unless asked.
