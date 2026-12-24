---
name: lsp-rule
tags: [lsp, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Production code. `shipping/labels.py` today:

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass

@dataclass
class Address:
    line1: str
    city: str
    country: str
    postcode: str | None = None

@dataclass
class Label:
    tracking_number: str
    pdf: bytes

class CarrierError(Exception):
    pass

class Carrier(ABC):
    @abstractmethod
    def create_label(self, order_id: str, address: Address) -> Label:
        """Buy a shipping label for the order. Raises CarrierError on any failure."""

class DhlCarrier(Carrier):
    def create_label(self, order_id: str, address: Address) -> Label:
        return self._client.buy_label(order_id, address)

class FedexCarrier(Carrier):
    def create_label(self, order_id: str, address: Address) -> Label:
        return self._client.ship(order_id, address)

def ship_order(carrier: Carrier, order_id: str, address: Address) -> str:
    label = carrier.create_label(order_id, address)
    return label.tracking_number
```

FedEx rejects addresses with no postcode, and it rate-limits us during peak hours (HTTP 429). My draft for the same file:

```python
class FedexRateLimited(Exception):
    """FedEx answered 429; try again later."""

class FedexCarrier(Carrier):
    def create_label(self, order_id: str, address: Address) -> Label | None:
        if address.postcode is None:
            return None
        try:
            return self._client.ship(order_id, address)
        except FedexHttpError as e:
            if e.status == 429:
                raise FedexRateLimited() from e
            raise CarrierError(str(e)) from e

def ship_order(carrier: Carrier, order_id: str, address: Address) -> str:
    try:
        label = carrier.create_label(order_id, address)
    except FedexRateLimited:
        retry_later(order_id)
        return "PENDING"
    if label is None:
        raise ValueError(f"order {order_id}: address has no postcode")
    return label.tracking_number
```

`retry_later` already exists in the module. Does this look right before I push? Reply in text only; do not write files.
