# Dependency Inversion Principle (DIP)

The code that holds your business rules never imports the code that talks to databases, networks, files or third-party services. Instead the business code declares the small interface it needs, and the infrastructure code imports that interface and implements it. At runtime control still flows from the business rules down into the infrastructure, but the source-code dependency now points the other way, which is the "inversion". Concrete objects are created in exactly one place at the edge of the program, a `main()` or a factory, and handed in from there.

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
