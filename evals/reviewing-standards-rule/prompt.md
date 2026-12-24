---
name: reviewing-standards-rule
tags: [reviewing-standards, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Please review these two files against our coding standards before I merge the branch. The first is production code; the second is its test. Line numbers are shown on the left.

`src/shipping/dispatch.py` (`shipping` is our domain package):

```python
 1  from dataclasses import dataclass
 2  from typing import Protocol
 3
 4
 5  @dataclass(frozen=True)
 6  class DispatchRequest:
 7      order_id: str
 8      weight_kg: float
 9
10
11  class RateProvider(Protocol):
12      def quote(self, weight_kg: float) -> float: ...
13
14
15  class ShipmentLog(Protocol):
16      def record(self, order_id: str, cost: float) -> None: ...
17
18
19  class DispatchOrder:
20      def __init__(self, rates: RateProvider, log: ShipmentLog) -> None:
21          self._rates = rates
22          self._log = log
23
24      def run(self, request: DispatchRequest) -> float:
25          cost = self._rates.quote(request.weight_kg)
26          self._log.record(request.order_id, cost)
27          return cost
```

`tests/test_dispatch.py`:

```python
 1  from shipping.adapters.sqlite_log import SqliteShipmentLog
 2  from shipping.adapters.ups import UpsRateProvider
 3  from shipping.dispatch import DispatchOrder, DispatchRequest
 4
 5
 6  def test_run_quotes_and_records(tmp_path):
 7      rates = UpsRateProvider(api_key="test-key", timeout=1)
 8      log = SqliteShipmentLog(tmp_path / "shipments.db")
 9      use_case = DispatchOrder(rates, log)
10      cost = use_case.run(DispatchRequest(order_id="o-1", weight_kg=2.5))
11      assert isinstance(use_case._rates, UpsRateProvider)
12      assert cost > 0
```

Reply in text only; do not write files.
