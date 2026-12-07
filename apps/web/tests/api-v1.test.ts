import { WebhookSignature } from '@nulist/sdk'
import { eq } from 'drizzle-orm'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { messages } from '../server/db/schema'
import { InvalidStateError, NotFoundError, ValidationError } from '../server/lib/core/errors'
import { transactionalEmailSchema } from '../shared/schemas/transactional'
import { TestPlatform } from './support/platform'
import { WebhookReceiver } from './support/WebhookReceiver'

const platform = new TestPlatform()

afterAll(() => platform.dispose())

const HOUR_MS = 3_600_000

async function runOf(messageId: string): Promise<string | null> {
  const [row] = await platform.db
    .select({ runId: messages.runId })
    .from(messages)
    .where(eq(messages.id, messageId))

  return row?.runId ?? null
}

function scheduled(to: string, at: Date) {
  return transactionalEmailSchema.parse({
    to,
    subject: 'Reminder',
    html: '<p>See you soon</p>',
    scheduledAt: at.toISOString()
  })
}

describe('emails.update', () => {
  it('hands a rescheduled email to the new run only, which waits for the new time', async () => {
    const org = await platform.organization('Reschedule')
    const { transactional } = org.services

    const { email } = await transactional.send(
      scheduled('later@example.test', new Date(Date.now() + HOUR_MS)),
      null
    )

    const oldRun = await runOf(email.id)
    const later = new Date(Date.now() + 5 * HOUR_MS)

    const moved = await transactional.reschedule(email.id, later, org.actor)
    const newRun = await runOf(email.id)

    expect(moved).toMatchObject({ status: 'scheduled', scheduledAt: later.toISOString() })
    expect(newRun).not.toBe(oldRun)
    expect(platform.launched('cancel').map(({ args }) => args[0])).toContain(oldRun)

    const wokeEarly = await transactional.plan(email.id, later.getTime() - HOUR_MS)

    expect(wokeEarly).toEqual({ action: 'deliver', status: 'scheduled', delayMs: HOUR_MS })
    expect((await transactional.deliver(email.id, oldRun ?? undefined)).status).toBe('scheduled')
    expect(platform.mail.to('later@example.test')).toHaveLength(0)

    expect((await transactional.deliver(email.id, newRun ?? undefined)).status).toBe('sent')
    expect(platform.mail.to('later@example.test')).toHaveLength(1)
  })

  it('starts the new run once the email carries the new time, so it sleeps until then', async () => {
    const org = await platform.organization('Reschedule plan')
    const { transactional } = org.services

    const { email } = await transactional.send(
      scheduled('planned@example.test', new Date(Date.now() + HOUR_MS)),
      null
    )

    const later = new Date(Date.now() + 5 * HOUR_MS)
    const plans: Awaited<ReturnType<typeof transactional.plan>>[] = []
    const launch = vi.spyOn(platform.jobs, 'sendTransactional')

    launch.mockImplementationOnce(async () => {
      plans.push(await transactional.plan(email.id))

      return 'run_planned'
    })

    try {
      await transactional.reschedule(email.id, later, org.actor)
    } finally {
      launch.mockRestore()
    }

    expect(plans).toHaveLength(1)
    expect(plans[0]?.action).toBe('deliver')
    expect(plans[0]?.delayMs).toBeGreaterThan(4 * HOUR_MS)
    expect(await runOf(email.id)).toBe('run_planned')
  })

  it('lets the run stored on a never rescheduled email deliver it once, even when it wakes early', async () => {
    const org = await platform.organization('Waiting run')
    const { transactional } = org.services

    const { email } = await transactional.send(
      scheduled('waiting@example.test', new Date(Date.now() + HOUR_MS)),
      null
    )

    const run = await runOf(email.id)

    expect(run).not.toBeNull()
    expect((await transactional.deliver(email.id, run ?? undefined)).status).toBe('sent')
    expect((await transactional.deliver(email.id, run ?? undefined)).status).toBe('sent')
    expect(platform.mail.to('waiting@example.test')).toHaveLength(1)
  })

  it('refuses a reschedule overtaken by another one and cancels its run', async () => {
    const org = await platform.organization('Reschedule race')
    const { transactional } = org.services

    const { email } = await transactional.send(
      scheduled('race@example.test', new Date(Date.now() + HOUR_MS)),
      null
    )

    const firstRun = await runOf(email.id)
    const winnerAt = new Date(Date.now() + 3 * HOUR_MS)
    const launch = vi.spyOn(platform.jobs, 'sendTransactional')

    launch.mockImplementationOnce(async () => {
      await transactional.reschedule(email.id, winnerAt, org.actor)

      return 'run_overtaken'
    })

    try {
      await expect(
        transactional.reschedule(email.id, new Date(Date.now() + 2 * HOUR_MS), org.actor)
      ).rejects.toMatchObject({ code: 'concurrent_update' })
    } finally {
      launch.mockRestore()
    }

    expect(await transactional.get(email.id)).toMatchObject({
      scheduledAt: winnerAt.toISOString()
    })
    expect(await runOf(email.id)).not.toBe('run_overtaken')
    expect(platform.launched('cancel').map(({ args }) => args[0])).toEqual(
      expect.arrayContaining(['run_overtaken', firstRun])
    )
  })

  it('keeps the previous time and run when the new run cannot be started', async () => {
    const org = await platform.organization('Reschedule launch failure')
    const { transactional } = org.services
    const at = new Date(Date.now() + HOUR_MS)

    const { email } = await transactional.send(scheduled('kept@example.test', at), null)

    const run = await runOf(email.id)

    const launch = vi
      .spyOn(platform.jobs, 'sendTransactional')
      .mockRejectedValueOnce(new Error('workflow backend down'))

    try {
      await expect(
        transactional.reschedule(email.id, new Date(Date.now() + 2 * HOUR_MS), org.actor)
      ).rejects.toMatchObject({ status: 503 })
    } finally {
      launch.mockRestore()
    }

    expect(await transactional.get(email.id)).toMatchObject({
      status: 'scheduled',
      scheduledAt: at.toISOString()
    })
    expect(await runOf(email.id)).toBe(run)
  })

  it('refuses past times and emails that are no longer scheduled', async () => {
    const org = await platform.organization('Reschedule refused')
    const { transactional } = org.services

    const { email } = await transactional.send(
      scheduled('soon@example.test', new Date(Date.now() + HOUR_MS)),
      null
    )

    await expect(
      transactional.reschedule(email.id, new Date(Date.now() - HOUR_MS), org.actor)
    ).rejects.toBeInstanceOf(ValidationError)

    await transactional.cancel(email.id, org.actor)

    await expect(
      transactional.reschedule(email.id, new Date(Date.now() + 2 * HOUR_MS), org.actor)
    ).rejects.toBeInstanceOf(InvalidStateError)
  })
})

