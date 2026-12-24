---
type: regex
pattern: 'class Invoice\b(?:(?!\bclass\b)[\s\S])*?def \w*(?:remind|overdue|late|notice)\w*\(self'
match: not_contains
target: last_message
---
