---
name: dip
description: Use when a business-logic class needs a database, HTTP client, queue, mailer or other external service, when choosing where to instantiate concrete objects, or when tempted to subclass an adapter. Dependency Inversion Principle rules D1 and D2.
---

# Dependency Inversion Principle

Business rules declare the interfaces they need and never import the infrastructure that implements them. Concrete objects are built in one place at the edge and passed in, so the source dependency points toward the policy while control flows outward.

## Rules

1. **D1 Inject volatile collaborators and build them in one composition root.** Constructor injection typed as a Protocol; concrete objects created only in `main` or a factory.
2. **D2 No source dependency on volatile concretions.** Domain modules never import I/O or vendor packages or the adapters package, and never subclass a volatile concrete class.

## How to apply

1. Give business classes their collaborators through the constructor, typed as a Protocol or ABC.
2. Instantiate concrete adapters only in `main`, a factory or the framework's wiring hook.
3. Never import a vendor or I/O package, or the adapters package, from a domain module.
4. To change an adapter's behaviour, write a second implementation of its Protocol instead of subclassing it.
5. Run the review checklist in `references/rules.md` before saying the change is done.

Read `references/rules.md` for the full rules, Python examples and exceptions.
