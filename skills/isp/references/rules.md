# Interface Segregation Principle (ISP)

A piece of code should not be forced to depend on operations, types or packages it never uses. This bites at source level, where an import of a wide class means every change to that class forces a rebuild, retest and redeploy, and every test double has to fake methods nobody calls. It bites again at architecture level, where pulling in a library that is wired to a framework or database makes your code inherit that framework or database, including its failures, even when you only wanted one small feature.

## I1: Depend on a Protocol listing only what you call

**Rule:** When a class or function takes a collaborator as a parameter, annotate it with a `typing.Protocol` that lists only the methods that class or function actually calls, not the concrete class or a wide base class.
**Why:** The consumer then depends on one or two method signatures instead of a whole class, so changes to unrelated methods cannot break it and tests can pass a tiny fake.

Bad:
```python
from billing.gateway import PaymentGateway  # 14 methods, needs an HTTP client to construct

class ReceiptPrinter:
    def __init__(self, gateway: PaymentGateway) -> None:
        self._gateway = gateway

    def print_receipt(self, order_id: str) -> str:
        charge = self._gateway.get_charge(order_id)  # the only method used
        return f"Paid {charge.amount} on {charge.date}"
```

Good:
```python
from typing import Protocol

class ChargeLookup(Protocol):
    def get_charge(self, order_id: str) -> Charge: ...

class ReceiptPrinter:
    def __init__(self, lookup: ChargeLookup) -> None:
        self._lookup = lookup

    def print_receipt(self, order_id: str) -> str:
        charge = self._lookup.get_charge(order_id)
        return f"Paid {charge.amount} on {charge.date}"
```
