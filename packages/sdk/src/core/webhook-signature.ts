import type { VerifyWebhookOptions, WebhookEvent, WebhookVerification } from '../types/webhooks'
import { ErrorResponses } from './errors'
import { isJsonObject, isJsonString, parseJson } from './json'
import type { HeadersInput } from './request-options'

const DEFAULT_TOLERANCE_SECONDS = 300
const SECRET_PREFIX = 'whsec_'
const SIGNATURE_VERSION = 'v1'

function isHeaderPairs(input: HeadersInput): input is Iterable<readonly [string, string]> {
  return Symbol.iterator in input
}

export class WebhookSignature {
  private constructor(private readonly key: Uint8Array<ArrayBuffer>) {}

  static fromSecret(secret: string): WebhookSignature {
    const encoded = secret.startsWith(SECRET_PREFIX) ? secret.slice(SECRET_PREFIX.length) : secret

    return new WebhookSignature(Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)))
  }

  static async verify(options: VerifyWebhookOptions): Promise<WebhookVerification> {
    const headers = WebhookSignature.headers(options.headers)
    const id = headers.get('webhook-id')
    const timestamp = headers.get('webhook-timestamp')
    const signatures = headers.get('webhook-signature')

    if (!id || !timestamp || !signatures)
      return WebhookSignature.reject(
        'Missing webhook-id, webhook-timestamp or webhook-signature header'
      )

    const seconds = Number(timestamp)
    const now = Math.floor((options.now ?? new Date()).getTime() / 1000)
    const tolerance = options.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS

    if (!Number.isInteger(seconds) || Math.abs(now - seconds) > tolerance)
      return WebhookSignature.reject('The webhook timestamp is outside the tolerance window')

    let signer: WebhookSignature

    try {
      signer = WebhookSignature.fromSecret(options.secret)
    } catch {
      return WebhookSignature.reject('The webhook secret is not valid base64')
    }

    const expected = await signer.sign(id, seconds, options.payload)

    const matches = signatures
      .split(' ')
      .map((entry) => entry.split(','))
      .some(
        ([version, signature]) =>
          version === SIGNATURE_VERSION &&
          signature !== undefined &&
          WebhookSignature.equal(signature, expected)
      )

    if (!matches) return WebhookSignature.reject('No webhook signature matches the payload')

    const event = WebhookSignature.event(options.payload)

    if (!event) return WebhookSignature.reject('The webhook payload is not a nulist event')

    return { data: event, error: null }
  }

  async sign(id: string, timestamp: number, payload: string): Promise<string> {
    const key = await crypto.subtle.importKey(
      'raw',
      this.key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )

    const digest = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(`${id}.${timestamp}.${payload}`)
    )

    return btoa(String.fromCharCode(...new Uint8Array(digest)))
  }

  private static headers(input: HeadersInput): Map<string, string> {
    const entries = isHeaderPairs(input) ? [...input] : Object.entries(input)

    return new Map(entries.map(([name, value]) => [name.toLowerCase(), value]))
  }

  private static equal(a: string, b: string): boolean {
    if (a.length !== b.length) return false
    let difference = 0

    for (let index = 0; index < a.length; index += 1)
      difference |= a.charCodeAt(index) ^ b.charCodeAt(index)

    return difference === 0
  }

  private static event(payload: string): WebhookEvent | null {
    const parsed = parseJson(payload)

    if (!isJsonObject(parsed)) return null
    const { type, timestamp, data } = parsed

    if (!isJsonString(type) || !isJsonString(timestamp) || !isJsonObject(data)) return null

    return { type, timestamp, data }
  }

  private static reject(message: string): WebhookVerification {
    return { data: null, error: ErrorResponses.client('invalid_webhook_signature', message) }
  }
}
