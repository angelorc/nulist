import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { Page } from '../types/common'
import type {
  ContactImport,
  ContactImportDetail,
  CreateContactImportOptions,
  ListContactImportsOptions
} from '../types/imports'

export class ContactImports {
  constructor(private readonly transport: Transport) {}

  create(
    payload: CreateContactImportOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<ContactImportDetail>> {
    return this.transport.post<ContactImportDetail, CreateContactImportOptions>(
      RequestPath.of('/contacts/imports'),
      payload,
      options
    )
  }

  get(id: string, options: RequestOptions = {}): Promise<NulistResponse<ContactImportDetail>> {
    return this.transport.get<ContactImportDetail>(
      RequestPath.of('/contacts/imports/{id}', { id }),
      options
    )
  }

  list(
    params: ListContactImportsOptions = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<ContactImport>>> {
    return this.transport.get<Page<ContactImport>>(RequestPath.of('/contacts/imports'), {
      ...options,
      query: { page: params.page, pageSize: params.pageSize }
    })
  }
}
