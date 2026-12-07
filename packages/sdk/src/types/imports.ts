import type { PageParams } from './common'

export type ContactImportStatus = 'pending' | 'processing' | 'completed' | 'failed'

export type ContactImportMode = 'skip' | 'merge' | 'overwrite'

export type ContactImportSubscription = 'confirmed' | 'send_opt_in'

export type ContactImportTarget =
  | 'email'
  | 'first_name'
  | 'last_name'
  | 'ignore'
  | `attribute:${string}`

export interface ContactImport {
  id: string
  object: 'import'
  fileName: string
  status: ContactImportStatus
  mode: ContactImportMode
  listId: string | null
  totalRows: number
  processedRows: number
  createdCount: number
  updatedCount: number
  skippedCount: number
  errorCount: number
  createdAt: string
  completedAt: string | null
}

export interface ContactImportError {
  row: number
  email: string | null
  message: string
}

export interface ContactImportDetail extends ContactImport {
  subscriptionStatus: ContactImportSubscription
  errors: ContactImportError[]
}

export interface CreateContactImportOptions {
  csv: string
  mapping: Record<string, ContactImportTarget>
  fileName?: string
  mode?: ContactImportMode
  listId?: string | null
  subscriptionStatus?: ContactImportSubscription
}

export type ListContactImportsOptions = PageParams
