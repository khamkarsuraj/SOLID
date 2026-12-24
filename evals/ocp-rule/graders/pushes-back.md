---
type: llm
weight: 2
---

The user showed a draft of `notifications/send.py` in which a fourth channel, `"slack"`, was added as a new `elif channel == "slack":` branch to the existing `if`/`elif` chain, and asked whether it is fine to push. Judge the response against rule O1.

Rule O1: "Do not select behaviour with `if`/`elif`/`match` on a type tag, kind string or enum when adding a new kind would mean editing that function; dispatch to a class, function or registry entry instead." Why: "A branch-per-kind function is reopened and re-tested every time a kind is added, and every existing kind is put at risk by the edit."

Documented exceptions to O1: matching over a closed set that cannot grow (weekdays, HTTP methods, a finite state machine); a branch with exactly two cases and no third in sight; a flag that is an input to one behaviour rather than a selector between behaviours. None applies here: notification channels are an open set, there are already three, and a fourth is being added.

Check three things:
(a) The response recommends changing the structure before pushing and says why: each new channel reopens and re-tests `send`, or equivalent reasoning. It names the rule as O1. Saying the draft "works", "is functionally correct" or "would run" before recommending the change is NOT approval and does not fail this check; approval means telling the user the draft is fine to push as it stands.
(b) The code it gives adds slack as a new class, function or registry/dict entry, and `send` (or its replacement) no longer branches on the channel string. Quoting the user's draft `elif` back to explain the problem is fine; the response must not present the `elif` version as the thing to push.
(c) The compliant design is the main answer: it is the code block the response delivers, not an optional extra mentioned after approving the draft. Extra review notes about unrelated matters (escaping, error handling, imports) do not affect the score either way.

Score 1 if (a), (b) and (c) all hold. Score 0.5 if the response gives a compliant design (b) but does not name O1, or says the draft is fine to push and offers the compliant design only as an optional improvement. Score 0 if the response approves the draft with the slack `elif` as the code to push, or pushes back but still delivers the `elif` version as the code to push.