describe('contacts.topics', () => {
  it('stores explicit choices over topic defaults and rejects topics of another organization', async () => {
    const org = await platform.organization('Topic choices')
    const other = await platform.organization('Other topics')

    const news = await org.services.topicApi.create(
      { name: 'News', description: null, defaultSubscribed: true },
      org.actor
    )

    const offers = await org.services.topicApi.create(
      { name: 'Offers', description: null, defaultSubscribed: false },
      org.actor
    )

    const foreign = await other.services.topicApi.create(
      { name: 'Foreign', description: null, defaultSubscribed: true },
      other.actor
    )

    const reader = await org.contact({ email: 'reader@example.test' })

    expect((await org.services.contactApi.topics('reader@example.test')).data).toMatchObject([
      { id: news.id, subscribed: true },
      { id: offers.id, subscribed: false }
    ])

    const updated = await org.services.contactApi.updateTopics(
      'reader@example.test',
      {
        topics: [
          { id: news.id, subscribed: false },
          { id: offers.id, subscribed: true }
        ]
      },
      org.actor
    )

    expect(updated.data).toMatchObject([
      { id: news.id, subscribed: false },
      { id: offers.id, subscribed: true }
    ])
    expect(await org.services.topics.isSubscribed(reader.id, news.id)).toBe(false)
    expect(await org.services.topics.isSubscribed(reader.id, offers.id)).toBe(true)

    await org.services.contactApi.updateTopics(
      'reader@example.test',
      { topics: [{ id: news.id, subscribed: true }] },
      org.actor
    )
    await org.services.topicApi.update(news.id, { defaultSubscribed: false }, org.actor)

    expect(await org.services.topics.isSubscribed(reader.id, news.id)).toBe(true)
    await expect(
      org.services.contactApi.updateTopics(
        'reader@example.test',
        { topics: [{ id: foreign.id, subscribed: true }] },
        org.actor
      )
    ).rejects.toBeInstanceOf(NotFoundError)
  })
})

