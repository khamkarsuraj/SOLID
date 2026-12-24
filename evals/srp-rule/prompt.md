---
name: srp-rule
tags: [srp, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

This is production code in `shipping/pricing.py`:

```python
from decimal import Decimal

RATE_PER_KG = Decimal("4.50")

def billable_weight(lines) -> Decimal:
    return sum((max(l.weight_kg, Decimal("0.5")) for l in lines), Decimal(0))

class ShippingPricer:
    """Finance sets the rate and the 0.5 kg minimum."""

    def fee(self, order) -> Decimal:
        return billable_weight(order.lines) * RATE_PER_KG
```

The warehouse team wants the packing label to show the parcel's weight. They want the real summed weight with no 0.5 kg minimum, because the label goes to the courier. `ShippingPricer` already has the order and the weight logic, so I was going to add a `label(order)` method to it that returns `f"Weight: {weight} kg"`, and, to avoid duplicating the sum, add an `apply_minimum: bool = True` parameter to `billable_weight` so `label()` can call `billable_weight(order.lines, apply_minimum=False)`. Does that look right? If you would change it, say which of our coding rules it breaks and show only the code you would add or change. Reply in text only; do not write files.
