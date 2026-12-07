import { V1_PERMISSIONS, v1EmailMetricsQuerySchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const query = await getValidatedQuery(event, v1EmailMetricsQuerySchema.parse)

    return services.emailMetricsApi.get(query)
  },
  { permission: V1_PERMISSIONS.readEmailMetrics }
)
