import type { PageParams } from './common'

export type SuppressionReason =
  | 'hard_bounce'
  | 'soft_bounce'
  | 'complaint'
  | 'unsubscribe'
  | 'manual'

export interface Suppression {
  id: string
  object: 'suppression'
  email: string
  reason: SuppressionReason
  source: string | null
  createdAt: string
}

export interface ListSuppressionsOptions extends PageParams {
  q?: string
  reason?: SuppressionReason
}

export interface SuppressionBatchOptions {
  emails: string[]
}

export interface SuppressionBatchResult {
  object: 'suppression_batch'
  added: string[]
  removed: string[]
  skipped: string[]
}
