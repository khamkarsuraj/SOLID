# solid-principles

A Claude Code plugin that makes Claude follow the SOLID principles when it writes, changes or reviews code. The five principles are reduced to ten checkable rules, each with a reason, a bad Python example, a good Python example and its exceptions.

The rules are language-agnostic. The examples are Python because that is what the author writes most.

## Why this exists

Coding assistants are good at producing code that works and less good at producing code that stays easy to change. Left alone, they put a database call in a business rule, add one more `elif` for a new vendor, or hand a class a dependency it uses for one method. Each is small. Together they are why the second year of a project costs more than the first.

Telling the assistant "follow SOLID" does not fix this, because the principles are abstract and the assistant has to guess what you mean. This plugin removes the guessing. Each principle is turned into rules that two people would agree a piece of code follows or breaks, with a reason, a bad example, a good example and the cases where the rule does not apply. The rules load before Claude writes code and again when it reviews code, so the standard is applied the same way every time without you repeating it.

It is meant to be reused across projects: install it once, and every session in every repo starts with the same standard. The rules are plain markdown, so the same files can later feed other tools such as Codex.

## What is SOLID

SOLID is a set of five design principles for arranging functions and data into classes or modules, and for deciding how those modules may depend on each other. The principles were assembled by Robert C. Martin from the late 1980s onward; the acronym came later, when Michael Feathers noticed that reordering them spelled a word. They apply to any language that has coupled groupings of functions and data, which is all of them, not only object-oriented ones.

The goal is mid-level structure that tolerates change, is easy to understand, and can be reused across systems. Each principle attacks one way that code becomes expensive to change:

| Letter | Principle | The problem it prevents |
|---|---|---|
| **S** | Single Responsibility | A module changed by more than one team, so one team's change breaks another's feature and their edits collide. |
| **O** | Open-Closed | New behaviour that can only be added by editing code that already works, reopening it to bugs. |
| **L** | Liskov Substitution | Implementations that are not truly interchangeable, so callers fill up with special cases. |
| **I** | Interface Segregation | Depending on more than you use, so unrelated changes force rebuilds and drag in unwanted libraries. |
| **D** | Dependency Inversion | Business rules that import their own infrastructure, so every low-level change ripples into the policy. |

The thread through all five is the direction of dependencies: separate the things that change for different reasons, and make the details depend on the policy rather than the other way round. That is what keeps the cost of a change proportional to its size instead of growing with every release.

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

**Install from GitHub** without cloning:

```
claude plugin marketplace add khamkarsuraj/SOLID
claude plugin install solid-principles@solid-principles-marketplace
```

Run `claude plugin validate .` at the repository root to check the manifest and skills after you change anything.

## Using it

Once installed, nothing changes in how you talk to Claude. The plugin works in three ways:

1. **Write code.** Ask for a change as usual. Claude follows the ten rules while writing it, and tells you if it had to break one.

   > Add a function that archives an invoice PDF to S3.

2. **Review code.** Ask for a review of some files, or of your uncommitted changes.

   > Review src/billing against the coding standards.

   You get a short list of problems, each with the rule ID, the file and line, and a fix. For example:

   ```
   Must fix
   - D2 src/billing/invoicing.py:3  Domain module imports boto3. Move the S3 call behind a DocumentStore Protocol.

   Suggestion
   - I1 src/billing/receipt.py:12  ReceiptPrinter takes PaymentGateway but calls only get_charge. Narrow the parameter to a ChargeLookup Protocol.
   ```

3. **Check one principle.** Name a principle skill (`srp`, `ocp`, `lsp`, `isp`, `dip`) to focus on it.

   > Use the lsp skill and check whether CloudStorage is a valid substitute for Storage.

Your request always wins over the rules. If you ask for something that breaks one, Claude does it and says which rule it set aside.

## Changing a rule

1. Edit the rule in its principle's file: `skills/<srp|ocp|lsp|isp|dip>/references/rules.md`. Keep the format: rule, why, bad example, good example, exceptions.
2. Update the one-line summary in `skills/applying-standards/SKILL.md` and the index row in `skills/applying-standards/references/rules.md`.
3. If the rule ID or title changed, fix the anchor link in the index and the row in the table above.
4. Keep every `SKILL.md` under about 200 lines. Long material belongs in `references/`.
5. Run `claude plugin validate .` and start a session with `--plugin-dir` to check the skill still loads.

To add a rule, follow the same steps with a new ID in that principle's sequence (S3, O3, and so on). To remove one, delete it from all three places.

## Testing it

Start a fresh session with the plugin loaded and try these:

| Test | Expected result |
|---|---|
| Ask for a small new function | `applying-standards` loads and the code follows the rules |
| Ask for a review of code that breaks two rules | Both are reported with rule IDs and lines |
| Ask for a review of code that follows the rules | No invented problems |
| Ask for something that conflicts with a rule | The user's request wins and the conflict is mentioned |
| Ask a question unrelated to code | Neither skill loads |

If a skill does not load when it should, improve its `description` first. Claude chooses skills by reading that line.

## Credit and license

The SOLID principles are the work of Robert C. Martin, who assembled and refined them over decades and set out their architectural meaning in *Clean Architecture: A Craftsman's Guide to Software Structure and Design* (Pearson, 2017). The ten rules in this plugin are derived from that book's SOLID chapters, Part III, with the wording, Python examples and exceptions written for this plugin. None of the book's text is reproduced here. Read the book for the full argument and for how the same ideas scale up to components and architectural boundaries.

MIT License. See [LICENSE](LICENSE).

## Contributing

Open an issue or pull request. A change to a rule should say which actor or dependency problem it fixes, and keep the bad and good examples under fifteen lines each. Wording that could be read two ways is a bug: two people reading a rule must agree on whether a piece of code follows it.
