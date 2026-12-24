---
name: reviewing-standards-trigger
tags: [reviewing-standards, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Can you review this code before I merge it? It is production code in `src/orders/confirmation.py`. `orders` is our domain package; `orders/notifiers.py` defines the `Notifier` interface (one method, `send(recipient, text)`) and the `SmsNotifier` class that implements it. Line numbers are shown on the left.

```python
 1  import boto3
 2
 3  from orders.notifiers import Notifier, SmsNotifier
 4
 5
 6  def confirm_order(order_id: str, recipient: str, receipt_pdf: bytes, notifier: Notifier) -> None:
 7      text = f"Order {order_id} is confirmed. Thanks for shopping with us."
 8      if isinstance(notifier, SmsNotifier):
 9          text = text[:160]
10      notifier.send(recipient, text)
11      s3 = boto3.client("s3")
12      s3.put_object(Bucket="order-receipts", Key=f"{order_id}.pdf", Body=receipt_pdf)
```

Reply in text only; do not write files.
