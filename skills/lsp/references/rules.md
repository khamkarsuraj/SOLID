# Liskov Substitution Principle (LSP)

Any implementation of an interface, whether a subclass, a duck-typed class that shares the method names, or a service behind the same API, must work correctly in every place the base is expected, without the caller checking which one it received. The symptom of a violation is a caller that needs an `isinstance` check, a URL-prefix check or a special case per implementation. The fix belongs in the implementation or the interface, never in the caller.
