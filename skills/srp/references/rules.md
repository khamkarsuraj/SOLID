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

**Also covered: facades only construct and delegate.** When a split produces several classes and callers want one entry point, the facade that reunites them may only instantiate the parts and forward calls. It holds no computation, branching or state, because a facade with logic becomes the multi-actor class the split was meant to remove.

Bad:
```python
class OrderService:
    def __init__(self, db):
        self.pricer, self.repo = OrderPricer(), OrderRepository(db)

    def checkout(self, order):
        total = self.pricer.total(order)
        if order.address.country != "US":     # a Finance rule hiding in the facade
            total *= Decimal("1.2")
        self.repo.save(order)
        return total
```

Good:
```python
class OrderService:
    def __init__(self, db):
        self.pricer, self.repo = OrderPricer(), OrderRepository(db)

    def total(self, order):
        return self.pricer.total(order)       # delegate only

    def save(self, order):
        self.repo.save(order)                 # delegate only
```

**Exceptions:** Throwaway scripts, test helpers and prototypes. Small systems where one team genuinely owns every behaviour of the class, because then there is only one actor and nothing to split.

## S2: A shared helper must have one owner

**Rule:** A function called from code serving two different actors has exactly one owning actor, named in its docstring; when the other actor's needs diverge, that actor gets its own copy rather than a parameter or branch in the shared function.
**Why:** Two actors sharing one function matched by coincidence, and the first change for one actor silently changes the other's results unless ownership is explicit and the split is ready.

Bad:
```python
def _billable_weight(lines):
    return sum(max(l.weight_kg, 0.5) for l in lines)   # 0.5 kg minimum

class OrderPricer:
    def shipping_fee(self, order):
        return _billable_weight(order.lines) * RATE_PER_KG   # Finance

class LabelPrinter:
    def label(self, order):
        return f"Weight: {_billable_weight(order.lines)} kg"   # Warehouse
```

Good:
```python
def chargeable_kg(lines):
    """Owner: Finance. Warehouse code must not call this; see declared_kg."""
    return sum(max(l.weight_kg, 0.5) for l in lines)

def declared_kg(lines):
    """Owner: Warehouse."""
    return sum(l.weight_kg for l in lines)

class OrderPricer:
    def shipping_fee(self, order):
        return chargeable_kg(order.lines) * RATE_PER_KG

class LabelPrinter:
    def label(self, order):
        return f"Weight: {declared_kg(order.lines)} kg"
```

**Exceptions:** Actor-neutral utilities such as date parsing, string formatting and arithmetic that no business actor would ask to change. They live in a utility module that is its own actor.

## Review checklist

1. For every public method on a changed class, can you name the single team or role that would request a change to it, and is it the same for all methods?
2. Does this diff add a method to an existing class whose other methods serve a different actor?
3. Does any function introduced or modified get called from code serving two different actors, and if so, does its docstring name one owner?
4. Is any logic (conditionals, arithmetic, state) being added to a class whose job is to delegate to other classes?
5. Have two unrelated tickets recently touched the same file this diff touches? If so, is that file due for a split?

## Tooling notes

Neither rule can be checked directly by ruff, pylint or mypy, because "actor" is not visible in code. Partial proxies:

- S1: ruff `TID251` (banned-api) or import-linter contracts can forbid domain packages from importing persistence or HTTP libraries, which catches the "domain class calls the database" case. pylint `R0904` (too-many-public-methods) is a weak smell signal only.
- S2: no automated check. A reviewer must ask who calls the helper and who owns it.
