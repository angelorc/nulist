import type { V1Log, V1LogDetail, V1LogListQuery, V1Page } from '../../../shared/schemas/v1'
import type { ApiLogDetail, ApiLogItem } from '../../../shared/types/logs'
import type { LogService } from '../logs/LogService'
import { V1Presenter } from './V1Presenter'

export class LogApi {
  constructor(private readonly logs: LogService) {}

  static present(item: ApiLogItem): V1Log {
    return {
      id: item.id,
      object: 'log',
      method: item.method,
      path: item.path,
      statusCode: item.statusCode,
      durationMs: item.durationMs,
      apiKeyId: item.apiKey?.id ?? null,
      createdAt: item.createdAt
    }
  }

  static detail(detail: ApiLogDetail): V1LogDetail {
    return {
      ...LogApi.present(detail),
      userAgent: detail.userAgent,
      requestBody: detail.requestBody,
      responseBody: detail.responseBody
    }
  }

  async list(query: V1LogListQuery): Promise<V1Page<V1Log>> {
    const page = await this.logs.apiLogs({
      page: query.page,
      pageSize: query.pageSize,
      method: query.method ? [query.method] : undefined,
      status: query.status ? [query.status] : undefined,
      apiKeyId: query.apiKeyId ? [query.apiKeyId] : undefined
    })

    return V1Presenter.page(page, (item) => LogApi.present(item))
  }

  async get(id: number): Promise<V1LogDetail> {
    return LogApi.detail(await this.logs.apiLog(id))
  }
}
