export type UsageKey =
  | 'maxContacts'
  | 'maxLists'
  | 'maxSegments'
  | 'maxTemplates'
  | 'dailySendLimit'
  | 'monthlySendLimit'
  | 'maxImportRows'
  | 'maxFileSizeMb'
  | 'maxStorageMb'
  | 'apiRequestsPerMinute'

export interface UsageItem {
  key: UsageKey
  label: string
  used: number
  limit: number
  unit: string | null
}

export interface UsageReport {
  object: 'usage'
  data: UsageItem[]
}
