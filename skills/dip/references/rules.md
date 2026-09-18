# Dependency Inversion Principle (DIP)

The code that holds your business rules never imports the code that talks to databases, networks, files or third-party services. Instead the business code declares the small interface it needs, and the infrastructure code imports that interface and implements it. At runtime control still flows from the business rules down into the infrastructure, but the source-code dependency now points the other way, which is the "inversion". Concrete objects are created in exactly one place at the edge of the program, a `main()` or a factory, and handed in from there. Stable, slow-changing platform types (`str`, `dict`, `pathlib.Path`, `datetime`, the standard library in general) are exempt: the rules are about the volatile concrete classes your team is actively changing.

## D1: Inject volatile collaborators and build them in one composition root

**Rule:** A class containing business logic receives every volatile collaborator (database, HTTP client, message queue, mailer, clock, payment gateway) as a constructor argument annotated with a `typing.Protocol` or `abc.ABC`, never by calling the concrete class itself in `__init__` or in a method.
**Why:** Constructing a collaborator inside the class hard-wires that one implementation, so the class cannot be tested or redeployed without it.

Bad:
```python
from inventory.adapters.postgres import PostgresStockTable

class RestockPlanner:
    def __init__(self) -> None:
        self._stock = PostgresStockTable(dsn="postgres://prod")

    def items_below_threshold(self, threshold: int) -> list[str]:
        return [row.sku for row in self._stock.all() if row.qty < threshold]
```

Good:
```python
class StockRow(Protocol):
    sku: str
    qty: int

class StockSource(Protocol):
    def all(self) -> list[StockRow]: ...

class RestockPlanner:
    def __init__(self, stock: StockSource) -> None:
        self._stock = stock

    def items_below_threshold(self, threshold: int) -> list[str]:
        return [row.sku for row in self._stock.all() if row.qty < threshold]
```

**Also covered: concrete objects are built in one composition root.** Concrete implementations of the Protocols are instantiated and wired together in a single entry-point module (`main.py`, `app.py`, a CLI command or a dedicated factory module), and every other module receives them as arguments. No business module reads a global, calls a `get_db()`-style singleton or instantiates an adapter to obtain a dependency. Keeping every `SomethingImpl(...)` call in one file means swapping an implementation is a one-line change in one place.

Bad:
```python
# notifications/digest.py
from notifications.adapters.sendgrid import SendGridMailer
from notifications.adapters.sqlite_repo import SqliteSubscriberRepo

_mailer = SendGridMailer(api_key="...")        # module-level global

def send_daily_digest() -> None:
    repo = SqliteSubscriberRepo("subs.db")     # created inside the use case
    for sub in repo.active():
        _mailer.send(sub.email, "Your digest")
```

Good:
```python
# notifications/digest.py  (no concrete names anywhere)
def send_daily_digest(repo: SubscriberRepo, mailer: Mailer) -> None:
    for sub in repo.active():
        mailer.send(sub.email, "Your digest")

# main.py  (the only module allowed to name concrete adapters)
from notifications.adapters.sendgrid import SendGridMailer
from notifications.adapters.sqlite_repo import SqliteSubscriberRepo
from notifications.digest import send_daily_digest

def main() -> None:
    send_daily_digest(SqliteSubscriberRepo("subs.db"), SendGridMailer(api_key="..."))
```

**Exceptions:** Value objects and pure helpers (`Decimal`, dataclass models, a `Money` type) may be constructed inline; they are stable and carry no I/O. A framework's own wiring hook (a Flask app factory, FastAPI `Depends`, Django `AppConfig.ready`) counts as the composition root. Throwaway scripts, test code and prototypes may construct and wire concrete collaborators directly.

## D2: No source dependency on volatile concretions

**Rule:** A module in the domain or application layer must not import I/O or vendor packages (`requests`, `httpx`, `boto3`, `sqlalchemy`, `psycopg`, `redis`, `smtplib`, `pika`, an ORM model) nor any module from the project's own adapters or infrastructure package; the Protocol the domain needs is defined inside the domain package, and the adapter imports it from there.
**Why:** An import is a compile-time dependency, so one `import boto3` in a policy module ties every test, deployment and refactor of that policy to the vendor SDK.

