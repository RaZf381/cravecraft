import { GoogleGenAI } from '@google/genai'

type ApiRequest = { method?:string; body?:unknown }
type ApiResponse = { status:(code:number)=>{ json:(body:unknown)=>void } }
type Input = { mood:string; ingredients:string[]; heat:number }
const allowed = new Set(['Bread','Leftover rice','Noodles','Egg','Cheese','Yogurt','Banana','Tomato','Onion','Apple','Chili flakes','Honey','Peanut butter','Mixed spices','Milk'])

export default async function handler(req:ApiRequest,res:ApiResponse) {
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'})
  const body=req.body as Partial<Input>|undefined
  if(!body || !['savory','sweet','spicy'].includes(body.mood??'') || !Array.isArray(body.ingredients) || body.ingredients.length<2 || body.ingredients.length>4 || !body.ingredients.every(x=>typeof x==='string'&&allowed.has(x)) || typeof body.heat!=='number' || body.heat<0 || body.heat>100) return res.status(400).json({error:'Invalid pantry'})
  const key=process.env.GEMINI_API_KEY
  if(!key) return res.status(503).json({error:'Chef not configured'})
  try {
    const ai=new GoogleGenAI({apiKey:key})
    const response=await ai.models.generateContent({model:'gemini-3.5-flash-lite',contents:`You are an inventive but practical home cook. Create a safe, simple edible dish for a ${body.mood} craving using ONLY these ingredients: ${body.ingredients.join(', ')}. Basic water and cooking oil are allowed. Pan heat in the game was ${body.heat}/100. Return JSON with name (short playful dish name), tip (one useful cooking tip), steps (exactly three short practical steps), and why (one sentence explaining how these limited ingredients solve the craving). Avoid raw egg or unsafe cooking guidance.`,config:{responseMimeType:'application/json',temperature:.7}})
    const raw=response.text
    if(!raw) throw new Error('Empty response')
    const data=JSON.parse(raw) as Record<string,unknown>
    if(typeof data.name!=='string'||typeof data.tip!=='string'||typeof data.why!=='string'||!Array.isArray(data.steps)||data.steps.length!==3||!data.steps.every(x=>typeof x==='string')) throw new Error('Invalid response')
    return res.status(200).json({name:data.name.slice(0,70),tip:data.tip.slice(0,200),steps:data.steps.map((x:string)=>x.slice(0,220)),why:data.why.slice(0,240)})
  } catch { return res.status(502).json({error:'Chef unavailable'}) }
}
