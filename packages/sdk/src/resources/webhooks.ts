import type { RequestOptions } from '../core/request-options'
import { RequestPath } from '../core/request-path'
import type { NulistResponse } from '../core/response'
import type { Transport } from '../core/transport'
import { WebhookSignature } from '../core/webhook-signature'
import type { DeletedResource, Page, PageParams } from '../types/common'
import type {
  CreateWebhookOptions,
  ListWebhookDeliveriesOptions,
  UpdateWebhookOptions,
  VerifyWebhookOptions,
  Webhook,
  WebhookDelivery,
  WebhookDeliveryDetail,
  WebhookVerification,
  WebhookWithSecret
} from '../types/webhooks'

export class WebhookDeliveries {
  constructor(private readonly transport: Transport) {}

  list(
    webhookId: string,
    params: ListWebhookDeliveriesOptions = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<WebhookDelivery>>> {
    return this.transport.get<Page<WebhookDelivery>>(
      RequestPath.of('/webhooks/{id}/deliveries', { id: webhookId }),
      { ...options, query: { page: params.page, pageSize: params.pageSize, status: params.status } }
    )
  }

  get(
    webhookId: string,
    deliveryId: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<WebhookDeliveryDetail>> {
    return this.transport.get<WebhookDeliveryDetail>(
      RequestPath.of('/webhooks/{id}/deliveries/{deliveryId}', { id: webhookId, deliveryId }),
      options
    )
  }

  replay(
    webhookId: string,
    deliveryId: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<WebhookDelivery>> {
    return this.transport.post<WebhookDelivery>(
      RequestPath.of('/webhooks/{id}/deliveries/{deliveryId}/replay', {
        id: webhookId,
        deliveryId
      }),
      undefined,
      options
    )
  }
}

export class Webhooks {
  readonly deliveries: WebhookDeliveries

  constructor(private readonly transport: Transport) {
    this.deliveries = new WebhookDeliveries(transport)
  }

  create(
    payload: CreateWebhookOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<WebhookWithSecret>> {
    return this.transport.post<WebhookWithSecret, CreateWebhookOptions>(
      RequestPath.of('/webhooks'),
      payload,
      options
    )
  }

  get(id: string, options: RequestOptions = {}): Promise<NulistResponse<Webhook>> {
    return this.transport.get<Webhook>(RequestPath.of('/webhooks/{id}', { id }), options)
  }

  list(
    params: PageParams = {},
    options: RequestOptions = {}
  ): Promise<NulistResponse<Page<Webhook>>> {
    return this.transport.get<Page<Webhook>>(RequestPath.of('/webhooks'), {
      ...options,
      query: { page: params.page, pageSize: params.pageSize }
    })
  }

  update(
    id: string,
    payload: UpdateWebhookOptions,
    options: RequestOptions = {}
  ): Promise<NulistResponse<Webhook>> {
    return this.transport.patch<Webhook, UpdateWebhookOptions>(
      RequestPath.of('/webhooks/{id}', { id }),
      payload,
      options
    )
  }

  remove(
    id: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<DeletedResource<'webhook'>>> {
    return this.transport.delete<DeletedResource<'webhook'>>(
      RequestPath.of('/webhooks/{id}', { id }),
      options
    )
  }

  rotateSigningSecret(
    id: string,
    options: RequestOptions = {}
  ): Promise<NulistResponse<WebhookWithSecret>> {
    return this.transport.post<WebhookWithSecret>(
      RequestPath.of('/webhooks/{id}/rotate-secret', { id }),
      undefined,
      options
    )
  }

  verify(options: VerifyWebhookOptions): Promise<WebhookVerification> {
    return WebhookSignature.verify(options)
  }
}
