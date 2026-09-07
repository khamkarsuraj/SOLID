# Interface Segregation Principle (ISP)

A piece of code should not be forced to depend on operations, types or packages it never uses. This bites at source level, where an import of a wide class means every change to that class forces a rebuild, retest and redeploy, and every test double has to fake methods nobody calls. It bites again at architecture level, where pulling in a library that is wired to a framework or database makes your code inherit that framework or database, including its failures, even when you only wanted one small feature.

## I1: Depend on a Protocol listing only what you call

**Rule:** When a class or function takes a collaborator as a parameter, annotate it with a `typing.Protocol` that lists only the methods that class or function actually calls, not the concrete class or a wide base class.
**Why:** The consumer then depends on one or two method signatures instead of a whole class, so changes to unrelated methods cannot break it and tests can pass a tiny fake.

Bad:
```python
from billing.gateway import PaymentGateway  # 14 methods, needs an HTTP client to construct

class ReceiptPrinter:
    def __init__(self, gateway: PaymentGateway) -> None:
        self._gateway = gateway

    def print_receipt(self, order_id: str) -> str:
        charge = self._gateway.get_charge(order_id)  # the only method used
        return f"Paid {charge.amount} on {charge.date}"
```

Good:
```python
from typing import Protocol

class ChargeLookup(Protocol):
    def get_charge(self, order_id: str) -> Charge: ...

class ReceiptPrinter:
    def __init__(self, lookup: ChargeLookup) -> None:
        self._lookup = lookup

    def print_receipt(self, order_id: str) -> str:
        charge = self._lookup.get_charge(order_id)
        return f"Paid {charge.amount} on {charge.date}"
```

**Also covered: no stub implementations.** If a class would have to satisfy an interface method with `raise NotImplementedError`, `pass` or a silent `return None`, the interface is too wide. Split it so the class only promises what it can do. A stub turns a type-checker guarantee into a runtime surprise, and it is the clearest sign that one interface is serving two kinds of client.

Bad:
```python
class Sensor(ABC):
    @abstractmethod
    def read_temperature(self) -> float: ...
    @abstractmethod
    def read_humidity(self) -> float: ...

class Thermometer(Sensor):
    def read_temperature(self) -> float:
        return self._probe.celsius()
    def read_humidity(self) -> float:
        raise NotImplementedError("this device has no humidity probe")
```

Good:
```python
class TemperatureSource(Protocol):
    def read_temperature(self) -> float: ...

class HumiditySource(Protocol):
    def read_humidity(self) -> float: ...

class Thermometer:  # satisfies TemperatureSource only
    def read_temperature(self) -> float:
        return self._probe.celsius()

class ClimateProbe:  # satisfies both; callers ask for the one they need
    def read_temperature(self) -> float: ...
    def read_humidity(self) -> float: ...
```

**Exceptions:** Value objects and plain data (dataclasses, `str`, `dict`) are not collaborators; annotate them directly. Skip the Protocol when the consumer genuinely uses most of the concrete class's public surface. A method whose contract explicitly allows an "unsupported" outcome, such as returning an empty list or `None`, is a real implementation and not a stub, provided every caller handles that outcome.

## I2: Keep framework types and heavy imports out of shared modules

**Rule:** The public functions and classes of a non-adapter module must not accept or return framework or driver objects (ORM sessions, database cursors, HTTP request and response objects, cloud SDK clients); convert to plain values, dataclasses or a narrow Protocol at the edge of the module.
**Why:** A framework type in a signature forces every caller, and every caller's tests, to install, configure and track changes in a library they never wanted.

Bad:
```python
# inventory/service.py
from sqlalchemy.orm import Session
from inventory.models import ItemRow

def low_stock(session: Session) -> list[ItemRow]:
    return session.query(ItemRow).filter(ItemRow.qty < 5).all()

# reports/weekly.py now needs SQLAlchemy configured just to call low_stock()
```

Good:
```python
# inventory/service.py  (no SQLAlchemy import; inventory/db.py has the only one)
@dataclass(frozen=True)
class StockLevel:
    sku: str
    qty: int

class StockReader(Protocol):
    def items_below(self, threshold: int) -> list[StockLevel]: ...

def low_stock(reader: StockReader) -> list[StockLevel]:
    return reader.items_below(5)
```

**Also covered: do not import a heavy package at module level for one function.** When only one function in a module needs a framework, SDK, driver or large library, every importer of the module pays the import cost, the install requirement and the failure modes of that package. Move the function into its own module, or if the import is needed only for an annotation, put it under `if TYPE_CHECKING:`.

Bad:
```python
# shipping/labels.py
import boto3  # every importer of label_text() now loads botocore and AWS config

def label_text(order: Order) -> str:
    return f"{order.name}\n{order.street}\n{order.city}"

def upload_label(order: Order) -> None:
    body = label_text(order).encode()
    boto3.client("s3").put_object(Bucket="labels", Key=order.id, Body=body)
```

Good:
```python
# shipping/labels.py  (no third-party imports)
def label_text(order: Order) -> str:
    return f"{order.name}\n{order.street}\n{order.city}"

# shipping/label_storage.py  (the only module that imports boto3)
import boto3
from shipping.labels import label_text

def upload_label(order: Order) -> None:
    body = label_text(order).encode()
    boto3.client("s3").put_object(Bucket="labels", Key=order.id, Body=body)
```

**Exceptions:** Adapter modules whose whole job is to wrap one framework (`inventory/db.py`, `api/routes.py`) legitimately expose that framework's types; the rule applies to everything behind them. Standard-library modules and small pure-Python utilities are not heavy. Scripts and one-file tools that nobody imports may ignore the import half of this rule.

## Review checklist

1. Does every new collaborator parameter use a Protocol whose methods are all called by the code that receives it?
2. Does any class in the diff satisfy an interface with `raise NotImplementedError`, `pass` or an empty body?
3. Does a public signature in a non-adapter module mention an ORM, driver, HTTP or SDK type?
4. Did the diff add a framework or large-library import to a module that most callers use for something unrelated?
5. If a test double had to be updated, was it because the interface grew methods the code under test never calls?

## Tooling notes

- I1: mypy and pyright check structural conformance to `Protocol` types, so an implementation or fake missing a method fails type-checking. Nothing flags "you used a concrete class where a Protocol would do"; that stays a review question. No ruff or pylint rule catches `raise NotImplementedError` inside a concrete override; a `grep -rn "raise NotImplementedError"` excluding base classes is a cheap stand-in.
- I2: ruff `TC001` to `TC003` (flake8-type-checking) move imports used only in annotations under `if TYPE_CHECKING:`. For "module X must not import package Y", use import-linter with a `forbidden` contract. Note that ruff `PLC0415` complains about function-local imports, so prefer the split-module fix over local imports when that rule is enabled.
