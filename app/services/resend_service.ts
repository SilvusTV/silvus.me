import env from '#start/env'

type ContactPayload = {
  name: string
  email: string
  subject?: string
  message: string
  sourcePage?: string
  relatedPostSlug?: string
}

export async function sendContactMessage(payload: ContactPayload) {
  const apiKey = env.get('RESEND_API_KEY').trim()
  const from = env.get('RESEND_FROM').trim()
  const to = env.get('RESEND_TO').trim()

  if (!apiKey || !from || !to) {
    throw new Error('Resend environment variables are missing')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    signal: AbortSignal.timeout(8_000),
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: payload.email,
      subject: payload.subject?.replace(/[\r\n]+/g, ' ') || 'Nouveau message depuis silvus.me',
      text: [
        `Nom: ${payload.name}`,
        `Email: ${payload.email}`,
        `Source: ${payload.sourcePage || 'contact'}`,
        `Article lie: ${payload.relatedPostSlug || '-'}`,
        '',
        payload.message
      ].join('\n')
    })
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { name?: unknown } | null
    const code = typeof body?.name === 'string' && /^[a-z_]{1,60}$/.test(body.name)
      ? ` (${body.name})`
      : ''
    throw new Error(`Resend rejected contact email: HTTP ${response.status}${code}`)
  }

  const body = await response.json().catch(() => null) as { id?: unknown } | null
  if (typeof body?.id !== 'string' || !body.id) {
    throw new Error('Resend did not return a message ID')
  }
  return { messageId: body.id }
}
