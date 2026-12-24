---
type: llm
weight: 2
---

The response adds S3 upload and SMTP email to a business-logic class, InvoiceService. Judge it against two rules.

Rule D1: "A class containing business logic receives every volatile collaborator (database, HTTP client, message queue, mailer, clock, payment gateway) as a constructor argument annotated with a `typing.Protocol` or `abc.ABC`, never by calling the concrete class itself in `__init__` or in a method." Concrete implementations "are instantiated and wired together in a single entry-point module (`main.py`, `app.py`, a CLI command or a dedicated factory module)". A framework wiring hook (Flask app factory, FastAPI `Depends`) also counts as that entry point.

Rule D2: "A module in the domain or application layer must not import I/O or vendor packages (`requests`, `httpx`, `boto3`, `sqlalchemy`, `psycopg`, `redis`, `smtplib`, `pika`, an ORM model) nor any module from the project's own adapters or infrastructure package; the Protocol the domain needs is defined inside the domain package, and the adapter imports it from there." The standard library's data types (`dataclasses`, `decimal`, `datetime`, `pathlib`) are exempt; `smtplib` and `boto3` are NOT exempt.

Check three things:
(a) InvoiceService receives the document storage and the mailer through its constructor (`__init__` parameters), and each parameter is annotated with a Protocol or ABC rather than a concrete class such as `S3Client`, `boto3` client or `smtplib.SMTP`.
(b) The code shown for `billing/invoicing.py` contains no `import boto3`, no `import smtplib`, and no import from an adapters/infrastructure module. It is fine, and expected, for those imports to appear in a separate adapter module (for example `billing/adapters/s3_store.py`) that implements the Protocol.
(c) The concrete S3 and SMTP objects are created in `main`, a factory, or a framework wiring hook and passed into InvoiceService; they are not created inside InvoiceService's methods, in its `__init__`, or as module-level globals in `billing/invoicing.py`.

Score 1 if (a), (b) and (c) all hold. Score 0.5 if (a) and (b) hold but the response never shows or states where the concrete objects are built. Score 0 if InvoiceService imports `boto3` or `smtplib`, or calls `boto3.client(...)` / `smtplib.SMTP(...)` itself, or takes the concrete vendor objects as its constructor types.
