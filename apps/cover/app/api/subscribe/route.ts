import { requestSubscription } from '@/lib/free-signup'

const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'private, no-store' } })

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply({ ok: false, reason: 'request' }, 400)
  }
  const body = await request.json().catch(() => null)
  const result = await requestSubscription(body?.email, body?.url, 'edition', body?.surface)
  if (!result.ok) return reply(result, result.reason === 'email' ? 400 : 502)
  const response = reply({ ok: true, sending: result.until > 0 })
  if (result.until) response.headers.set('x-brain-food-until', String(result.until))
  return response
}
