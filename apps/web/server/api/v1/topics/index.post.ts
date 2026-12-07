import { V1_PERMISSIONS, v1TopicCreateSchema } from '#shared/schemas/v1'

export default defineApiKeyHandler(
  async (event, { services, actor }) => {
    const input = await readValidatedBody(event, v1TopicCreateSchema.parse)
    const topic = await services.topicApi.create(input, actor)
    setResponseStatus(event, 201)

    return topic
  },
  { permission: V1_PERMISSIONS.createTopic }
)
