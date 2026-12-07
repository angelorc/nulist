import { V1_PERMISSIONS, v1WebhookCreateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const input = await readValidatedBody(event, v1WebhookCreateSchema.parse)
    const webhook = await services.webhookApi.create(input, actor)
    setResponseStatus(event, 201)

    return webhook
  },
  { permission: V1_PERMISSIONS.createWebhook }
)
