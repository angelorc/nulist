import type {
  V1Import,
  V1ImportCreateInput,
  V1ImportDetail,
  V1Page,
  V1PageQuery
} from '../../../shared/schemas/v1'
import type { ImportDetail, ImportSummary } from '../../../shared/types/contacts'
import type { ImportService } from '../contacts/ImportService'
import type { Actor } from '../core/actor'
import { V1Presenter } from './V1Presenter'

export class ImportApi {
  constructor(private readonly imports: ImportService) {}

  static present(summary: ImportSummary): V1Import {
    return {
      id: summary.id,
      object: 'import',
      fileName: summary.fileName,
      status: summary.status,
      mode: summary.mode,
      listId: summary.listId,
      totalRows: summary.totalRows,
      processedRows: summary.processedRows,
      createdCount: summary.createdCount,
      updatedCount: summary.updatedCount,
      skippedCount: summary.skippedCount,
      errorCount: summary.errorCount,
      createdAt: V1Presenter.iso(summary.createdAt),
      completedAt: V1Presenter.isoOrNull(summary.completedAt)
    }
  }

  static detail(detail: ImportDetail): V1ImportDetail {
    return {
      ...ImportApi.present(detail),
      subscriptionStatus: detail.subscriptionStatus,
      errors: detail.errors.map((error) => ({
        row: error.row,
        email: error.email ?? null,
        message: error.message
      }))
    }
  }

  async list(query: V1PageQuery): Promise<V1Page<V1Import>> {
    const page = await this.imports.page(query)

    return V1Presenter.page(page, (summary) => ImportApi.present(summary))
  }

  async get(id: string): Promise<V1ImportDetail> {
    return ImportApi.detail(await this.imports.get(id))
  }

  async create(input: V1ImportCreateInput, actor: Actor): Promise<V1ImportDetail> {
    return ImportApi.detail(await this.imports.create(input, actor))
  }
}
