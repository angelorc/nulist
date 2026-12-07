import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { Page } from '../types/common'
import type { ListLogsOptions, Log, LogDetail } from '../types/logs'

export class Logs {
  constructor(private readonly transport: Transport) {}

  get(id: number, options: RequestOptions = {}): Promise<NulistResponse<LogDetail>> {
    return this.transport.get<LogDetail>(RequestPath.of('/logs/{id}', { id: String(id) }), options)
  }

  list(
    params: ListLogsOptions = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<Log>>> {
    return this.transport.get<Page<Log>>(RequestPath.of('/logs'), {
      ...options,
      query: {
        page: params.page,
        pageSize: params.pageSize,
        method: params.method,
        status: params.status,
        apiKeyId: params.apiKeyId
      }
    })
  }
}
