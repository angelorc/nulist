import { V1_PERMISSIONS, v1WebhookDeliveryParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id, deliveryId } = await getValidatedRouterParams(
      event,
      v1WebhookDeliveryParamsSchema.parse
    )

    const delivery = await services.webhookApi.replay(id, deliveryId, actor)
    setResponseStatus(event, 202)

    return delivery
  },
  { permission: V1_PERMISSIONS.updateWebhook }
)
