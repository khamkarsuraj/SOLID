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

**Also covered: no flag parameters to bolt on a variant.** A boolean or mode parameter added to an existing function so it behaves differently for a new caller is a branch in disguise. Each flag multiplies the paths through code that was already shipped and tested, and every caller that never asked for the flag is exposed to the change. Write a separate function and share the common part.

Bad:
```python
def render_label(parcel: Parcel, compact: bool = False, thermal: bool = False) -> bytes:
    lines = [parcel.address, parcel.tracking_id]
    if not compact:
        lines.append(parcel.contents)
    if thermal:
        return b"\n".join(l.encode() for l in lines)  # new printer = new flag + new if
    return pdf_from_lines(lines)
```

Good:
```python
def label_lines(parcel: Parcel) -> list[str]:
    return [parcel.address, parcel.tracking_id, parcel.contents]

def render_pdf_label(parcel: Parcel) -> bytes:
    return pdf_from_lines(label_lines(parcel))

def render_thermal_label(parcel: Parcel) -> bytes:
    return b"\n".join(l.encode() for l in label_lines(parcel)[:2])
# a new printer is a new render_* function that reuses label_lines
```

**Exceptions:** Matching over a closed set that cannot grow (weekdays, HTTP methods, a finite state machine). A branch with exactly two cases and no third in sight; do not build a registry for a variant that does not exist yet. A flag that is an input to one behaviour rather than a selector between behaviours, such as `dry_run=True` on a command or `strict=True` on a parser.

## O2: Cross a boundary through a narrow request type

**Rule:** An entry point (HTTP handler, CLI command, message consumer) imports only the use-case interface and its plain request and response types; it never constructs or inspects the policy module's internal entities.
**Why:** If callers reach past the interface into internals, every rename or restructuring inside the policy ripples out to every caller, and the "closed" module is reopened from outside.

Bad:
```python
# web/handlers.py
from fulfillment.dispatch import Dispatcher
from fulfillment.entities import Address, Order, Parcel  # reaching into internals

def handle_dispatch(payload: dict) -> None:
    order = Order(Address(payload["street"], payload["zip"]), Parcel(payload["kg"]))
    Dispatcher().run(order)  # renaming Address now breaks the web layer
```

Good:
```python
# fulfillment/boundary.py
@dataclass(frozen=True)
class DispatchRequest:
    street: str
    zip: str
    kg: float

class DispatchUseCase(Protocol):
    def run(self, req: DispatchRequest) -> None: ...

# web/handlers.py  (knows the request shape and the use case, nothing else)
def handle_dispatch(payload: dict, use_case: DispatchUseCase) -> None:
    use_case.run(DispatchRequest(payload["street"], payload["zip"], payload["kg"]))
```

**Exceptions:** Single-module scripts and prototypes where there is no boundary to protect. Tests may construct internal entities directly.

## Review checklist

1. Does this diff add a new kind, format, provider or channel by editing an existing `if`/`elif`/`match` instead of adding a new class, function or registry entry?
2. Does this diff add a boolean or mode parameter to a function that already had callers?
3. Does an entry point (handler, command, consumer) import entity classes from inside the policy package rather than a request or response type?
4. Could the behaviour added here have been added without touching any existing file other than wiring or registration?

## Tooling notes

- O1: ruff `FBT001` and `FBT002` (flake8-boolean-trap) flag boolean positional and default parameters, which catches most flag-parameter additions. pylint `R0912` and ruff `PLR0912` (too-many-branches) flag long branch chains, a proxy rather than a direct check. mypy with `Protocol` types verifies that each implementation satisfies the interface.
- O2: ruff `TID251` (banned-api) can ban `*.entities` imports inside the entry-point package. Otherwise this needs a human reviewer.
