import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import type { UsageReport } from '../types/usage'

export class Usage {
  constructor(private readonly transport: Transport) {}

  get(options: RequestOptions = {}): Promise<NulistResponse<UsageReport>> {
    return this.transport.get<UsageReport>(RequestPath.of('/usage'), options)
  }
}
