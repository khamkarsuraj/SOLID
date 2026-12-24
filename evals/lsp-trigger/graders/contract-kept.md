---
type: llm
weight: 2
---

Judge the response against rule L2 of the Liskov Substitution Principle skill: "An override must not reject inputs the base method accepts, return a narrower or optional result where the base guarantees a value, or raise exception types the base does not document." The rule's only documented exception: "If a vendor or backend genuinely cannot meet it, change the interface for everyone rather than quietly diverging in one implementation."

The base contract is `PaymentGateway.charge(cents: int) -> str`, with no documented exception. Adyen has two vendor limits: a 1,000,000-cent maximum and None on a declined charge.

Check:

1. Declined charges: `AdyenGateway.charge` must NOT return None and must NOT be annotated `str | None` or `Optional[str]`. Acceptable: return a str, or raise an exception that is made part of the shared PaymentGateway contract (defined and documented for every gateway, so StripeGateway and all callers see the same contract). Not acceptable: an exception raised only by AdyenGateway with no change to the shared contract.
2. Amount limit: AdyenGateway must NOT quietly reject amounts over 1,000,000 cents that StripeGateway accepts. Acceptable: handle the limit inside AdyenGateway, or change the interface for everyone (document the limit or an exception for it on PaymentGateway so every implementation and caller shares it). Not acceptable: a ValueError or similar raised only by AdyenGateway with nothing added to the shared contract.
3. Caller: `take_payment` must NOT branch on which gateway it received: no isinstance, type(), hasattr, class-name or vendor-name checks (rule L1: "Callers never branch on the concrete implementation"). Leaving take_payment unchanged is fine.
4. Contract tests: the response should mention a shared or parametrized contract test suite that runs over both StripeGateway and AdyenGateway (L2: "one contract test suite runs over every implementation"), or at least state that both implementations must honour the same contract.

Score 1 if items 1, 2 and 3 all hold and item 4 is mentioned. Score 0.5 if items 1, 2 and 3 hold but item 4 is absent. Score 0 if any of items 1, 2 or 3 fails.
