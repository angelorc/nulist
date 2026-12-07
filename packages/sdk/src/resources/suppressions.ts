import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { DeletedResource, Page } from '../types/common'
import type {
  ListSuppressionsOptions,
  Suppression,
  SuppressionBatchOptions,
  SuppressionBatchResult
} from '../types/suppressions'

export class SuppressionBatch {
  constructor(private readonly transport: Transport) {}

  add(
    payload: SuppressionBatchOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<SuppressionBatchResult>> {
    return this.transport.post<SuppressionBatchResult, SuppressionBatchOptions>(
      RequestPath.of('/suppressions/batch'),
      payload,
      options
    )
  }

  remove(
    payload: SuppressionBatchOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<SuppressionBatchResult>> {
    return this.transport.post<SuppressionBatchResult, SuppressionBatchOptions>(
      RequestPath.of('/suppressions/batch/remove'),
      payload,
      options
    )
  }
}

export class Suppressions {
  readonly batch: SuppressionBatch

  constructor(private readonly transport: Transport) {
    this.batch = new SuppressionBatch(transport)
  }

  add(email: string, options: RequestOptions = {}): Promise<NulistResponse<Suppression>> {
    return this.transport.post<Suppression, { email: string }>(
      RequestPath.of('/suppressions'),
      { email },
      options
    )
  }

  get(email: string, options: RequestOptions = {}): Promise<NulistResponse<Suppression>> {
    return this.transport.get<Suppression>(
      RequestPath.of('/suppressions/{email}', { email }),
      options
    )
  }

  list(
    params: ListSuppressionsOptions = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<Suppression>>> {
    return this.transport.get<Page<Suppression>>(RequestPath.of('/suppressions'), {
      ...options,
      query: { page: params.page, pageSize: params.pageSize, q: params.q, reason: params.reason }
    })
  }

  remove(
    email: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<DeletedResource<'suppression'>>> {
    return this.transport.delete<DeletedResource<'suppression'>>(
      RequestPath.of('/suppressions/{email}', { email }),
      options
    )
  }
}
