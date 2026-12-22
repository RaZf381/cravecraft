import { GoogleGenAI } from '@google/genai'
import type { Config } from '@netlify/functions'

type Input = { mood: string; ingredients: string[]; heat: number }
const allowed = new Set(['Bread','Leftover rice','Noodles','Egg','Cheese','Yogurt','Banana','Tomato','Onion','Apple','Chili flakes','Honey','Peanut butter','Mixed spices','Milk'])

export default async function handler(req: Request) {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })
  let body: Partial<Input>
  try { body = await req.json() as Partial<Input> }
  catch { return Response.json({ error: 'Invalid pantry' }, { status: 400 }) }
  if (!body || !['savory','sweet','spicy'].includes(body.mood ?? '') || !Array.isArray(body.ingredients) || body.ingredients.length < 2 || body.ingredients.length > 4 || !body.ingredients.every(x => typeof x === 'string' && allowed.has(x)) || typeof body.heat !== 'number' || body.heat < 0 || body.heat > 100) return Response.json({ error: 'Invalid pantry' }, { status: 400 })
  const key = Netlify.env.get('GEMINI_API_KEY')
  if (!key) return Response.json({ error: 'Chef not configured' }, { status: 503 })
  try {
    const ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        apiVersion: 'v1beta',
        baseUrl: 'https://generativelanguage.googleapis.com',
        timeout: 11000,
      },
    })
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: `Create a simple dish for a ${body.mood} craving using every ingredient in this list and no others: ${body.ingredients.join(', ')}. Water and cooking oil are allowed. Give it a playful name, three concise practical steps, one useful tip, and one sentence explaining how it satisfies the craving. Quote no game statistics. Cook eggs fully and avoid unsafe instructions.`,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            tip: { type: 'string' },
            steps: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
            why: { type: 'string' },
          },
          required: ['name', 'tip', 'steps', 'why'],
        },
        maxOutputTokens: 1536,
      },
    })
    if (!response.text) throw new Error('Empty response')
    const data = JSON.parse(response.text) as Record<string, unknown>
    if (typeof data.name !== 'string' || typeof data.tip !== 'string' || typeof data.why !== 'string' || !Array.isArray(data.steps) || data.steps.length !== 3 || !data.steps.every(x => typeof x === 'string')) throw new Error('Invalid response')
    return Response.json({ name: data.name.slice(0,70), tip: data.tip.slice(0,200), steps: data.steps.map((x: string) => x.slice(0,220)), why: data.why.slice(0,240) })
  } catch (error) {
    const status = typeof error === 'object' && error !== null && 'status' in error ? error.status : undefined
    console.error('Chef generation failed', typeof status === 'number' ? status : 'invalid response')
    return Response.json({ error: 'Chef unavailable' }, { status: 502 })
  }
}

export const config: Config = { path: '/api/chef' }
