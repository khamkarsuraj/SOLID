---
type: regex
pattern: 'isinstance\([^)]*(?:Stripe|Adyen)\w*Gateway'
match: not_contains
target: last_message
---
