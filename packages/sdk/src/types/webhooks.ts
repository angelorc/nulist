import type { HeadersInput } from '../core/request-options'
import type { JsonObject } from '../core/json'
import type { ErrorResponse } from '../core/errors'
import type { PageParams } from './common'

export type WebhookEventType =
  | 'email.sent'
  | 'email.delivered'
  | 'email.delivery_delayed'
  | 'email.bounced'
  | 'email.complained'
  | 'email.opened'
  | 'email.clicked'
  | 'email.failed'
  | 'email.suppressed'
  | 'contact.created'
  | 'contact.updated'
  | 'contact.deleted'
  | 'contact.subscribed'
  | 'contact.unsubscribed'
  | 'broadcast.sent'
  | 'segment.entered'
  | 'segment.exited'

export interface Webhook {
  id: string
  object: 'webhook'
  url: string
  description: string | null
  events: WebhookEventType[]
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export interface WebhookWithSecret extends Webhook {
  secret: string
}

export interface CreateWebhookOptions {
  url: string
  description?: string | null
  events?: WebhookEventType[]
  enabled?: boolean
}

export type UpdateWebhookOptions = Partial<CreateWebhookOptions>

export type WebhookDeliveryStatus = 'pending' | 'success' | 'failed'

export interface WebhookDelivery {
  id: string
  object: 'webhook_delivery'
  webhookId: string
  eventType: string
  status: WebhookDeliveryStatus
  attempts: number
  responseStatus: number | null
  durationMs: number | null
  lastAttemptAt: string | null
  createdAt: string
}

export interface WebhookDeliveryDetail extends WebhookDelivery {
  payload: JsonObject
  responseBody: string | null
}

export interface ListWebhookDeliveriesOptions extends PageParams {
  status?: WebhookDeliveryStatus
}

export interface WebhookEvent {
  type: WebhookEventType | (string & {})
  timestamp: string
  data: JsonObject
}

export interface VerifyWebhookOptions {
  payload: string
  headers: HeadersInput
  secret: string
  toleranceSeconds?: number
  now?: Date
}

export type WebhookVerification =
  | { data: WebhookEvent; error: null }
  | { data: null; error: ErrorResponse }
