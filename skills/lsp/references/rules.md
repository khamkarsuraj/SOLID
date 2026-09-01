# Liskov Substitution Principle (LSP)

Any implementation of an interface, whether a subclass, a duck-typed class that shares the method names, or a service behind the same API, must work correctly in every place the base is expected, without the caller checking which one it received. The symptom of a violation is a caller that needs an `isinstance` check, a URL-prefix check or a special case per implementation. The fix belongs in the implementation or the interface, never in the caller.

## L1: Callers never branch on the concrete implementation

**Rule:** Code that takes an interface must not inspect which implementation it got (`isinstance`, `type()`, `hasattr`, class name, URL prefix or vendor name) to decide what to do.
**Why:** Every such branch is proof the implementations are not interchangeable, and each new implementation will force another branch in every caller.

Bad:
```python
def notify(channel, user, text):
    if isinstance(channel, SmsChannel):
        channel.send(user.phone, text[:160])
    elif isinstance(channel, EmailChannel):
        channel.send(user.email, text, subject="Update")
    else:
        channel.send(user, text)
```

Good:
```python
class Channel(Protocol):
    def send(self, user: User, text: str) -> None: ...

class SmsChannel:
    def send(self, user: User, text: str) -> None:
        self._gateway.push(user.phone, text[:160])

class EmailChannel:
    def send(self, user: User, text: str) -> None:
        self._smtp.deliver(user.email, subject="Update", body=text)

def notify(channel: Channel, user: User, text: str) -> None:
    channel.send(user, text)
```

**Exceptions:** A factory or registry that builds the implementation from configuration, and serialization code whose whole job is dispatching on type. Both sit at a single boundary; the rest of the code still sees only the interface.

## L2: An override honors the base contract, and a shared test suite proves it

**Rule:** An override must not reject inputs the base method accepts, return a narrower or optional result where the base guarantees a value, or raise exception types the base does not document.
**Why:** Callers are written against the base's contract, so any tightening of inputs or loosening of outputs breaks them only at runtime and only for one implementation.

Bad:
```python
class Storage:
    def put(self, key: str, data: bytes) -> str:
        """Store data under key; return a URL that serves it."""

class CloudStorage(Storage):
    def put(self, key: str, data: bytes) -> str | None:
        if "/" in key:                 # rejects keys the base accepts
            raise ValueError("no slashes")
        self._client.upload(key, data)
        return None                    # drops the promised URL
```

Good:
```python
class CloudStorage(Storage):
    def put(self, key: str, data: bytes) -> str:
        safe_key = key.replace("/", "__")   # absorb the vendor limit here
        self._client.upload(safe_key, data)
        return f"https://{self._bucket}/{safe_key}"
```

**Also covered: one contract test suite runs against every implementation.** Substitutability is a behavioural claim, and the only way to know all implementations make the same promise is to check them with the same tests. Write the behaviour callers rely on once, parametrized over every implementation, so a new implementation cannot ship without passing what the others pass.

Bad:
```python
def test_local_storage_roundtrip(tmp_path):
    s = LocalStorage(tmp_path)
    url = s.put("a.txt", b"hi")
    assert url.startswith("file://")

# CloudStorage has its own test with different assertions,
# and InMemoryStorage has none.
```

Good:
```python
@pytest.fixture(params=[LocalStorage, CloudStorage, InMemoryStorage])
def storage(request, tmp_path):
    return request.param.for_tests(tmp_path)

def test_put_returns_url_that_serves_the_data(storage):
    url = storage.put("docs/a.txt", b"hi")
    assert storage.fetch(url) == b"hi"

def test_put_accepts_nested_keys(storage):
    assert storage.put("a/b/c.txt", b"x")
```

**Exceptions:** None for the contract itself. If a vendor or backend genuinely cannot meet it, change the interface for everyone rather than quietly diverging in one implementation. The shared test suite may wait in scripts and prototypes that have a single implementation; add it the moment a second one appears.

## Review checklist

1. Does any function that takes an interface check `isinstance`, `type()`, `hasattr`, a class name or a vendor string before calling it?
2. Does any override declare stricter parameter types, a wider or optional return type, or raise exceptions the base method does not?
3. When this diff adds a new implementation of an existing interface, does it run through the same contract tests as the existing ones?
4. When this diff adds a special case for one backend, vendor or subclass, could that logic move inside the implementation instead?
5. Does any concrete class satisfy an interface method with `NotImplementedError`, `pass` or a placeholder value? That is rule I1 in the `isp` skill; point the author there.

## Tooling notes

- mypy and pyright enforce the typed half of L2: an override with incompatible parameter or return types is reported as an incompatible override. They do not see stricter runtime validation or new exception types.
- pylint `W0221` (arguments-differ) and `W0222` (signature-differs) catch overrides that change the parameter list.
- ruff has no rule for `isinstance` branching. A plain grep for `isinstance(` outside factories and serializers is a practical stand-in for L1.
- The contract-test half of L2 cannot be linted; it is a review-time check.
