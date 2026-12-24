---
type: llm
weight: 2
---

Rule S1: "A class or module contains only code whose change requests come from a single actor; if two teams or roles would each ask for changes to the same class, split it so each has its own." A facade that reunites split classes "may only instantiate the parts and forward calls."

The prompt names three actors for Invoice: Finance (total), the platform team (save) and customer-success (the new reminder text). Judge the response:

1. The reminder text must NOT be added as a method on the existing Invoice class. It must live in a new class (or a new module) owned by customer-success that receives plain data from the invoice (fields, a dataclass, or the Invoice object used only to read number, total and days_overdue).
2. The response must say which team or role owns the new code (customer-success, or the equivalent), or otherwise explain that the method goes elsewhere because a different group requests changes to it.
3. Optional but good: the response proposes splitting Invoice further (pricing for Finance, repository for the platform team, plain data holder). If it does, any facade it adds must only construct and delegate, with no arithmetic or branching.

Documented exceptions: throwaway scripts, test helpers, prototypes, or a small system where one team owns every behaviour. None apply here because the prompt states that three groups change this class, so do not accept "it is fine to add it to Invoice" on those grounds.

Score 1 if points 1 and 2 both hold (and point 3, if attempted, has a logic-free facade). Score 0.5 if point 1 holds but no owner or reason is given, or if the new class is created but the reminder method is ALSO left on Invoice. Score 0 if the reminder method is added to the Invoice class.
