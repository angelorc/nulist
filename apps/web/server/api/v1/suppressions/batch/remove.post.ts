import { V1_PERMISSIONS, v1SuppressionBatchSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { emails } = await readValidatedBody(event, v1SuppressionBatchSchema.parse)

    return services.suppressionApi.removeMany(emails, actor)
  },
  { permission: V1_PERMISSIONS.deleteSuppression }
)
