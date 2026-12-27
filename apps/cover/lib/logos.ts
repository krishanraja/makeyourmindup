// The logos the site holds, by the company or tool each belongs to. The files are in public/logos, and content/logos.json
// says where each came from. A logo is always the owner's own drawing, never redrawn.
import data from '../content/logos.json'

export type LogoFile = { file: string; w: number; h: number; /** Too dark to see on the dark page, where it is shown in white, as its owner does. */ ink?: boolean }
const INK = new Set(data.ink), FILES = Object.fromEntries(Object.entries(data.logos as Record<string, LogoFile>).map(([k, f]) => [k, { ...f, ink: INK.has(k) }])) as Record<string, LogoFile | undefined>
/** Names the editions spell in full, and the file each one's logo is kept under. */
const ALSO: Record<string, string> = { 'universal-music-group': 'universal-music', 'warner-music-group': 'warner-music', 'sony-music': 'sony', firefly: 'adobe-firefly', chatgpt: 'openai', 'sony-group': 'sony' }
export const logoFile = (of: string) => FILES[ALSO[of] ?? of]

/** The names a sentence may use for a company whose logo is held. Each is matched whole and with its capital. */
const SAID: [name: string, key: string][] = [['ChatGPT', 'openai'], ['OpenAI', 'openai'], ['Anthropic', 'anthropic'], ['Claude', 'claude'], ['Gemini', 'gemini'], ['YouTube', 'youtube'], ['Google', 'google'], ['Microsoft', 'microsoft'],
  ['Meta', 'meta'], ['Apple', 'apple'], ['Amazon', 'amazon'], ['Nvidia', 'nvidia'], ['xAI', 'xai'], ['TikTok', 'tiktok'], ['Samsung', 'samsung'], ['Spotify', 'spotify'], ['Suno', 'suno'], ['Udio', 'udio'], ['Deezer', 'deezer'],
  ['Universal Music', 'universal-music'], ['Warner Music', 'warner-music'], ['Sony', 'sony'], ['Netflix', 'netflix'], ['Disney', 'disney'], ['Paramount', 'paramount'], ['Comcast', 'comcast'], ['IMAX', 'imax'], ['BBC', 'bbc'],
  ['Epic Games', 'epic-games'], ['Fortnite', 'epic-games'], ['Roblox', 'roblox'], ['Ubisoft', 'ubisoft'], ['Take-Two', 'take-two'], ['Nintendo', 'nintendo'], ['Steam', 'steam'], ['Adobe', 'adobe'], ['Figma', 'figma'], ['ElevenLabs', 'elevenlabs']]
const found = SAID.map(([name, key]) => ({ name, key, at: new RegExp('(?<![\\p{L}\\p{N}-])' + name + '(?![\\p{L}\\p{N}])', 'u') }))
/** The company a sentence names first, if its logo is held. */
export function logoIn(text: string): { key: string; name: string } | null {
  const first = found.map(f => ({ ...f, i: text.search(f.at) })).filter(f => f.i >= 0 && logoFile(f.key)).sort((a, b) => a.i - b.i)[0]
  return first ? { key: first.key, name: first.name } : null
}
