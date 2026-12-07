import { V1_PERMISSIONS, v1IdParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1IdParamsSchema.parse)
    const broadcast = await services.broadcastApi.duplicate(id, actor)
    setResponseStatus(event, 201)

    return broadcast
  },
  { permission: V1_PERMISSIONS.duplicateBroadcast }
)
