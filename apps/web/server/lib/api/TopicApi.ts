import type {
  V1DeletedResource,
  V1Page,
  V1PageQuery,
  V1Topic,
  V1TopicCreateInput,
  V1TopicUpdateInput
} from '../../../shared/schemas/v1'
import type { Actor } from '../core/actor'
import type { TopicRow, TopicService } from '../lists/TopicService'
import { V1Presenter } from './V1Presenter'

export class TopicApi {
  constructor(private readonly topics: TopicService) {}

  static present(topic: TopicRow): V1Topic {
    return {
      id: topic.id,
      object: 'topic',
      name: topic.name,
      description: topic.description,
      defaultSubscribed: topic.defaultSubscribed,
      createdAt: V1Presenter.iso(topic.createdAt)
    }
  }

  async list(query: V1PageQuery): Promise<V1Page<V1Topic>> {
    const topics = await this.topics.list()

    return V1Presenter.page(V1Presenter.slice(topics, query), (topic) => TopicApi.present(topic))
  }

  async get(id: string): Promise<V1Topic> {
    return TopicApi.present(await this.topics.findOrFail(id))
  }

  async create(input: V1TopicCreateInput, actor: Actor): Promise<V1Topic> {
    return TopicApi.present(await this.topics.create(input, actor))
  }

  async update(id: string, input: V1TopicUpdateInput, actor: Actor): Promise<V1Topic> {
    return TopicApi.present(await this.topics.update(id, input, actor))
  }

  async delete(id: string, actor: Actor): Promise<V1DeletedResource<'topic'>> {
    await this.topics.delete(id, actor)

    return { id, object: 'topic', deleted: true }
  }
}
