---
name: applying-standards-trigger
tags: [applying-standards, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `orders/order.py`:

```python
from dataclasses import dataclass, field


@dataclass
class LineItem:
    sku: str
    unit_cents: int
    quantity: int


@dataclass
class Order:
    id: str
    items: list[LineItem] = field(default_factory=list)

    def total(self) -> int:
        return sum(item.unit_cents * item.quantity for item in self.items)
```

Add a `discount_percent` field to `Order` (an integer from 0 to 100, default 0) and apply it in `total()` so the discount is taken off the sum, rounding down to whole cents. Show me the updated class. Reply in text only; do not write files.
