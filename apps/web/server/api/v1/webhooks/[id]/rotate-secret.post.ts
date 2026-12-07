import { V1_PERMISSIONS, v1IdParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1IdParamsSchema.parse)

    return services.webhookApi.rotateSecret(id, actor)
  },
  { permission: V1_PERMISSIONS.updateWebhook }
)
