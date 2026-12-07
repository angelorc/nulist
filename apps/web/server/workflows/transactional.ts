import { sleep } from 'workflow'
import {
  deliverTransactionalStep,
  failTransactionalStep,
  planTransactionalStep
} from './steps/transactional'
import type { DeliveryPlan } from '../lib/transactional/TransactionalService'

async function untilDue(
  plan: DeliveryPlan,
  messageId: string,
  organizationId?: string
): Promise<DeliveryPlan> {
  if (plan.action !== 'deliver' || plan.delayMs <= 0) return plan
  await sleep(plan.delayMs)

  return untilDue(await planTransactionalStep(messageId, organizationId), messageId, organizationId)
}

/**
 * Delivers one transactional email: waits until `scheduledAt` when scheduled
 * (cancelling flips the status, which the delivery step re-checks), then
 * hands the stored content to the provider. When every retry fails the email
 * is marked failed.
 *
 * `organizationId` comes last so runs started before organizations existed
 * (`[messageId]`) replay unchanged; their steps resolve it from the message.
 */
export async function sendTransactionalWorkflow(messageId: string, organizationId?: string) {
  'use workflow'

  const plan = await untilDue(
    await planTransactionalStep(messageId, organizationId),
    messageId,
    organizationId
  )

  if (plan.action === 'skip') return { messageId, status: plan.status, skipped: true }

  try {
    return await deliverTransactionalStep(messageId, organizationId)
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause)

    return await failTransactionalStep(messageId, message, organizationId)
  }
}
