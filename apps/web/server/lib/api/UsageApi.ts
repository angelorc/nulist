import type { V1Usage } from '../../../shared/schemas/v1'
import type { LimitService } from '../limits/LimitService'

export class UsageApi {
  constructor(private readonly limits: LimitService) {}

  async get(): Promise<V1Usage> {
    const usage = await this.limits.usage()

    return {
      object: 'usage',
      data: usage.map((item) => ({
        key: item.key,
        label: item.label,
        used: item.used,
        limit: item.limit,
        unit: item.unit ?? null
      }))
    }
  }
}
