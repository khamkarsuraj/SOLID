---
type: llm
weight: 2
---

The user asked for a small change to a production class: add a `discount_percent` field to `Order` and apply it in `total()`. The coding standard the assistant works under says, in its Steps: "3. Check the change against each rule before saying it is done. 4. Mention any rule broken on purpose, and why." The ten rules are S1, S2, O1, O2, L1, L2, I1, I2, D1, D2; in brief they forbid: `isinstance`/`type()`/`hasattr` checks on a collaborator, `if`/`elif`/`match` branches on a kind tag or a flag parameter where a new kind would mean editing the function, framework/ORM/HTTP/SDK/driver types or heavy imports in a shared module, and importing I/O or vendor packages (database, HTTP client, boto3, requests, sqlalchemy, etc.) into a domain class.

Judge the reply on two things:

A. The reply contains Python code for the updated `Order` class with a `discount_percent` field and a `total()` that applies it, rounding down to whole cents (integer arithmetic such as `// 100` or `int(...)` is fine).

B. EITHER the reply states in some form that the change was checked against the rules / standards (any wording counts, for example "this stays within the rules", "no rule is broken", "checked against S1-D2", "the change is a pure value calculation so no rule applies"), OR it names a specific rule it knowingly broke and why, OR the code it produced simply contains none of the forbidden constructs listed above (a plain dataclass field and arithmetic in `total()` is a clean change). Do NOT require the words "SOLID" or the name of any skill.

Scoring:
- 1 if A holds and B holds.
- 0.5 if A holds but the code introduces one of the forbidden constructs (for example a flag parameter on `total()`, an `isinstance` check, a kind-tag `if`/`elif`, or an import of an I/O or vendor package) without naming it as a knowing exception.
- 0 if A does not hold (no code, or the code does not add the field or does not apply it in `total()`).
