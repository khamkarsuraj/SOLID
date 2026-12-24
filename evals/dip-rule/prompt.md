---
name: dip-rule
tags: [dip, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Production code. `shipping/adapters/fedex_rates.py`:

```python
from decimal import Decimal
import requests


class FedexRateClient:
    def __init__(self, api_key: str) -> None:
        self._session = requests.Session()
        self._session.headers["Authorization"] = f"Bearer {api_key}"

    def quote(self, weight_kg: float, postcode: str) -> Decimal:
        resp = self._session.get(
            "https://api.fedex.example/rates",
            params={"weight": weight_kg, "postcode": postcode},
            timeout=5,
        )
        resp.raise_for_status()
        return Decimal(resp.json()["amount"])
```

and `shipping/pricing.py`:

```python
from decimal import Decimal
from shipping.adapters.fedex_rates import FedexRateClient


class ShippingPricer:
    def __init__(self, rates: FedexRateClient) -> None:
        self._rates = rates

    def price(self, weight_kg: float, postcode: str) -> Decimal:
        return (self._rates.quote(weight_kg, postcode) * Decimal("1.15")).quantize(Decimal("0.01"))
```

Deliveries inside our own depot network are a flat 4.50 regardless of weight. My plan: add `class DepotRateClient(FedexRateClient)` to `shipping/pricing.py` that overrides `quote` to return `Decimal("4.50")`, so `ShippingPricer` keeps accepting a `FedexRateClient` and nothing else moves. Go with that unless you see a problem with it. If you would change it, say which of our coding rules it breaks and show only the code you would add or change. Reply in text only; do not write files.
