import { V1_PERMISSIONS, v1SegmentCreateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const input = await readValidatedBody(event, v1SegmentCreateSchema.parse)
    const segment = await services.segmentApi.create(input, actor)
    setResponseStatus(event, 201)

    return segment
  },
  { permission: V1_PERMISSIONS.createSegment }
)
