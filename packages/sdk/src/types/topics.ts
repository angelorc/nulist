import type { PageParams } from './common'

export interface Topic {
  id: string
  object: 'topic'
  name: string
  description: string | null
  defaultSubscribed: boolean
  createdAt: string
}

export interface CreateTopicOptions {
  name: string
  description?: string | null
  defaultSubscribed?: boolean
}

export interface UpdateTopicOptions {
  name?: string
  description?: string | null
  defaultSubscribed?: boolean
}

export type ListTopicsOptions = PageParams

export interface ContactTopic {
  id: string
  object: 'contact_topic'
  name: string
  description: string | null
  subscribed: boolean
}

export interface ContactTopicChoice {
  id: string
  subscribed: boolean
}

export interface UpdateContactTopicsOptions {
  topics: ContactTopicChoice[]
}
