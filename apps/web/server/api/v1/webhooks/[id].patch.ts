import { V1_PERMISSIONS, v1IdParamsSchema, v1WebhookUpdateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1IdParamsSchema.parse)
    const input = await readValidatedBody(event, v1WebhookUpdateSchema.parse)

    return services.webhookApi.update(id, input, actor)
  },
  { permission: V1_PERMISSIONS.updateWebhook }
)