Bad:
```python
# billing/invoicing.py  (domain module)
import boto3

def archive_invoice(invoice_id: str, pdf: bytes) -> None:
    s3 = boto3.client("s3")
    s3.put_object(Bucket="invoices", Key=f"{invoice_id}.pdf", Body=pdf)
```

Good:
```python
# billing/invoicing.py  (domain module: no vendor imports)
class DocumentStore(Protocol):
    def put(self, key: str, data: bytes) -> None: ...

def archive_invoice(store: DocumentStore, invoice_id: str, pdf: bytes) -> None:
    store.put(f"{invoice_id}.pdf", pdf)

# billing/adapters/s3_store.py  (adapter: imports the domain, not the reverse)
import boto3
from billing.invoicing import DocumentStore

class S3DocumentStore:
    def put(self, key: str, data: bytes) -> None:
        boto3.client("s3").put_object(Bucket="invoices", Key=key, Body=data)
```

**Also covered: never subclass a volatile concrete class to change its behaviour.** Inheritance is the tightest dependency a language offers, so a subclass inherits every import and every future change of the parent along with the one method it meant to replace. To vary behaviour, define a Protocol and write a second implementation; never derive from an adapter, service or repository your team is actively changing, or override one of its concrete methods.

Bad:
```python
from shipping.adapters.ups_rates import UpsRateClient

class FlatRateClient(UpsRateClient):          # inherits HTTP setup, retries, auth
    def quote(self, weight_kg: float) -> float:
        return 9.99                            # overrides a concrete method
```

Good:
```python
class RateProvider(Protocol):
    def quote(self, weight_kg: float) -> float: ...

class FlatRateProvider:
    def quote(self, weight_kg: float) -> float:
        return 9.99

class UpsRateProvider:                         # separate implementation, same Protocol
    def __init__(self, client: "UpsRateClient") -> None:
        self._client = client

    def quote(self, weight_kg: float) -> float:
        return self._client.fetch_rate(weight_kg)
```

**Exceptions:** The standard library and stable typed-data libraries (`dataclasses`, `decimal`, `datetime`, `pydantic` models used purely as data) may be imported anywhere. Subclassing stable framework base classes designed for it (`unittest.TestCase`, `abc.ABC`, `pydantic.BaseModel`, `Exception`) is fine, as is template-method subclassing of your own abstract base class. A one-file script or a prototype has no layers to protect.

## Review checklist

1. Does any module in the domain or use-case layer import `requests`, `httpx`, `boto3`, `sqlalchemy`, `psycopg`, `redis`, `smtplib`, or a module from the project's adapters package?
2. Does any business-logic class or function call a concrete adapter's constructor, or a `get_*()` singleton, instead of receiving it as a parameter?
3. Is every injected collaborator annotated with a Protocol or ABC rather than a concrete class name?
4. Are the concrete adapters instantiated only in the entry point or a factory module, with the use case receiving them as arguments?
5. Does the diff add a subclass of a concrete adapter or service, or override one of its non-abstract methods?

## Tooling notes

- import-linter enforces D2 and the composition-root half of D1 directly: a `layers` contract (`domain` below `application` below `adapters` below `main`) or a `forbidden` contract listing the vendor packages fails CI on the first bad import.
- ruff can enforce D2 per directory with `TID251` (banned-api) configured to ban the vendor modules inside the domain package; `TID252` forces absolute imports so the direction of dependencies is visible.
- mypy supports D1 indirectly: with `disallow_untyped_defs`, every constructor parameter must be annotated, which makes Protocol versus concrete annotations reviewable, and it catches a concrete class that fails to satisfy the Protocol at the composition root.
- The no-subclassing half of D2 is not machine-enforceable; rely on the review checklist.
