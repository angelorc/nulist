import type { V1EmailMetrics, V1EmailMetricsQuery } from '../../../shared/schemas/v1'
import type { MetricPoint } from '../../../shared/types/domain'
import type { AnalyticsService } from '../analytics/AnalyticsService'

type MetricTotals = Omit<MetricPoint, 'date'>

export class EmailMetricsApi {
  constructor(private readonly analytics: AnalyticsService) {}

  static totals(series: readonly MetricPoint[]): MetricTotals {
    return series.reduce<MetricTotals>(
      (sum, point) => ({
        sent: sum.sent + point.sent,
        delivered: sum.delivered + point.delivered,
        opened: sum.opened + point.opened,
        clicked: sum.clicked + point.clicked,
        bounced: sum.bounced + point.bounced,
        complained: sum.complained + point.complained
      }),
      { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0 }
    )
  }

  async get(query: V1EmailMetricsQuery): Promise<V1EmailMetrics> {
    const overview = await this.analytics.overview(query)

    return {
      object: 'email_metrics',
      period: {
        start: overview.period.start,
        end: overview.period.end,
        days: overview.period.days
      },
      totals: EmailMetricsApi.totals(overview.series),
      series: overview.series,
      health: overview.health
    }
  }
}
