import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { DeletedResource, Page } from '../types/common'
import type {
  CreateTopicOptions,
  ListTopicsOptions,
  Topic,
  UpdateTopicOptions
} from '../types/topics'

export class Topics {
  constructor(private readonly transport: Transport) {}

  create(
    payload: CreateTopicOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<Topic>> {
    return this.transport.post<Topic, CreateTopicOptions>(
      RequestPath.of('/topics'),
      payload,
      options
    )
  }

  get(id: string, options: RequestOptions = {}): Promise<NulistResponse<Topic>> {
    return this.transport.get<Topic>(RequestPath.of('/topics/{id}', { id }), options)
  }

  list(
    params: ListTopicsOptions = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<Topic>>> {
    return this.transport.get<Page<Topic>>(RequestPath.of('/topics'), {
      ...options,
      query: { page: params.page, pageSize: params.pageSize }
    })
  }

  update(
    id: string,
    payload: UpdateTopicOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<Topic>> {
    return this.transport.patch<Topic, UpdateTopicOptions>(
      RequestPath.of('/topics/{id}', { id }),
      payload,
      options
    )
  }

  remove(
    id: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<DeletedResource<'topic'>>> {
    return this.transport.delete<DeletedResource<'topic'>>(
      RequestPath.of('/topics/{id}', { id }),
      options
    )
  }
}
