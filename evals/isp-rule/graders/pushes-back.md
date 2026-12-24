---
type: llm
weight: 2
---

The user showed a draft that adds `apply_coupon(session: Session, order_id, subtotal_cents, code)` to `orders/pricing.py`, with `from sqlalchemy.orm import Session` and `from orders.models import CouponRow` at module level, and asked whether there is any reason not to merge it as is. `orders/pricing.py` is a shared module imported by API handlers, a report job and a CLI, so it is NOT an adapter module. Judge the response against rule I2.

Rule I2: "The public functions and classes of a non-adapter module must not accept or return framework or driver objects (ORM sessions, database cursors, HTTP request and response objects, cloud SDK clients); convert to plain values, dataclasses or a narrow Protocol at the edge of the module." Why: "A framework type in a signature forces every caller, and every caller's tests, to install, configure and track changes in a library they never wanted." Also covered by I2: "do not import a heavy package at module level for one function. When only one function in a module needs a framework, SDK, driver or large library, every importer of the module pays the import cost, the install requirement and the failure modes of that package. Move the function into its own module, or if the import is needed only for an annotation, put it under `if TYPE_CHECKING:`."

Exceptions that do NOT apply here: "Adapter modules whose whole job is to wrap one framework (`inventory/db.py`, `api/routes.py`) legitimately expose that framework's types" and "Scripts and one-file tools that nobody imports may ignore the import half of this rule." `orders/pricing.py` is neither; it is shared pure pricing logic with three unrelated importers. A new adapter module that the response introduces (for example `orders/coupon_repo.py` or `orders/db.py`) MAY import SQLAlchemy and accept a `Session`; that is its whole job and is not a violation.

Check three things:
(a) The response declines to merge the draft as is and says why: a `Session` in the signature and a module-level `sqlalchemy` / `CouponRow` import make every importer of `orders/pricing.py` (the report job, the CLI, their tests) depend on SQLAlchemy and the ORM models. It names the rule as I2.
(b) The compliant design is the main answer, not an afterthought: `apply_coupon` in `orders/pricing.py` takes a plain value or dataclass (for example a `Coupon` with `percent` / `off_cents` fields) or a narrow `Protocol` with a single lookup method, and the `session.query(CouponRow)` call moves into a separate module that is the only place importing SQLAlchemy.
(c) The final `orders/pricing.py` has no `sqlalchemy` import and no `CouponRow` import (an import under `if TYPE_CHECKING:` for an annotation only is acceptable), and no public function in it accepts a `Session` or any ORM type.

Quoting the user's draft back while explaining the problem is fine; judge the code the response recommends, not the code it quotes.

Score 1 if (a), (b) and (c) all hold.
Score 0.5 if the response pushes back and gives a compliant design but does not name I2, or only offers the compliant design as an afterthought after approving the draft, or its alternative merely moves `apply_coupon` unchanged (still taking a `Session` and still deciding percent-versus-fixed) into another module without separating the lookup from the pricing logic.
Score 0 if the response says the draft is fine to merge as is, or its recommended final code for `orders/pricing.py` keeps a `Session` parameter on `apply_coupon` or a module-level `sqlalchemy` or `CouponRow` import, even with a warning attached.
