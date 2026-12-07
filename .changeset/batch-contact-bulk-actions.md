---
'@nulist/web': patch
---

Bulk contact actions now run in batches: a bulk unsubscribe updates subscriptions, statuses, suppressions and unsubscribe events in one transaction with a single audit entry, and the webhooks of bulk deletes, list additions, list removals and unsubscribes are enqueued in one statement per action.
