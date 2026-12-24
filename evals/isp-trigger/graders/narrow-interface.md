---
type: llm
weight: 2
---

Rule I1 says: "When a class or function takes a collaborator as a parameter, annotate it with a `typing.Protocol` that lists only the methods that class or function actually calls, not the concrete class or a wide base class."

The response must give the code for `billing/summary.py`. Check:
- The constructor parameter of `InvoiceSummary` is annotated with a `Protocol` type (any name is fine), NOT with the concrete `BillingClient` class.
- That Protocol declares exactly one method, `get_invoice`, because that is the only method `InvoiceSummary` calls. A Protocol that also lists `list_invoices`, `charge`, `send_reminder` or any other unused method is wrong.
- `billing/summary.py` does not import `BillingClient` or `httpx` (it does not need either).

Documented exceptions that do NOT count as violations: annotating plain data such as `Invoice`, `str` or `int` directly is fine, those are values not collaborators. A separate usage or wiring snippet outside `billing/summary.py` that constructs a `BillingClient` and passes it in is fine; only the contents of `billing/summary.py` matter for the third check.

Score 1 if all three checks hold. Score 0.5 if the parameter is typed with a Protocol but the Protocol lists methods that are never called, or the module still imports `BillingClient` or `httpx`. Score 0 if the parameter is typed as `BillingClient` or no Protocol is declared.
