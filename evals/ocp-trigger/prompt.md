---
name: ocp-trigger
tags: [ocp, trigger]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

I have this production code in `shipping/rates.py`:

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Parcel:
    weight_kg: float
    distance_km: float

def shipping_cost(parcel: Parcel, carrier: str) -> float:
    if carrier == "ground":
        return 3.0 + 0.8 * parcel.weight_kg
    elif carrier == "air":
        return 9.0 + 1.5 * parcel.weight_kg + 0.02 * parcel.distance_km
    elif carrier == "freight":
        return 25.0 + 0.3 * parcel.weight_kg
    raise ValueError(f"unknown carrier: {carrier}")
```

We are signing a new carrier called "overnight": flat 14.0 plus 2.0 per kg, and an extra 5.0 if the distance is over 500 km. Show me the Python code to support it. Reply in text only; do not write files.
