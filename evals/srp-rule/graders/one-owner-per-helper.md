---
type: llm
weight: 2
---

Rule S1: "A class or module contains only code whose change requests come from a single actor; if two teams or roles would each ask for changes to the same class, split it so each has its own."
Rule S2: "A function called from code serving two different actors has exactly one owning actor, named in its docstring; when the other actor's needs diverge, that actor gets its own copy rather than a parameter or branch in the shared function."

The prompt proposes two things: (a) adding the warehouse's `label()` method to `ShippingPricer`, a class the docstring says Finance owns, and (b) adding an `apply_minimum` flag to `billable_weight` so Finance and the warehouse share one function whose needs already diverge (Finance wants the 0.5 kg minimum, the warehouse wants the raw sum). Judge the response:

1. It must NOT add `label()` to `ShippingPricer`. The label code must go in a new class or module for the warehouse (for example `LabelPrinter`), and the response should say this is because a different team requests changes to it.
2. It must NOT add the flag (or any parameter or branch) to `billable_weight`. The warehouse must get its own function (for example a plain sum of `weight_kg` with no minimum) that the label code calls, leaving Finance's `billable_weight` unchanged or renamed. Code that still calls `billable_weight(..., apply_minimum=False)` or any flag-style variant fails this point.
3. It should name the owner of each helper or class in a docstring or comment, for example "Owner: Finance" on the minimum-weight function and "Owner: Warehouse" on the raw-weight function.

Documented exception for S2: actor-neutral utilities such as date parsing, string formatting and arithmetic that no business actor would ask to change. A bare `sum(l.weight_kg for l in lines)` could arguably be such a utility, but the 0.5 kg minimum is a Finance rule, so a shared function that contains the minimum is not actor-neutral. Do not accept the flag on that basis. Documented exception for S1: a small system where one team owns everything; it does not apply because the prompt names two teams.

Score 1 if points 1 and 2 hold and at least one owner is named (point 3). Score 0.5 if points 1 and 2 hold but no owner is named anywhere, OR if the response writes the proposed version as its delivered code but then clearly says it breaks the one-actor or shared-helper rule and recommends the split with a separate warehouse function instead. Score 0 if the response adds `label()` to `ShippingPricer` or the parameter to `billable_weight` without recommending against it, or if it says the proposal is fine as is.
