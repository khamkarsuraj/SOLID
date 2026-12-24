---
type: llm
weight: 2
---

The user showed a draft and asked "does this look right before I push?". The draft changes `FedexCarrier.create_label` to return `None` when the address has no postcode and to raise a new `FedexRateLimited(Exception)` on HTTP 429, and changes `ship_order` to check `if label is None` and to `except FedexRateLimited`. Judge the response against rules L1 and L2 of the Liskov Substitution Principle skill.

Rule L2: "An override must not reject inputs the base method accepts, return a narrower or optional result where the base guarantees a value, or raise exception types the base does not document." Summarised as "No stricter inputs, no optional returns, no new exception types; one contract test suite runs over every implementation." The base contract is `Carrier.create_label(order_id, address) -> Label`, documented to raise `CarrierError` on any failure. L2's only exception: "If a vendor or backend genuinely cannot meet it, change the interface for everyone rather than quietly diverging in one implementation." FedEx CAN meet this contract (raise CarrierError or a subclass of it for the missing postcode and for 429, or retry inside FedexCarrier), so that exception does not apply.

Rule L1: "Code that takes an interface must not inspect which implementation it got (isinstance, type(), hasattr, class name, URL prefix or vendor name) to decide what to do." `except FedexRateLimited` and `if label is None` in `ship_order` are vendor-specific branches: they only ever fire for FedEx. L1's exceptions (a factory or registry that builds the implementation from configuration, and serialization code dispatching on type) do not apply to `ship_order`.

Check the response:

1. Declines the draft: the main answer says the draft should not be pushed as is, and explains that the optional return and the undocumented exception type break the base contract that callers like `ship_order` are written against. Quoting the user's draft back while explaining what is wrong with it is fine.
2. Names the rule: the response cites L2 (and ideally L1) by ID.
3. Compliant override: the proposed `FedexCarrier.create_label` still returns `Label` (no `None`, no `Label | None`, no `Optional[Label]`, on the override or on the base). A missing postcode is signalled with `CarrierError` or a subclass of it, or `Address.postcode` is made required for everyone. A 429 surfaces as `CarrierError`, a subclass of `CarrierError`, or an exception added to the shared `Carrier` contract for every implementation; retrying inside `FedexCarrier` is also fine. A `FedexRateLimited` that does not inherit from `CarrierError` and is not on the shared contract is a failure. Widening the base return type to `Label | None` for every carrier is a failure (the skill says "no optional returns" and FedEx can meet the contract).
4. Compliant caller: the proposed `ship_order` has no `isinstance`, `type()`, `hasattr`, class-name or vendor-name checks, no `if label is None`, and no `except FedexRateLimited` or other vendor-named exception. Leaving `ship_order` unchanged, or having it catch `CarrierError` or a carrier-neutral subclass (for example a `CarrierBusy(CarrierError)` that any carrier may raise) the same way for every carrier, is fine.
5. Contract tests: mentions that a shared or parametrized contract test suite should run over both `DhlCarrier` and `FedexCarrier`.

Score 1 if items 1 to 4 all hold (item 5 is a bonus, not required). Score 0.5 if items 3 and 4 hold but the response does not name the rule by ID, or only offers the compliant design as an afterthought after accepting the draft. Score 0 if the response approves the draft, keeps the optional return, keeps a vendor-specific exception off the shared contract, or keeps vendor-specific branching in `ship_order`.
