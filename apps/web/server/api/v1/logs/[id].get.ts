import { V1_PERMISSIONS, v1LogParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const { id } = await getValidatedRouterParams(event, v1LogParamsSchema.parse)

    return services.logApi.get(id)
  },
  { permission: V1_PERMISSIONS.readLog }
)
