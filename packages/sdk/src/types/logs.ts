import type { JsonValue } from '../core/json'
import type { PageParams } from './common'

export interface Log {
  id: number
  object: 'log'
  method: string
  path: string
  statusCode: number
  durationMs: number
  apiKeyId: string | null
  createdAt: string
}

export interface LogDetail extends Log {
  userAgent: string | null
  requestBody: JsonValue | null
  responseBody: JsonValue | null
}

export interface ListLogsOptions extends PageParams {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  status?: '2xx' | '3xx' | '4xx' | '5xx'
  apiKeyId?: string
}
