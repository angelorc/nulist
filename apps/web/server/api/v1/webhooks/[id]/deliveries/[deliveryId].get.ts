import { V1_PERMISSIONS, v1WebhookDeliveryParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const { id, deliveryId } = await getValidatedRouterParams(
      event,
      v1WebhookDeliveryParamsSchema.parse
    )

    return services.webhookApi.delivery(id, deliveryId)
  },
  { permission: V1_PERMISSIONS.readWebhook }
)
