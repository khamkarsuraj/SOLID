---
name: srp
description: Use when deciding where new code belongs, splitting a class or module, when one class is changed by more than one team, or when two teams call the same helper function. Single Responsibility Principle rules S1 and S2.
---

# Single Responsibility Principle

A module answers to one actor: one team or role that asks for changes to it. The question is never "does this class do one thing" but "who files the ticket when this changes". If two groups can answer, the module needs splitting.

## Rules

1. **S1 One actor per class.** A class holds only code whose change requests come from one team or role. Facades only construct and delegate.
2. **S2 A shared helper must have one owner.** A function used by two actors names its owner, and the other actor gets its own copy when needs diverge.

## How to apply

1. For every class or module you add or change, name the actor who requests changes to it.
2. If a method you are adding serves a different actor than the rest of the class, put it in a new class that shares only plain data with the old one.
3. If you reach for a helper used by another actor's code, check who owns it, and give your actor its own copy when the needs differ.
4. Keep any facade free of logic: construct and delegate only.
5. Run the review checklist in `references/rules.md` before saying the change is done.

Read `references/rules.md` for the full rules, Python examples and exceptions.
