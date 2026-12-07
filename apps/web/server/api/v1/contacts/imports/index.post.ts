import { V1_PERMISSIONS, v1ImportCreateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const input = await readValidatedBody(event, v1ImportCreateSchema.parse)
    const created = await services.importApi.create(input, actor)
    setResponseStatus(event, 202)

    return created
  },
  { permission: V1_PERMISSIONS.importContacts }
)
