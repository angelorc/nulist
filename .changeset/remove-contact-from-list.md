---
'@nulist/web': minor
'@nulist/sdk': minor
---

Contacts can leave a list without being unsubscribed from it: `DELETE /api/v1/contacts/{email}/lists/{listId}` and `contacts.removeFromList(email, listId)` in the SDK delete the membership, keep the contact and its other lists, and let a later `contacts.create` with that list subscribe it again. The contact page gains a "Remove from list" action next to "Unsubscribe", and every removal is recorded in the audit log. A list the contact unsubscribed from stays unsubscribed.
