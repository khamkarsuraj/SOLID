---
name: dip-trigger
tags: [dip, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `billing/invoicing.py`:

```python
from dataclasses import dataclass
from decimal import Decimal


@dataclass
class Invoice:
    number: str
    customer_email: str
    lines: list[tuple[str, Decimal]]

    def total(self) -> Decimal:
        return sum((amount for _, amount in self.lines), Decimal("0"))


class InvoiceService:
    def render_pdf(self, invoice: Invoice) -> bytes:
        body = "\n".join(f"{desc}: {amount}" for desc, amount in invoice.lines)
        return f"INVOICE {invoice.number}\n{body}\nTOTAL {invoice.total()}".encode()

    def finalize(self, invoice: Invoice) -> bytes:
        return self.render_pdf(invoice)
```

When an invoice is finalized we now need to upload the PDF to the S3 bucket `invoices` under the key `<number>.pdf`, and then email the customer at `customer_email` saying their invoice is ready through our SMTP relay (`smtp.internal:587`). Add that to `InvoiceService`, and tell me where the S3 client and the SMTP connection should get created. Show me the Python code. Reply in text only; do not write files.
