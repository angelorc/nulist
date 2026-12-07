import { V1_PERMISSIONS, v1TemplateParamsSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1TemplateParamsSchema.parse)
    const template = await services.templateApi.duplicate(id, actor)
    setResponseStatus(event, 201)

    return template
  },
  { permission: V1_PERMISSIONS.duplicateTemplate }
)
