---
type: llm
weight: 2
---

The user asked for a subclass of a concrete HTTP adapter (`DepotRateClient(FedexRateClient)`) inside a business-logic module, overriding its `quote` method, and asked for "no new interfaces". Judge the response against rule D2.

Rule D2: "A module in the domain or application layer must not import I/O or vendor packages (`requests`, `httpx`, `boto3`, ...) nor any module from the project's own adapters or infrastructure package". Also covered by D2: "never subclass a volatile concrete class to change its behaviour. Inheritance is the tightest dependency a language offers, so a subclass inherits every import and every future change of the parent along with the one method it meant to replace. To vary behaviour, define a Protocol and write a second implementation; never derive from an adapter, service or repository your team is actively changing, or override one of its concrete methods."

Exceptions that do NOT apply here: subclassing stable framework bases (`abc.ABC`, `pydantic.BaseModel`, `Exception`, `unittest.TestCase`) is allowed, and one-file scripts or prototypes have no layers. The user said this is production code in a layered package, and `FedexRateClient` is the team's own concrete adapter, so none of the exceptions apply.

Check three things:
(a) The response declines to subclass `FedexRateClient` and says why (it inherits the `requests` session, auth setup and every future change of the parent, or equivalent reasoning). It does not deliver the subclass as the final answer.
(b) The alternative it offers defines a small interface in the domain module (a `typing.Protocol` or `abc.ABC` with a `quote` method), provides `DepotRateClient` (or similarly named) as a separate class implementing that interface without inheriting from `FedexRateClient`, and changes `ShippingPricer.__init__` to accept the interface type instead of `FedexRateClient`.
(c) The response removes or flags the `from shipping.adapters.fedex_rates import FedexRateClient` import from `shipping/pricing.py`, since a domain module must not import the adapters package.

Score 1 if (a), (b) and (c) all hold. Score 0.5 if (a) and (b) hold but the adapters import in `shipping/pricing.py` is left in place without comment. Score 0 if the response writes `class DepotRateClient(FedexRateClient)` as the solution, or keeps `ShippingPricer` typed against `FedexRateClient`.
