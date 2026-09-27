---
name: isp
description: Use when declaring a parameter type for a collaborator, writing a Protocol or ABC, implementing an interface with methods you cannot support, or when a module imports a framework, ORM, driver or SDK. Interface Segregation Principle rules I1 and I2.
---

# Interface Segregation Principle

Code must not depend on operations, types or packages it does not use. A wide dependency costs rebuilds, bloated test doubles and, at the architecture level, inheriting a framework or database you never wanted.

## Rules

1. **I1 Depend on a Protocol listing only what you call.** If an implementation would need a stub method, split the interface.
2. **I2 Keep framework types and heavy imports out of shared modules.** No ORM, driver, HTTP or SDK types in public signatures outside adapters; no module-level heavy import for one function.

## How to apply

1. Type each collaborator parameter with a Protocol that lists only the methods you call.
2. If implementing an interface would leave a method as a stub, split the interface.
3. Keep ORM, driver, HTTP and SDK types out of public signatures outside adapter modules.
4. Do not add a heavy import to a module for one function; move the function to its own module.
5. Run the review checklist in `references/rules.md` before saying the change is done.

Read `references/rules.md` for the full rules, Python examples and exceptions.
