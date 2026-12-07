---
'@nulist/web': minor
'@nulist/sdk': minor
---

The REST API and the SDK cover the rest of the Resend API that applies to a self-hosted instance. New resources: `topics` (create, get, list, update, remove), `suppressions` (add, get, list, remove, `batch.add`, `batch.remove`), `webhooks` (create, get, list, update, remove, `rotateSigningSecret`, `deliveries.list`, `deliveries.get`, `deliveries.replay`, and `verify` to check a delivery's Standard Webhooks signature without dependencies), `usage.get` and `logs` (list, get). Existing resources gain `segments.create`, `segments.update`, `segments.remove`, `contacts.topics.list`, `contacts.topics.update`, `contacts.imports` (create from CSV text, get, list), `emails.update` to reschedule a scheduled email, `emails.metrics`, `broadcasts.duplicate`, `broadcasts.clickedLinks` and `templates.duplicate`. Full-access API keys now cover these endpoints, and existing full-access keys are upgraded by a migration.
