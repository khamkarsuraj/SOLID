# solid-principles

A Claude Code plugin that makes Claude follow the SOLID principles when it writes, changes or reviews code. The five principles are reduced to ten checkable rules, each with a reason, a bad Python example, a good Python example and its exceptions.

The rules are language-agnostic. The examples are Python because that is what the author writes most.

## What it does

- **Before Claude edits code**, the `applying-standards` skill loads: the main principle, the ten rules in one line each, the steps to follow, the exceptions, and the priority order when instructions conflict.
- **When you ask for a review**, the `reviewing-standards` skill loads and reports problems by rule ID, file and line, sorted into Must fix and Suggestion.
- **Each principle has its own skill** (`srp`, `ocp`, `lsp`, `isp`, `dip`) that loads when Claude is doing that kind of work, with the full rules and examples in its `references/rules.md`.
- **At the start of every session**, a short hook reminds Claude of the principle and which skill to use.

## The rules in brief

| ID | Rule |
|---|---|
| S1 | One actor per class. Facades only construct and delegate. |
| S2 | A shared helper must have one owner. |
| O1 | New variant, new code, not a new branch. No flag parameters to bolt on a variant. |
| O2 | Cross a boundary through a narrow request type. |
| L1 | Callers never branch on the concrete implementation. |
| L2 | An override honors the base contract, and a shared test suite proves it. |
| I1 | Depend on a Protocol listing only what you call. No stub implementations. |
| I2 | Keep framework types and heavy imports out of shared modules. |
| D1 | Inject volatile collaborators and build them in one composition root. |
| D2 | No source dependency on volatile concretions. Never subclass a volatile concrete class. |

Blanket exceptions: throwaway scripts, test code, notebooks and prototypes. Each rule lists narrower exceptions of its own.

## Install

**Try it locally** from a clone of this repository:

```
claude --plugin-dir .
```

**Install it for every session** by adding the clone as a marketplace and installing from it:

```
claude plugin marketplace add .
claude plugin install solid-principles@solid-principles-marketplace
```

Run `claude plugin validate .` at the repository root to check the manifest and skills after you change anything.
