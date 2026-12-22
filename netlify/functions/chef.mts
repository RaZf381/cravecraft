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
    const ai = new GoogleGenAI({ apiKey: key })
    const response = await ai.models.generateContent({ model: 'gemini-flash-latest', contents: `You are an inventive but practical home cook. Create a safe, simple edible dish for a ${body.mood} craving using ONLY these ingredients: ${body.ingredients.join(', ')}. Basic water and cooking oil are allowed. Pan heat in the game was ${body.heat}/100. Return JSON with name (short playful dish name), tip (one useful cooking tip), steps (exactly three short practical steps), and why (one sentence explaining how these limited ingredients solve the craving). Avoid raw egg or unsafe cooking guidance.`, config: { responseMimeType: 'application/json', temperature: .7 } })
    if (!response.text) throw new Error('Empty response')
    const data = JSON.parse(response.text) as Record<string, unknown>
    if (typeof data.name !== 'string' || typeof data.tip !== 'string' || typeof data.why !== 'string' || !Array.isArray(data.steps) || data.steps.length !== 3 || !data.steps.every(x => typeof x === 'string')) throw new Error('Invalid response')
    return Response.json({ name: data.name.slice(0,70), tip: data.tip.slice(0,200), steps: data.steps.map((x: string) => x.slice(0,220)), why: data.why.slice(0,240) })
  } catch (error) { console.error('Chef generation failed', error instanceof Error ? error.message : 'Unknown error'); return Response.json({ error: 'Chef unavailable' }, { status: 502 }) }
}

export const config: Config = { path: '/api/chef' }
