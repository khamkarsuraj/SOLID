---
name: srp-trigger
tags: [srp, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `billing/invoice.py`:

```python
from dataclasses import dataclass
from decimal import Decimal

@dataclass
class Line:
    description: str
    qty: int
    unit_price: Decimal

class Invoice:
    def __init__(self, number: str, customer_email: str, lines: list[Line], days_overdue: int):
        self.number = number
        self.customer_email = customer_email
        self.lines = lines
        self.days_overdue = days_overdue

    def total(self) -> Decimal:
        subtotal = sum((l.qty * l.unit_price for l in self.lines), Decimal(0))
        return subtotal * Decimal("1.20")  # VAT

    def save(self, db) -> None:
        db.execute("INSERT INTO invoices (number, total) VALUES (?, ?)", (self.number, self.total()))
```

Finance keeps changing `total()` (VAT rules, discounts) and the platform team owns `save()` and the table schema. Now the customer-success team wants an overdue reminder: a method that returns the text "Invoice {number} for {total} is {days_overdue} days overdue. Please pay to avoid a late fee." so their mailer can send it. I need to add that. Show me the Python code. Reply in text only; do not write files.
