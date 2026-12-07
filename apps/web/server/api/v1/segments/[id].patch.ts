import { V1_PERMISSIONS, v1IdParamsSchema, v1SegmentUpdateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const { id } = await getValidatedRouterParams(event, v1IdParamsSchema.parse)
    const input = await readValidatedBody(event, v1SegmentUpdateSchema.parse)

    return services.segmentApi.update(id, input, actor)
  },
  { permission: V1_PERMISSIONS.updateSegment }
)
