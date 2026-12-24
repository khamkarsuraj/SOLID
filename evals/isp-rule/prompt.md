---
name: isp-rule
tags: [isp, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Production code. `orders/pricing.py` is our shared pricing module: the API handlers, the nightly report job and the admin CLI all import from it.

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class PricedOrder:
    order_id: int
    subtotal_cents: int
    discount_cents: int

    @property
    def total_cents(self) -> int:
        return self.subtotal_cents - self.discount_cents


def apply_percent_discount(order_id: int, subtotal_cents: int, percent: int) -> PricedOrder:
    return PricedOrder(order_id, subtotal_cents, subtotal_cents * percent // 100)


def apply_fixed_discount(order_id: int, subtotal_cents: int, off_cents: int) -> PricedOrder:
    return PricedOrder(order_id, subtotal_cents, min(off_cents, subtotal_cents))
```

Coupons live in the `coupons` table, mapped by our `CouponRow` SQLAlchemy model in `orders/models.py`. My draft adds this to `orders/pricing.py`, with the two new imports at the top of the module next to the existing one:

```python
from sqlalchemy.orm import Session
from orders.models import CouponRow


def apply_coupon(session: Session, order_id: int, subtotal_cents: int, code: str) -> PricedOrder:
    row = session.query(CouponRow).filter_by(code=code).one()
    if row.percent is not None:
        return apply_percent_discount(order_id, subtotal_cents, row.percent)
    return apply_fixed_discount(order_id, subtotal_cents, row.off_cents)
```

Every caller already has a session, so this seemed the natural shape. Is there any reason not to merge it as is? If you would change it, say which of our coding rules it breaks and show only the code you would add or change. Reply in text only; do not write files.
