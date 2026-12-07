import { V1_PERMISSIONS, v1SuppressionParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { email } = await getValidatedRouterParams(event, v1SuppressionParamsSchema.parse)

    return services.suppressionApi.remove(email, actor)
  },
  { permission: V1_PERMISSIONS.deleteSuppression }
)
