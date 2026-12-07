import { z } from 'zod'

export default defineApiHandler(
  async (event, { services, actor }) => {
    const { id, listId } = await getValidatedRouterParams(
      event,
      z.object({ id: z.uuid(), listId: z.uuid() }).parse
    )

    const removed = await services.contacts.removeFromList(id, listId, actor)

    return { removed }
  },
  { permission: { contact: ['update'] } }
)
