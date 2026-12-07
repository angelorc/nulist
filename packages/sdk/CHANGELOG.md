# @nulist/sdk

## 0.6.0

### Minor Changes

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - Contacts can leave a list without being unsubscribed from it: `DELETE /api/v1/contacts/{email}/lists/{listId}` and `contacts.removeFromList(email, listId)` in the SDK delete the membership, keep the contact and its other lists, and let a later `contacts.create` with that list subscribe it again. The contact page gains a "Remove from list" action next to "Unsubscribe", and every removal is recorded in the audit log. A list the contact unsubscribed from stays unsubscribed.

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - The REST API and the SDK gain new resources: `topics` (create, get, list, update, remove), `suppressions` (add, get, list, remove, `batch.add`, `batch.remove`), `webhooks` (create, get, list, update, remove, `rotateSigningSecret`, `deliveries.list`, `deliveries.get`, `deliveries.replay`, and `verify` to check a delivery's Standard Webhooks signature without dependencies), `usage.get` and `logs` (list, get). Existing resources gain `segments.create`, `segments.update`, `segments.remove`, `contacts.topics.list`, `contacts.topics.update`, `contacts.imports` (create from CSV text, get, list), `emails.update` to reschedule a scheduled email, `emails.metrics`, `broadcasts.duplicate`, `broadcasts.clickedLinks` and `templates.duplicate`. Full-access API keys now cover these endpoints, and existing full-access keys are upgraded by a migration.

## 0.5.0

### Minor Changes

- [#30](https://github.com/angelorc/nulist/pull/30) [`69a10df`](https://github.com/angelorc/nulist/commit/69a10dfee4a3884c283f8388350660031b926093) Thanks [@angelorc](https://github.com/angelorc)! - Segments can group conditions (all, any or none of), target email activity (sent, delivered, opened, clicked, bounced, complained or unsubscribed, optionally for one broadcast, a transactional template or tag, a link, at least N times within a window), include or exclude other segments and match topic subscriptions, and start from presets such as engaged, unengaged or never opened. Contact pages list the segments a contact belongs to, and broadcasts can exclude segments as well as lists. The REST API and the SDK gain read-only segments (`segments.list`, `segments.get`, `segments.listContacts`), and broadcast audiences accept `excludeSegmentIds`. Segment membership is now synced every few minutes, so segment pages show members, who entered or left this week and a history of changes, contact pages show since when a contact belongs to each segment, and webhooks can subscribe to the new `segment.entered` and `segment.exited` events. Webhooks are now delivered in batches per endpoint, and deleting a contact sends `segment.exited` for every segment it belonged to.

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.2

No changes in this release.

## 0.2.1

No changes in this release.

## 0.2.0

No changes in this release.
