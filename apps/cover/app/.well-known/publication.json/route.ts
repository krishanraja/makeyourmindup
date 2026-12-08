import { publication, readSending } from '@/lib/sending'

// The one public "Brain Food sent" value: { last_brain_food_sent, sending, state, ... } from lib/sending.ts. Mindmake's
// Read line and CTRL's /start read it, and show their Brain Food link only while sending is true. It is read live from
// Substack's archive and refreshed every 15 minutes, so it never waits on a deploy. An archive that cannot be read
// answers state "unknown" with sending false: a reader fails closed. Counts and dates only; no reader's data.
export const revalidate = 900

export async function GET() {
  const sending = await readSending(new Date(), fetch, { next: { revalidate: 900 } } as RequestInit)
  return Response.json(publication(sending), {
    headers: { 'access-control-allow-origin': '*' },
  })
}
