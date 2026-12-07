import { V1_PERMISSIONS, v1ContactListParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { email, listId } = await getValidatedRouterParams(
      event,
      v1ContactListParamsSchema.parse,
      { decode: true }
    )

    return services.contactApi.removeFromList(email, listId, actor)
  },
  { permission: V1_PERMISSIONS.updateContact }
)
