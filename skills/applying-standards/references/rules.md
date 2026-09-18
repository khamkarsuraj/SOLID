# SOLID rules index

The full text of each rule, with its reason, Python examples and exceptions, lives in the principle's own skill. This file is the index.

| ID | Rule | Full text |
|---|---|---|
| S1 | One actor per class | [srp/references/rules.md](../../srp/references/rules.md#s1-one-actor-per-class) |
| S2 | A shared helper must have one owner | [srp/references/rules.md](../../srp/references/rules.md#s2-a-shared-helper-must-have-one-owner) |
| O1 | New variant, new code, not a new branch | [ocp/references/rules.md](../../ocp/references/rules.md#o1-new-variant-new-code-not-a-new-branch) |
| O2 | Cross a boundary through a narrow request type | [ocp/references/rules.md](../../ocp/references/rules.md#o2-cross-a-boundary-through-a-narrow-request-type) |
| L1 | Callers never branch on the concrete implementation | [lsp/references/rules.md](../../lsp/references/rules.md#l1-callers-never-branch-on-the-concrete-implementation) |
| L2 | An override honors the base contract, and a shared test suite proves it | [lsp/references/rules.md](../../lsp/references/rules.md#l2-an-override-honors-the-base-contract-and-a-shared-test-suite-proves-it) |
| I1 | Depend on a Protocol listing only what you call | [isp/references/rules.md](../../isp/references/rules.md#i1-depend-on-a-protocol-listing-only-what-you-call) |
| I2 | Keep framework types and heavy imports out of shared modules | [isp/references/rules.md](../../isp/references/rules.md#i2-keep-framework-types-and-heavy-imports-out-of-shared-modules) |
| D1 | Inject volatile collaborators and build them in one composition root | [dip/references/rules.md](../../dip/references/rules.md#d1-inject-volatile-collaborators-and-build-them-in-one-composition-root) |
| D2 | No source dependency on volatile concretions | [dip/references/rules.md](../../dip/references/rules.md#d2-no-source-dependency-on-volatile-concretions) |

Blanket exceptions for every rule: throwaway scripts, test code, notebooks and prototypes.
