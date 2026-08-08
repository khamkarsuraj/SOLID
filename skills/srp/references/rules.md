# Single Responsibility Principle (SRP)

A module, meaning a source file or a class with the functions and data it owns, answers to exactly one actor: one team or business role that asks for changes to it. SRP is not "a class does one thing". It is "only one group of people can make this class change", because when two groups share a module, one group's change silently breaks the other's behaviour and their edits collide in the same file.

The test: for each public method, ask "who would file the ticket to change this?" If the answers differ, the methods belong in different modules.

## S1: One actor per class

**Rule:** A class or module contains only code whose change requests come from a single actor; if two teams or roles would each ask for changes to the same class, split it so each has its own.
**Why:** Code owned by two actors means one actor's change can break the other's feature, and two developers edit the same file for unrelated reasons.

Bad:
```python
class Order:
    def __init__(self, lines, address):
        self.lines, self.address = lines, address

    def total(self):            # Finance decides pricing rules
        return sum(l.qty * l.unit_price for l in self.lines)

    def shipping_label(self):   # Warehouse decides label layout
        return f"{self.address.name}\n{self.address.street}"

    def save(self, db):         # Platform team decides the schema
        db.execute("INSERT INTO orders ...", self.lines)
```

Good:
```python
@dataclass(frozen=True)
class OrderData:
    lines: list[Line]
    address: Address

class OrderPricer:              # owned by Finance
    def total(self, order: OrderData) -> Decimal:
        return sum(l.qty * l.unit_price for l in order.lines)

class LabelPrinter:             # owned by Warehouse
    def label(self, order: OrderData) -> str:
        return f"{order.address.name}\n{order.address.street}"

class OrderRepository:          # owned by Platform
    def save(self, order: OrderData) -> None: ...
```
