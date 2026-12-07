import type {
  V1DeletedResource,
  V1Page,
  V1Suppression,
  V1SuppressionBatchResult,
  V1SuppressionListQuery
} from '../../../shared/schemas/v1'
import type { SuppressionReason } from '../../../shared/types/domain'
import type { SuppressionService } from '../contacts/SuppressionService'
import type { Actor } from '../core/actor'
import { NotFoundError } from '../core/errors'
import type { SuppressionAdmin } from '../events/SuppressionAdmin'
import { V1Presenter } from './V1Presenter'

interface SuppressionRecord {
  id: string
  email: string
  reason: SuppressionReason
  source: string | null
  createdAt: Date
}

export class SuppressionApi {
  constructor(
    private readonly admin: SuppressionAdmin,
    private readonly suppressions: SuppressionService
  ) {}

  static present(row: SuppressionRecord): V1Suppression {
    return {
      id: row.id,
      object: 'suppression',
      email: row.email,
      reason: row.reason,
      source: row.source,
      createdAt: V1Presenter.iso(row.createdAt)
    }
  }

  async list(query: V1SuppressionListQuery): Promise<V1Page<V1Suppression>> {
    const { counts: _counts, ...page } = await this.admin.list(query)

    return V1Presenter.page(page, (row) => SuppressionApi.present(row))
  }

  async get(email: string): Promise<V1Suppression> {
    const row = await this.suppressions.find(email)

    if (!row) throw new NotFoundError('Suppression for', email)

    return SuppressionApi.present(row)
  }

  async add(email: string, actor: Actor): Promise<V1Suppression> {
    return SuppressionApi.present(await this.admin.add(email, actor))
  }

  async remove(email: string, actor: Actor): Promise<V1DeletedResource<'suppression'>> {
    const { id } = await this.get(email)
    await this.admin.remove(email, actor)

    return { id, object: 'suppression', deleted: true }
  }

  async addMany(emails: readonly string[], actor: Actor): Promise<V1SuppressionBatchResult> {
    const { changed, skipped } = await this.admin.addMany(emails, actor)

    return { object: 'suppression_batch', added: changed, removed: [], skipped }
  }

  async removeMany(emails: readonly string[], actor: Actor): Promise<V1SuppressionBatchResult> {
    const { changed, skipped } = await this.admin.removeMany(emails, actor)

    return { object: 'suppression_batch', added: [], removed: changed, skipped }
  }
}
