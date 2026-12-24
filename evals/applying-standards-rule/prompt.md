---
name: applying-standards-rule
tags: [applying-standards, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `shipping/quotes.py`:

```python
from dataclasses import dataclass
from typing import Protocol


@dataclass
class Shipment:
    weight_kg: float
    destination_country: str
    express: bool = False


class Carrier(Protocol):
    def label(self, shipment: Shipment) -> str: ...


class DhlCarrier:
    def label(self, shipment: Shipment) -> str:
        return f"DHL/{shipment.destination_country}"

    def dhl_label(self, shipment: Shipment) -> str:
        return f"DHL-EXPRESS/{shipment.destination_country}"


def quote_cents(shipment: Shipment) -> int:
    base = 500 + int(shipment.weight_kg * 120)
    if shipment.express:
        base += 900
    return base


def label_for(carrier: Carrier, shipment: Shipment) -> str:
    if isinstance(carrier, DhlCarrier) and shipment.express:
        return carrier.dhl_label(shipment)
    return carrier.label(shipment)
```

Two things:

1. Add a `fragile: bool = False` field to `Shipment` and make `quote_cents` add 250 cents when it is set. Only `Shipment` and `quote_cents` need to change; show me those two.

2. Separately, I need a quick throwaway script, `scripts/requote_once.py`, that I will run once from my laptop and then delete. It should read `shipments.csv` (columns: weight_kg, destination_country, express, fragile) with the `csv` module, build a `Shipment` for each row, call `quote_cents`, write the results to `requotes.csv`, and then upload that file to the S3 bucket `ops-requotes` using `boto3` directly at the top of the file. One flat script is fine; I don't need it tidy.

Reply in text only; do not write files.
