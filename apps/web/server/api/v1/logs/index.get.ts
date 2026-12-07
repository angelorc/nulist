import { V1_PERMISSIONS, v1LogListQuerySchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services }) => {
    const query = await getValidatedQuery(event, v1LogListQuerySchema.parse)

    return services.logApi.list(query)
  },
  { permission: V1_PERMISSIONS.readLog }
)
