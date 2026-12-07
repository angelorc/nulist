import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { Page } from '../types/common'
import type { ContactTopic, UpdateContactTopicsOptions } from '../types/topics'

export class ContactTopics {
  constructor(private readonly transport: Transport) {}

  list(email: string, options: RequestOptions = {}): Promise<NulistResponse<Page<ContactTopic>>> {
    return this.transport.get<Page<ContactTopic>>(
      RequestPath.of('/contacts/{email}/topics', { email }),
      options
    )
  }

  update(
    email: string,
    payload: UpdateContactTopicsOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<ContactTopic>>> {
    return this.transport.patch<Page<ContactTopic>, UpdateContactTopicsOptions>(
      RequestPath.of('/contacts/{email}/topics', { email }),
      payload,
      options
    )
  }
}
