import type {
  V1DeletedResource,
  V1Page,
  V1PageQuery,
  V1Segment,
  V1SegmentContact,
  V1SegmentContactsQuery,
  V1SegmentCreateInput,
  V1SegmentUpdateInput
} from '../../../shared/schemas/v1'
import type { Actor } from '../core/actor'
import type { SegmentContact, SegmentService, SegmentWithCount } from '../segments/SegmentService'
import { V1Presenter } from './V1Presenter'

export class SegmentApi {
  constructor(private readonly segments: SegmentService) {}

  static present(segment: SegmentWithCount): V1Segment {
    return {
      id: segment.id,
      object: 'segment',
      name: segment.name,
      description: segment.description,
      rules: segment.rules,
      summary: segment.summary,
      contactCount: segment.contactCount,
      createdAt: V1Presenter.iso(segment.createdAt),
      updatedAt: V1Presenter.iso(segment.updatedAt)
    }
  }

  static contact(contact: SegmentContact): V1SegmentContact {
    return {
      id: contact.id,
      object: 'contact',
      email: contact.email,
      firstName: contact.firstName,
      lastName: contact.lastName,
      status: contact.status,
      createdAt: V1Presenter.iso(contact.createdAt)
    }
  }

  async list(query: V1PageQuery): Promise<V1Page<V1Segment>> {
    const segments = await this.segments.list()

    return V1Presenter.page(V1Presenter.slice(segments, query), (segment) =>
      SegmentApi.present(segment)
    )
  }

  async get(id: string): Promise<V1Segment> {
    return SegmentApi.present(await this.segments.get(id))
  }

  async contacts(id: string, query: V1SegmentContactsQuery): Promise<V1Page<V1SegmentContact>> {
    const page = await this.segments.contacts(id, query)

    return V1Presenter.page(page, (contact) => SegmentApi.contact(contact))
  }

  async create(input: V1SegmentCreateInput, actor: Actor): Promise<V1Segment> {
    const row = await this.segments.create(input, actor)

    return this.get(row.id)
  }

  async update(id: string, input: V1SegmentUpdateInput, actor: Actor): Promise<V1Segment> {
    if (Object.keys(input).length) await this.segments.update(id, input, actor)

    return this.get(id)
  }

  async delete(id: string, actor: Actor): Promise<V1DeletedResource<'segment'>> {
    await this.segments.delete(id, actor)

    return { id, object: 'segment', deleted: true }
  }
}
