import { V1_PERMISSIONS, v1EmailParamsSchema, v1EmailUpdateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1EmailParamsSchema.parse)
    const { scheduledAt } = await readValidatedBody(event, v1EmailUpdateSchema.parse)

    return services.transactional.reschedule(id, new Date(scheduledAt), actor)
  },
  { permission: V1_PERMISSIONS.sendEmail }
)
