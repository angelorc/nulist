import { V1_PERMISSIONS, v1SuppressionListQuerySchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const query = await getValidatedQuery(event, v1SuppressionListQuerySchema.parse)

    return services.suppressionApi.list(query)
  },
  { permission: V1_PERMISSIONS.readSuppression }
)
