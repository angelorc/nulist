import { V1_PERMISSIONS, v1ContactParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const { email } = await getValidatedRouterParams(event, v1ContactParamsSchema.parse, {
      decode: true
    })

    return services.contactApi.topics(email)
  },
  { permission: V1_PERMISSIONS.readContactTopics }
)
