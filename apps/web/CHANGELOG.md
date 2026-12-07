# @nulist/web

## 0.6.0

### Minor Changes

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - Contacts can leave a list without being unsubscribed from it: `DELETE /api/v1/contacts/{email}/lists/{listId}` and `contacts.removeFromList(email, listId)` in the SDK delete the membership, keep the contact and its other lists, and let a later `contacts.create` with that list subscribe it again. The contact page gains a "Remove from list" action next to "Unsubscribe", and every removal is recorded in the audit log. A list the contact unsubscribed from stays unsubscribed.

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - The REST API and the SDK gain new resources: `topics` (create, get, list, update, remove), `suppressions` (add, get, list, remove, `batch.add`, `batch.remove`), `webhooks` (create, get, list, update, remove, `rotateSigningSecret`, `deliveries.list`, `deliveries.get`, `deliveries.replay`, and `verify` to check a delivery's Standard Webhooks signature without dependencies), `usage.get` and `logs` (list, get). Existing resources gain `segments.create`, `segments.update`, `segments.remove`, `contacts.topics.list`, `contacts.topics.update`, `contacts.imports` (create from CSV text, get, list), `emails.update` to reschedule a scheduled email, `emails.metrics`, `broadcasts.duplicate`, `broadcasts.clickedLinks` and `templates.duplicate`. Full-access API keys now cover these endpoints, and existing full-access keys are upgraded by a migration.

### Patch Changes

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - Bulk contact actions now run in batches: a bulk unsubscribe updates subscriptions, statuses, suppressions and unsubscribe events in one transaction with a single audit entry, and the webhooks of bulk deletes, list additions, list removals and unsubscribes are enqueued in one statement per action.

- [#38](https://github.com/angelorc/nulist/pull/38) [`7e7c5d9`](https://github.com/angelorc/nulist/commit/7e7c5d92dc5c1f70513e92873da226ea8c1095c5) Thanks [@angelorc](https://github.com/angelorc)! - Update dependencies, including Templatical 0.63, Nuxt 4.7, Nuxt UI 4.13, Better Auth 1.7.28 and Workflow 5.8

## 0.5.0

### Minor Changes

- [#30](https://github.com/angelorc/nulist/pull/30) [`69a10df`](https://github.com/angelorc/nulist/commit/69a10dfee4a3884c283f8388350660031b926093) Thanks [@angelorc](https://github.com/angelorc)! - Segments can group conditions (all, any or none of), target email activity (sent, delivered, opened, clicked, bounced, complained or unsubscribed, optionally for one broadcast, a transactional template or tag, a link, at least N times within a window), include or exclude other segments and match topic subscriptions, and start from presets such as engaged, unengaged or never opened. Contact pages list the segments a contact belongs to, and broadcasts can exclude segments as well as lists. The REST API and the SDK gain read-only segments (`segments.list`, `segments.get`, `segments.listContacts`), and broadcast audiences accept `excludeSegmentIds`. Segment membership is now synced every few minutes, so segment pages show members, who entered or left this week and a history of changes, contact pages show since when a contact belongs to each segment, and webhooks can subscribe to the new `segment.entered` and `segment.exited` events. Webhooks are now delivered in batches per endpoint, and deleting a contact sends `segment.exited` for every segment it belonged to.

## 0.4.0

### Minor Changes

- [#27](https://github.com/angelorc/nulist/pull/27) [`5d26fd0`](https://github.com/angelorc/nulist/commit/5d26fd0a61e85be406abe3e06fd3398c76fab955) Thanks [@angelorc](https://github.com/angelorc)! - Logs and the audit log filter through a facet sidebar with live counts per value, and every time-based view (logs, audit log, dashboard) has a date range picker with presets and custom ranges. Numbers across contacts, lists, segments, broadcasts, transactional, API keys, suppressions and webhooks link to the matching logs. Code and JSON blocks gain syntax highlighting, line wrapping, an expanded view and tidier scrolling.

- [#27](https://github.com/angelorc/nulist/pull/27) [`5d26fd0`](https://github.com/angelorc/nulist/commit/5d26fd0a61e85be406abe3e06fd3398c76fab955) Thanks [@angelorc](https://github.com/angelorc)! - Logs, SES events and the audit log are easier to read. Each log view opens with clickable outcome counts and a volume chart, SES events show the recipient, the email and what happened instead of raw SNS IDs, and the audit log reads as a feed grouped by day with actor and time range filters. The dashboard gains pipeline health, delivery issues and recent activity widgets.

## 0.3.0

### Minor Changes

- [#25](https://github.com/angelorc/nulist/pull/25) [`51f7078`](https://github.com/angelorc/nulist/commit/51f7078dea59c1e3ec244da9736586749fdedb6b) Thanks [@angelorc](https://github.com/angelorc)! - Filter the SES events log by event type (Delivery, Open, Click, Bounce, Complaint and the other SES event types).

### Patch Changes

- [#23](https://github.com/angelorc/nulist/pull/23) [`065bfb3`](https://github.com/angelorc/nulist/commit/065bfb3a8b7579b0d5a126c4d6a3a070ef851f1b) Thanks [@angelorc](https://github.com/angelorc)! - Name new broadcasts after their subject when no name is given, falling back to "Untitled broadcast" only when the subject is empty too.

- [#24](https://github.com/angelorc/nulist/pull/24) [`e7f5e15`](https://github.com/angelorc/nulist/commit/e7f5e150bdfa9b258b3611a02ecba5034ce14416) Thanks [@angelorc](https://github.com/angelorc)! - Saving a visual template with an image marked as decorative no longer reports "Attribute role is illegal": the image keeps its empty alt text, without the `role` attribute MJML does not accept on images.

## 0.2.2

### Patch Changes

- [#18](https://github.com/angelorc/nulist/pull/18) [`6281288`](https://github.com/angelorc/nulist/commit/62812883107593f069061f76f23c03e2ac594565) Thanks [@angelorc](https://github.com/angelorc)! - Add contact closes the list menu after each pick, so the "Skip the confirmation email" switch is visible before submitting, and the lists help text says when a confirmation email is sent.

- [#17](https://github.com/angelorc/nulist/pull/17) [`279e033`](https://github.com/angelorc/nulist/commit/279e033c1ad59f99ea7ee20ab53cea9d15c029db) Thanks [@angelorc](https://github.com/angelorc)! - Recent imports on the contact import page line up with the wizard steps.

- [#22](https://github.com/angelorc/nulist/pull/22) [`54f0d60`](https://github.com/angelorc/nulist/commit/54f0d60058e853924a1c5d8110a9ef1321207a16) Thanks [@angelorc](https://github.com/angelorc)! - Record Amazon SES open and click events again: SES reports `isBotEvent` as `Likely` / `Unlikely` and sends `linkTags: null`, which the event schema rejected, so open and click rates stayed empty.

- [#21](https://github.com/angelorc/nulist/pull/21) [`04d6fb7`](https://github.com/angelorc/nulist/commit/04d6fb7fec107fdd9918f2c70fc04612b36d225b) Thanks [@angelorc](https://github.com/angelorc)! - The text and heading formatting toolbar in the visual editor stays inside the visible canvas: above the block when there is room, below it otherwise, pinned to the top of the canvas as a last resort, so smaller screens no longer need browser zoom to reach it.

## 0.2.1

### Patch Changes

- [#14](https://github.com/angelorc/nulist/pull/14) [`08eab93`](https://github.com/angelorc/nulist/commit/08eab9383549707c7b4ce767ac1be2a06ed74a29) Thanks [@angelorc](https://github.com/angelorc)! - Sign-in page shows the nulist logo, with a refreshed layout and a full-color Google button. The favicon.ico is regenerated from the brand mark.

## 0.2.0

### Minor Changes

- [#13](https://github.com/angelorc/nulist/pull/13) [`c3ad3e5`](https://github.com/angelorc/nulist/commit/c3ad3e5484a853bee442299ab317fdc5b041d10a) Thanks [@angelorc](https://github.com/angelorc)! - Sign in with Google (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`); email and password only in development. New accounts need an invitation, and instance admins can restrict sign-in to email domains in Settings → Access.

- [#8](https://github.com/angelorc/nulist/pull/8) [`291b054`](https://github.com/angelorc/nulist/commit/291b0541cf871f4272382c20b10440ad9c0f47a8) Thanks [@angelorc](https://github.com/angelorc)! - Templatical visual editor with ready-made starters, saved colors and the Geist font; roomier sidebar groups.
