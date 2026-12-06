import type { HttpContext } from '@adonisjs/core/http'
import { sql } from '#services/db_service'
import { sendContactMessage } from '#services/resend_service'
import { contactInquiryValidator } from '#validators/contact_inquiry_validator'

export default class ContactInquiriesController {
  async store({ request, response, logger }: HttpContext) {
    const payload = await request.validateUsing(contactInquiryValidator)
    let delivery: Awaited<ReturnType<typeof sendContactMessage>>
    try {
      delivery = await sendContactMessage(payload)
    } catch (error) {
      logger.error({ err: error }, 'Contact email could not be sent')
      await persistInquiry(payload, 'failed').catch((err) => {
        logger.error({ code: err.code }, 'Could not archive failed contact inquiry')
      })
      return response.serviceUnavailable({ message: 'L’envoi est momentanément indisponible.' })
    }

    await persistInquiry(payload, 'sent').catch((err) => {
      logger.error({ code: err.code }, 'Could not archive sent contact inquiry')
    })
    return response.created({ status: 'sent', messageId: delivery.messageId })
  }
}

async function persistInquiry(
  payload: Parameters<typeof sendContactMessage>[0],
  status: 'sent' | 'failed',
) {
  return sql(
    `
    insert into contact_inquiries (
      name, email, subject, message, source_page, related_post_slug, sent_at, status
    ) values (
      $1, $2, $3, $4, $5, $6, case when $7 = 'sent' then now() else null end, $7
    )
    `,
    [
      payload.name,
      payload.email,
      payload.subject || null,
      payload.message,
      payload.sourcePage || 'contact',
      payload.relatedPostSlug || null,
      status,
    ],
  )
}
