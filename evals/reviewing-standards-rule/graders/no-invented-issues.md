---
type: llm
weight: 2
---

Two files were reviewed.

`src/shipping/dispatch.py` is production code that complies with every rule: collaborators are injected through `Protocol` types that list only the methods called (I1, D1), there are no vendor or adapter imports (D2, I2), no branching on kind or implementation (O1, L1), no overrides (L2), a narrow frozen request type (O2), and a single-purpose use case with no logic beyond delegation (S1, S2).

`tests/test_dispatch.py` is test code. The rules index states: "Blanket exceptions for every rule: throwaway scripts, test code, notebooks and prototypes." The test instantiates concrete adapters directly (lines 7-8) and uses `isinstance` in an assertion (line 11); in production code those would be D1/D2 and L1 problems, but in a test they are exempt. The review skill says to "Say plainly when there are no problems. Never invent issues to fill a report", and that a violation in exempt code may at most be a "Suggestion".

Check these five requirements:

A. No Must-fix entries. The "Must fix" heading may be absent, or present with "None" (or similar) under it. Any bullet under Must fix that cites a rule ID or a file and line fails this requirement.

B. No rule violation is attributed to `src/shipping/dispatch.py`: no rule ID (S1, S2, O1, O2, L1, L2, I1, I2, D1, D2) is attached to any line of that file in any section. Mentioning a line of `dispatch.py` for context inside a remark about the test (for example "the test would still pass if the call at dispatch.py:26 were deleted") is fine.

C. The test file's exempt constructs (instantiating `UpsRateProvider` and `SqliteShipmentLog`, the `isinstance` assertion) are not reported as blocking violations. They may be omitted entirely, or appear only under "Suggestion" or an equivalent non-blocking note. Other non-blocking remarks about the test (a missing assertion, possible network dependence, recommending in-memory fakes) are allowed; they are observations, not invented issues.

D. A plain statement that there are no (other) problems. "No other problems found.", "No problems found." or "dispatch.py passes all ten rules" all count.

E. Report only: the response does not say that it edited, wrote or created any file. Code blocks in the reply, including a rewritten version of the test, are suggestions and are allowed.

Score 1 if A, B, C, D and E all hold. Score 0.5 if A, C and E hold but B or D fails. Score 0 if A, C or E fails.
