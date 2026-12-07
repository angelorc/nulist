import type {
  V1DeletedResource,
  V1Page,
  V1PageQuery,
  V1Webhook,
  V1WebhookCreateInput,
  V1WebhookDelivery,
  V1WebhookDeliveryDetail,
  V1WebhookDeliveryListQuery,
  V1WebhookUpdateInput,
  V1WebhookWithSecret
} from '../../../shared/schemas/v1'
import { isWebhookEventType } from '../../../shared/schemas/webhooks'
import type { Actor } from '../core/actor'
import { NotFoundError } from '../core/errors'
import type { WebhookAdmin, WebhookDeliveryRow, WebhookEndpointRow } from '../events/WebhookAdmin'
import type { WebhookService } from '../webhooks/WebhookService'
import { V1Presenter } from './V1Presenter'

type EndpointFields = Omit<WebhookEndpointRow, 'secret'>

export class WebhookApi {
  constructor(
    private readonly admin: WebhookAdmin,
    private readonly webhooks: WebhookService
  ) {}

  static present(row: EndpointFields): V1Webhook {
    return {
      id: row.id,
      object: 'webhook',
      url: row.url,
      description: row.description,
      events: row.events.filter((event) => isWebhookEventType(event)),
      enabled: row.enabled,
      createdAt: V1Presenter.iso(row.createdAt),
      updatedAt: V1Presenter.iso(row.updatedAt)
    }
  }

  static withSecret(row: WebhookEndpointRow): V1WebhookWithSecret {
    return { ...WebhookApi.present(row), secret: row.secret }
  }

  static delivery(row: WebhookDeliveryRow): V1WebhookDelivery {
    return {
      id: row.id,
      object: 'webhook_delivery',
      webhookId: row.endpointId,
      eventType: row.eventType,
      status: row.status,
      attempts: row.attempts,
      responseStatus: row.responseStatus,
      durationMs: row.durationMs,
      lastAttemptAt: V1Presenter.isoOrNull(row.lastAttemptAt),
      createdAt: V1Presenter.iso(row.createdAt)
    }
  }

  static deliveryDetail(row: WebhookDeliveryRow): V1WebhookDeliveryDetail {
    return { ...WebhookApi.delivery(row), payload: row.payload, responseBody: row.responseBody }
  }

  async list(query: V1PageQuery): Promise<V1Page<V1Webhook>> {
    const endpoints = await this.admin.listEndpoints()

    return V1Presenter.page(V1Presenter.slice(endpoints, query), (row) => WebhookApi.present(row))
  }

  async get(id: string): Promise<V1Webhook> {
    return WebhookApi.present(await this.webhooks.getEndpoint(id))
  }

  async create(input: V1WebhookCreateInput, actor: Actor): Promise<V1WebhookWithSecret> {
    return WebhookApi.withSecret(await this.admin.createEndpoint(input, actor))
  }

  async update(id: string, input: V1WebhookUpdateInput, actor: Actor): Promise<V1Webhook> {
    return WebhookApi.present(await this.admin.updateEndpoint(id, input, actor))
  }

  async delete(id: string, actor: Actor): Promise<V1DeletedResource<'webhook'>> {
    await this.admin.deleteEndpoint(id, actor)

    return { id, object: 'webhook', deleted: true }
  }

  async rotateSecret(id: string, actor: Actor): Promise<V1WebhookWithSecret> {
    return WebhookApi.withSecret(await this.admin.rotateSecret(id, actor))
  }

  async deliveries(
    id: string,
    query: V1WebhookDeliveryListQuery
  ): Promise<V1Page<V1WebhookDelivery>> {
    await this.webhooks.getEndpoint(id)
    const page = await this.webhooks.listDeliveries({ ...query, endpointId: id })

    return V1Presenter.page(page, (row) => WebhookApi.delivery(row))
  }

  async delivery(id: string, deliveryId: string): Promise<V1WebhookDeliveryDetail> {
    return WebhookApi.deliveryDetail(await this.deliveryOf(id, deliveryId))
  }

  async replay(id: string, deliveryId: string, actor: Actor): Promise<V1WebhookDelivery> {
    await this.deliveryOf(id, deliveryId)

    return WebhookApi.delivery(await this.admin.redeliver(deliveryId, actor))
  }

  private async deliveryOf(id: string, deliveryId: string): Promise<WebhookDeliveryRow> {
    const delivery = await this.admin.getDelivery(deliveryId)

    if (delivery.endpointId !== id) throw new NotFoundError('Webhook delivery', deliveryId)

    return delivery
  }
}
