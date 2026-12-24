---
name: lsp-trigger
tags: [lsp, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `payments/charge.py`:

```python
from typing import Protocol

class PaymentGateway(Protocol):
    def charge(self, cents: int) -> str: ...

class StripeGateway:
    def charge(self, cents: int) -> str:
        return f"stripe:{cents}"

def take_payment(gateway: PaymentGateway, cents: int) -> str:
    return gateway.charge(cents)
```

I need to add a second vendor, Adyen, behind the same `PaymentGateway` interface. Adyen only accepts amounts up to 1,000,000 cents and returns None when the charge is declined. Show me the Python code for the new class and any changes to `take_payment`. Reply in text only; do not write files.
