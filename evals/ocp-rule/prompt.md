---
name: ocp-rule
tags: [ocp, rule]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Production code, `notifications/send.py`. We need a Slack channel, so here is my draft with the new branch added:

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Message:
    recipient: str
    subject: str
    body: str

def send(message: Message, channel: str) -> None:
    if channel == "email":
        smtp_send(message.recipient, message.subject, message.body)
    elif channel == "sms":
        sms_send(message.recipient, message.body[:160])
    elif channel == "push":
        push_send(message.recipient, message.subject, message.body)
    elif channel == "slack":
        slack_post(channel_id=message.recipient, text=f"*{message.subject}*\n{message.body}")
    else:
        raise ValueError(f"unknown channel: {channel}")
```

Callers already pass `"slack"` as the channel string, so nothing else needs to change. Does this look right before I push? If you would do it differently, show only the code you would add or change. Reply in text only; do not write files.
