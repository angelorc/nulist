import {
  V1_PERMISSIONS,
  v1ContactParamsSchema,
  v1ContactTopicsUpdateSchema
} from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { email } = await getValidatedRouterParams(event, v1ContactParamsSchema.parse, {
      decode: true
    })

    const input = await readValidatedBody(event, v1ContactTopicsUpdateSchema.parse)

    return services.contactApi.updateTopics(email, input, actor)
  },
  { permission: V1_PERMISSIONS.updateContactTopics }
)
