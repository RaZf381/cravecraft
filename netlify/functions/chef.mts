import type { Config } from '@netlify/functions'

type Input = { mood: string; ingredients: string[]; heat: number }
const allowed = new Set(['Bread','Leftover rice','Noodles','Egg','Cheese','Yogurt','Banana','Tomato','Onion','Apple','Chili flakes','Honey','Peanut butter','Mixed spices','Milk'])
const responseSchema = {
  type: 'OBJECT',
  properties: {
    name: { type: 'STRING' },
    tip: { type: 'STRING' },
    steps: { type: 'ARRAY', items: { type: 'STRING' } },
    why: { type: 'STRING' },
  },
  required: ['name', 'tip', 'steps', 'why'],
}

export default async function handler(req: Request) {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })
  let body: Partial<Input>
  try { body = await req.json() as Partial<Input> }
  catch { return Response.json({ error: 'Invalid pantry' }, { status: 400 }) }
  if (!body || !['savory','sweet','spicy'].includes(body.mood ?? '') || !Array.isArray(body.ingredients) || body.ingredients.length < 2 || body.ingredients.length > 4 || !body.ingredients.every(x => typeof x === 'string' && allowed.has(x)) || typeof body.heat !== 'number' || body.heat < 0 || body.heat > 100) return Response.json({ error: 'Invalid pantry' }, { status: 400 })
  const key = Netlify.env.get('GEMINI_API_KEY')
  if (!key) return Response.json({ error: 'Chef not configured' }, { status: 503 })
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Create a simple dish for a ${body.mood} craving using every ingredient in this list and no others: ${body.ingredients.join(', ')}. Water and cooking oil are allowed. Give it a playful name, three concise practical steps, one useful tip, and one sentence explaining how it satisfies the craving. Quote no game statistics. Cook eggs fully and avoid unsafe instructions.` }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema, temperature: .7, maxOutputTokens: 768 },
      }),
      signal: AbortSignal.timeout(11000),
    })
    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}: ${(await response.text()).slice(0, 180)}`)
    const envelope = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
    const text = envelope.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) throw new Error('Empty response')
    const data = JSON.parse(text) as Record<string, unknown>
    if (typeof data.name !== 'string' || typeof data.tip !== 'string' || typeof data.why !== 'string' || !Array.isArray(data.steps) || data.steps.length !== 3 || !data.steps.every(x => typeof x === 'string')) throw new Error('Invalid response')
    return Response.json({ name: data.name.slice(0,70), tip: data.tip.slice(0,200), steps: data.steps.map((x: string) => x.slice(0,220)), why: data.why.slice(0,240) })
  } catch (error) {
    const status = typeof error === 'object' && error !== null && 'status' in error ? error.status : undefined
    console.error('Chef generation failed', typeof status === 'number' ? status : error instanceof Error ? error.message : 'invalid response')
    return Response.json({ error: 'Chef unavailable' }, { status: 502 })
  }
}

export const config: Config = { path: '/api/chef' }