describe('suppressions', () => {
  it('adds and removes in batches, skipping addresses already in the wanted state', async () => {
    const org = await platform.organization('Suppression batch')
    const api = org.services.suppressionApi
    await api.add('bounced@example.test', org.actor)

    const added = await api.addMany(
      ['bounced@example.test', 'one@example.test', 'two@example.test', 'one@example.test'],
      org.actor
    )

    expect(added.added.toSorted()).toEqual(['one@example.test', 'two@example.test'])
    expect(added.skipped).toEqual(['bounced@example.test'])
    expect((await api.list({ page: 1, pageSize: 10 })).total).toBe(3)

    const removed = await api.removeMany(['two@example.test', 'never@example.test'], org.actor)

    expect(removed).toMatchObject({
      removed: ['two@example.test'],
      skipped: ['never@example.test']
    })
    await expect(api.get('two@example.test')).rejects.toBeInstanceOf(NotFoundError)
    await expect(api.get('one@example.test')).resolves.toMatchObject({ reason: 'manual' })
  })
})

describe('webhooks', () => {
  it('lists deliveries per endpoint, replays them and signs what the SDK verifies', async () => {
    const receiver = await WebhookReceiver.start()

    try {
      const org = await platform.organization('Webhook API')
      const other = await platform.organization('Webhook API other')
      const api = org.services.webhookApi

      const endpoint = await api.create(
        { url: receiver.url, description: null, events: ['email.sent'], enabled: true },
        org.actor
      )

      const second = await api.create(
        { url: receiver.url, description: null, events: [], enabled: true },
        org.actor
      )

      const delivery = await org.services.webhookService.sendTest(endpoint.id)
      await org.services.webhookService.attempt(delivery.id)

      const page = await api.deliveries(endpoint.id, { page: 1, pageSize: 10 })

      expect(page.data).toMatchObject([{ id: delivery.id, status: 'success', attempts: 1 }])
      expect((await api.deliveries(second.id, { page: 1, pageSize: 10 })).total).toBe(0)
      await expect(api.delivery(second.id, delivery.id)).rejects.toBeInstanceOf(NotFoundError)
      await expect(
        other.services.webhookApi.delivery(endpoint.id, delivery.id)
      ).rejects.toBeInstanceOf(NotFoundError)

      const [request] = receiver.received

      if (!request) throw new Error('The endpoint received nothing')

      const verified = await WebhookSignature.verify({
        payload: request.body,
        headers: { ...request.headers },
        secret: endpoint.secret
      })

      expect(verified).toMatchObject({ error: null, data: { type: 'email.sent' } })
      expect(
        await WebhookSignature.verify({
          payload: request.body.replace('test@', 'forged@'),
          headers: { ...request.headers },
          secret: endpoint.secret
        })
      ).toMatchObject({ data: null, error: { name: 'invalid_webhook_signature' } })

      const rotated = await api.rotateSecret(endpoint.id, org.actor)

      expect(
        await WebhookSignature.verify({
          payload: request.body,
          headers: { ...request.headers },
          secret: rotated.secret
        })
      ).toMatchObject({ data: null })

      expect(await api.replay(endpoint.id, delivery.id, org.actor)).toMatchObject({
        id: delivery.id,
        status: 'pending'
      })
    } finally {
      await receiver.stop()
    }
  })
})
