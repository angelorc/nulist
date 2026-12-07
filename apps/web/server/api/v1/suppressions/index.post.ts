import { V1_PERMISSIONS, v1SuppressionCreateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { email } = await readValidatedBody(event, v1SuppressionCreateSchema.parse)
    const suppression = await services.suppressionApi.add(email, actor)
    setResponseStatus(event, 201)

    return suppression
  },
  { permission: V1_PERMISSIONS.createSuppression }
)
