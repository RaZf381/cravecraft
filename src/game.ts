export type Mood = 'savory' | 'sweet' | 'spicy'
export type Ingredient = { id:string; name:string; emoji:string; tags:Mood[]; kind:'base'|'protein'|'fresh'|'flavor'; points:number }
export type Phase = 'intro'|'pantry'|'cook'|'result'
export type Move = 'prep'|'heat'|'season'|'plate'
export type Game = { phase:Phase; mood:Mood; pantry:Ingredient[]; basket:Ingredient[]; time:number; hunger:number; heat:number; prep:number; cooked:number; seasoned:number; score:number; notes:string[]; moves:Move[]; ai?:ChefIdea; aiLoading:boolean; aiError:boolean }
export type ChefIdea = { name:string; tip:string; steps:string[]; why:string }
export const ingredients:Ingredient[] = [
  {id:'bread',name:'Bread',emoji:'🍞',tags:['savory','sweet'],kind:'base',points:8},
  {id:'rice',name:'Leftover rice',emoji:'🍚',tags:['savory','spicy'],kind:'base',points:10},
  {id:'noodles',name:'Noodles',emoji:'🍜',tags:['savory','spicy'],kind:'base',points:9},
  {id:'egg',name:'Egg',emoji:'🥚',tags:['savory','spicy'],kind:'protein',points:12},
  {id:'cheese',name:'Cheese',emoji:'🧀',tags:['savory'],kind:'protein',points:10},
  {id:'yogurt',name:'Yogurt',emoji:'🥣',tags:['sweet','spicy'],kind:'protein',points:9},
  {id:'banana',name:'Banana',emoji:'🍌',tags:['sweet'],kind:'fresh',points:11},
  {id:'tomato',name:'Tomato',emoji:'🍅',tags:['savory','spicy'],kind:'fresh',points:9},
  {id:'onion',name:'Onion',emoji:'🧅',tags:['savory','spicy'],kind:'fresh',points:8},
  {id:'apple',name:'Apple',emoji:'🍎',tags:['sweet'],kind:'fresh',points:9},
  {id:'chili',name:'Chili flakes',emoji:'🌶️',tags:['spicy','savory'],kind:'flavor',points:8},
  {id:'honey',name:'Honey',emoji:'🍯',tags:['sweet'],kind:'flavor',points:9},
  {id:'peanut',name:'Peanut butter',emoji:'🥜',tags:['sweet','savory'],kind:'flavor',points:10},
  {id:'spice',name:'Mixed spices',emoji:'🧂',tags:['spicy','savory'],kind:'flavor',points:7},
  {id:'milk',name:'Milk',emoji:'🥛',tags:['sweet'],kind:'base',points:7},
]
const pick=<T,>(array:T[])=>array[Math.floor(Math.random()*array.length)]
export function newGame():Game {
  const mood=pick<Mood>(['savory','sweet','spicy'])
  const preferred=ingredients.filter(x=>x.tags.includes(mood)).sort(()=>Math.random()-.5).slice(0,5)
  const extras=ingredients.filter(x=>!preferred.includes(x)).sort(()=>Math.random()-.5).slice(0,3)
  return {phase:'intro',mood,pantry:[...preferred,...extras].sort(()=>Math.random()-.5),basket:[],time:90,hunger:18,heat:0,prep:0,cooked:0,seasoned:0,score:0,notes:['The craving hits. The pantry is all you have.'],moves:[],aiLoading:false,aiError:false}
}
export function tick(g:Game):Game {
  if(g.phase!=='pantry'&&g.phase!=='cook') return g
  const time=Math.max(0,g.time-1), hunger=Math.min(100,g.hunger+1)
  if(time===0||hunger===100) return finish({...g,time,hunger},'Time ran out. You plated what you could.')
  return {...g,time,hunger}
}
export function select(g:Game,id:string):Game {
  if(g.phase!=='pantry') return g
  const found=g.pantry.find(x=>x.id===id)
  if(!found) return g
  const exists=g.basket.some(x=>x.id===id)
  const basket=exists?g.basket.filter(x=>x.id!==id):g.basket.length<4?[...g.basket,found]:g.basket
  return {...g,basket}
}
export function startCooking(g:Game):Game {
  if(g.phase!=='pantry'||g.basket.length<2) return g
  return {...g,phase:'cook',notes:['Ingredients gathered. Prep, control the pan, season, and plate.',...g.notes]}
}
export function move(g:Game,m:Move):Game {
  if(g.phase!=='cook') return g
  if(m==='plate') return finish(g,'You plated your improvised dish.')
  const cost=m==='prep'?7:m==='heat'?9:5
  let next={...g,time:Math.max(0,g.time-cost),hunger:Math.min(100,g.hunger+cost),moves:[...g.moves,m]}
  let note=''
  if(m==='prep'){ next.prep=Math.min(100,g.prep+34); note='You prepped the ingredients so they cook evenly.' }
  if(m==='heat'){ next.heat=Math.min(100,g.heat+34); next.cooked=Math.min(100,g.cooked+(g.prep>=30?42:26)); note=next.heat>75?'The pan is too hot. Food is starting to burn.':'The pan sizzles. The dish is coming together.' }
  if(m==='season'){ next.seasoned=Math.min(100,g.seasoned+50); note='You adjusted the flavor with what was on hand.' }
  next.notes=[note,...g.notes].slice(0,4)
  if(next.time===0||next.hunger===100) return finish(next,'The craving won the race to the plate.')
  return next
}
export function score(g:Game):number {
  const match=g.basket.reduce((n,x)=>n+(x.tags.includes(g.mood)?x.points:2),0)
  const variety=new Set(g.basket.map(x=>x.kind)).size*5
  const technique=Math.min(g.prep,34)*.3+Math.min(g.cooked,84)*.35+Math.min(g.seasoned,50)*.25
  const burn=Math.max(0,g.heat-75)*1.4
  return Math.max(0,Math.round(match+variety+technique+g.time*.12-burn-g.hunger*.2))
}
export function finish(g:Game,note:string):Game { return {...g,phase:'result',score:score(g),notes:[note,...g.notes].slice(0,4)} }
export function fallbackIdea(g:Game):ChefIdea {
  const names=g.basket.map(x=>x.name.toLowerCase())
  const lead=g.basket.find(x=>x.kind==='base')?.name??g.basket[0]?.name??'Pantry'
  const egg=g.basket.some(x=>x.id==='egg')
  return {name:`Midnight ${lead} Remix`,tip:g.heat>75?'Use a gentler heat next time to save the texture.':'Taste as you go and adjust with the ingredients you have.',steps:[`Prep ${names.slice(0,2).join(' and ')}.`,`Cook ${egg?'until the egg is fully set':'over moderate heat'} with ${names.slice(2).join(' and ')||'your remaining ingredients'}.`,'Season, taste, then plate while warm.'],why:`You transformed ${g.basket.length} limited ingredients into a ${g.mood} answer to a sudden craving.`}
}
