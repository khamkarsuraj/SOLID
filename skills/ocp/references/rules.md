# Open-Closed Principle (OCP)

A module lets you add behaviour by writing new code next to it, not by editing code that already works. Getting there takes two moves: separate the things that change for different reasons (SRP), then point every source dependency toward the code you most want to keep stable (DIP), so higher-level policy never depends on lower-level detail. The two rules here cover the module level: how a new variant gets added, and how callers reach a module from outside.

## O1: New variant, new code, not a new branch

**Rule:** Do not select behaviour with `if`/`elif`/`match` on a type tag, kind string or enum when adding a new kind would mean editing that function; dispatch to a class, function or registry entry instead.
**Why:** A branch-per-kind function is reopened and re-tested every time a kind is added, and every existing kind is put at risk by the edit.

Bad:
```python
def shipping_cost(parcel: Parcel, carrier: str) -> float:
    if carrier == "swift":
        return 4.0 + 0.5 * parcel.weight_kg
    elif carrier == "bulk":
        return 2.0 + 1.1 * parcel.weight_kg
    raise ValueError(carrier)  # every new carrier edits this function
```

Good:
```python
class Carrier(Protocol):
    def cost(self, parcel: Parcel) -> float: ...

class Swift:
    def cost(self, parcel: Parcel) -> float:
        return 4.0 + 0.5 * parcel.weight_kg

class Bulk:
    def cost(self, parcel: Parcel) -> float:
        return 2.0 + 1.1 * parcel.weight_kg

def shipping_cost(parcel: Parcel, carrier: Carrier) -> float:
    return carrier.cost(parcel)  # a new carrier is a new class; this never changes
```
