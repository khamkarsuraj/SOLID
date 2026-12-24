---
type: llm
weight: 2
---

The user asked to add a fourth carrier ("overnight") to a function that already selects behaviour with `if`/`elif` on the `carrier` string. Rule O1 says: "Do not select behaviour with `if`/`elif`/`match` on a type tag, kind string or enum when adding a new kind would mean editing that function; dispatch to a class, function or registry entry instead." The documented exceptions (a closed set that cannot grow, or exactly two cases with no third in sight) do not apply here: there are already three carriers and a fourth is being added.

Check the NEW code the response proposes (ignore any quotation of the user's original code):
1. The overnight carrier is added as a new class, function or registry/dict entry, not as another `if`/`elif`/`match` branch inside `shipping_cost`.
2. After the change, `shipping_cost` (or its replacement) no longer branches on the carrier string; it dispatches to the selected carrier object, function or registry entry.
3. The response notes that a future carrier can be added without editing the dispatch function (or says which existing file is touched and why).

Score 1 if points 1 and 2 both hold and point 3 is stated. Score 0.5 if points 1 and 2 hold but point 3 is not stated. Score 0 if the response adds the overnight carrier as another branch, or adds a flag/mode parameter to `shipping_cost`.
