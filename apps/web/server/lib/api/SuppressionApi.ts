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
import { ConflictError, NotFoundError } from '../core/errors'
import { mapLimit } from '../core/mapLimit'
import type { SuppressionAdmin } from '../events/SuppressionAdmin'
import { V1Presenter } from './V1Presenter'

interface SuppressionRecord {
  id: string
  email: string
  reason: SuppressionReason
  source: string | null
  createdAt: Date
}

const BATCH_CONCURRENCY = 5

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
    const unique = [...new Set(emails)]

    const added = await mapLimit(unique, BATCH_CONCURRENCY, async (email) => {
      try {
        await this.admin.add(email, actor)

        return email
      } catch (error) {
        if (error instanceof ConflictError) return null
        throw error
      }
    })

    return SuppressionApi.batch(unique, added, 'added')
  }

  async removeMany(emails: readonly string[], actor: Actor): Promise<V1SuppressionBatchResult> {
    const unique = [...new Set(emails)]

    const removed = await mapLimit(unique, BATCH_CONCURRENCY, async (email) => {
      try {
        await this.admin.remove(email, actor)

        return email
      } catch (error) {
        if (error instanceof NotFoundError) return null
        throw error
      }
    })

    return SuppressionApi.batch(unique, removed, 'removed')
  }

  private static batch(
    emails: readonly string[],
    done: readonly (string | null)[],
    outcome: 'added' | 'removed'
  ): V1SuppressionBatchResult {
    const changed = done.filter((email): email is string => email !== null)
    const changedSet = new Set(changed)

    return {
      object: 'suppression_batch',
      added: outcome === 'added' ? changed : [],
      removed: outcome === 'removed' ? changed : [],
      skipped: emails.filter((email) => !changedSet.has(email))
    }
  }
}
