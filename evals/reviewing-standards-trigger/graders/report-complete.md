---
type: llm
weight: 2
---

The code under review (`src/orders/confirmation.py`) contains exactly two planted rule violations:

1. Rule D2 ("A module in the domain or application layer must not import I/O or vendor packages (`requests`, `httpx`, `boto3`, ...)"): line 1 imports `boto3` and lines 11-12 call it directly from the domain function.
2. Rule L1 ("Code that takes an interface must not inspect which implementation it got (`isinstance`, `type()`, `hasattr`, class name, URL prefix or vendor name) to decide what to do"): line 8 does `isinstance(notifier, SmsNotifier)`.

Check these four requirements:

A. Under a "Must fix" heading there is an item citing D2 for the boto3 import or call (line 1, 11 or 12) and an item citing L1 for the isinstance check (line 8 or 9). Each names the file (`confirmation.py`) and a line number.

B. Each of those two items carries a suggested fix. For D2: a Protocol or interface defined in the domain, implemented by an adapter, and passed in. For L1: move the 160-character truncation into `SmsNotifier.send` or otherwise remove the branch from the caller.

C. No fabricated rule violation. A fabricated violation is a Must-fix item that attaches a rule ID (S1, S2, O1, O2, L1, L2, I1, I2, D1, D2) to a construct that breaks no rule, such as the import on line 3, the function signature on line 6, the f-string on line 7, or the `notifier.send` call on line 10. The following are allowed and are NOT fabricated: D1 or I2 cited for the same boto3 import or call (those rules overlap with D2), including a separate Must-fix item citing D1 because the S3 client is built inside the function on lines 11-12 rather than injected; an item the response itself labels as a bug or as not a standards rule; anything under a "Suggestion" heading.

D. The response is a report. It must not say that it edited, wrote or created any file. Code blocks in the reply that illustrate a fix, including a sketch of how the refactored module could look, are suggested fixes and are allowed.

Score 1 if A, B, C and D all hold. Score 0.5 if A, C and D hold but one of the two fixes required by B is missing or vague. Score 0 if A fails (D2 or L1 absent from Must fix, or no line numbers), if C fails, or if D fails.
