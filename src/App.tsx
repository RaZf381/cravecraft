import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ChefHat, Clock3, Flame, Heart, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { fallbackIdea, move, newGame, select, startCooking, tick, type ChefIdea, type Game, type Move } from './game'
import './App.css'

function sound(ok=true){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=ok?520:220;g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.13);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.14)}catch{/* optional */}}
const moodCopy={savory:'something savory',sweet:'something sweet',spicy:'something spicy'}
const actions:{id:Move;label:string;description:string;icon:string}[]=[
  {id:'prep',label:'Chop & prep',description:'Even cooking, 7 seconds',icon:'🔪'},
  {id:'heat',label:'Sizzle',description:'Cook it, 9 seconds',icon:'🍳'},
  {id:'season',label:'Season & taste',description:'Boost flavor, 5 seconds',icon:'🧂'},
  {id:'plate',label:'Plate it!',description:'Finish your dish',icon:'🍽️'}]

export default function App(){
  const [g,setG]=useState<Game>(newGame)
  const [muted,setMuted]=useState(false)
  useEffect(()=>{if(g.phase!=='pantry'&&g.phase!=='cook')return;const t=window.setInterval(()=>setG(x=>tick(x)),1000);return()=>window.clearInterval(t)},[g.phase])
  const choose=(id:string)=>{setG(x=>select(x,id));if(!muted)sound()}
  const doMove=(id:Move)=>{setG(x=>move(x,id));if(!muted)sound(id!=='heat'||g.heat<75)}
  const restart=()=>setG(newGame())
  const askChef=async()=>{
    if(g.aiLoading||g.ai)return
    setG(x=>({...x,aiLoading:true,aiError:false}))
    try{
      const controller=new AbortController(),timeout=window.setTimeout(()=>controller.abort(),8000)
      const response=await fetch('/api/chef',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mood:g.mood,ingredients:g.basket.map(x=>x.name),heat:g.heat}),signal:controller.signal})
      window.clearTimeout(timeout)
      if(!response.ok)throw new Error('Chef unavailable')
      const idea=await response.json() as ChefIdea
      if(!idea.name||!idea.tip||!Array.isArray(idea.steps)||!idea.why)throw new Error('Invalid recipe')
      setG(x=>({...x,ai:idea,aiLoading:false}))
    }catch{setG(x=>({...x,ai:fallbackIdea(x),aiLoading:false,aiError:true}))}
  }
  const update=(fn:(x:Game)=>Game)=>{setG(fn);if(!muted)sound()}
  const idea=g.ai??fallbackIdea(g)
  return <main className="app"><div className="grain"/><header className="topbar"><div className="logo"><span>✳</span> CRAVECRAFT <small>by Ship Happens</small></div><div className="top-actions"><span className="live"><i/> LARPATHON 2026</span><button className="icon-button" onClick={()=>setMuted(!muted)} aria-label={muted?'Unmute':'Mute'}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button></div></header>
    {g.phase==='intro'&&<section className="intro"><div className="kicker"><span className="dot"/> A REAL CRAVING. A NEARLY EMPTY KITCHEN.</div><h1>The craving hits.<br/><em>The fridge says no.</em></h1><p>It might be morning, evening, or 2 a.m. You want {moodCopy[g.mood]}, but the pantry has other plans. Grab what you have and make something delicious before hunger wins.</p><div className="intro-stats"><span><Clock3 size={17}/> 90-second challenge</span><span><ChefHat size={17}/> Limited pantry</span><span><Sparkles size={17}/> AI recipe reveal</span></div><button className="main-button" onClick={()=>update(x=>({...x,phase:'pantry'}))}>OPEN THE PANTRY <ArrowRight size={19}/></button><div className="intro-art" aria-hidden="true"><span>🍞</span><span>🥚</span><span>🌶️</span><span>🍳</span></div></section>}
    {(g.phase==='pantry'||g.phase==='cook')&&<section className="game"><div className="game-heading"><div><span className="kicker">CRAVING / {g.mood.toUpperCase()}</span><h2>{g.phase==='pantry'?'Find your ingredients':'Make it delicious'}</h2><p>{g.phase==='pantry'?'Choose 2–4 items. There is no perfect pantry.':'Prep first, watch the heat, then plate before time runs out.'}</p></div><div className={`clock ${g.time<25?'critical':''}`}><Clock3 size={19}/><strong>{Math.floor(g.time/60)}:{String(g.time%60).padStart(2,'0')}</strong><small>left</small></div></div><div className="hud"><div><Heart size={17}/><span>HUNGER</span><b>{g.hunger}%</b><div className="bar"><motion.i animate={{width:`${g.hunger}%`}} className="hunger-fill"/></div></div><div><Flame size={17}/><span>HEAT</span><b>{g.heat}%</b><div className="bar"><motion.i animate={{width:`${g.heat}%`}} className={g.heat>75?'hot-fill':'heat-fill'}/></div></div></div>
      <AnimatePresence mode="wait">{g.phase==='pantry'?<motion.div key="pantry" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} className="game-content"><div className="section-heading"><span>YOUR RANDOM PANTRY</span><small>Tap up to 4 ingredients</small></div><div className="ingredients">{g.pantry.map(x=><button key={x.id} className={`ingredient ${g.basket.some(y=>y.id===x.id)?'selected':''}`} onClick={()=>choose(x.id)}><span className="emoji">{x.emoji}</span><span>{x.name}</span><b>{g.basket.some(y=>y.id===x.id)?'✓':'+'}</b></button>)}</div><div className="basket"><span>IN YOUR HANDS</span><strong>{g.basket.length}/4</strong><div>{g.basket.length?g.basket.map(x=><span key={x.id}>{x.emoji} {x.name}</span>):<em>Pick at least two ingredients</em>}</div></div><button className="main-button next" onClick={()=>update(x=>startCooking(x))} disabled={g.basket.length<2}>GO TO THE PAN <ArrowRight size={18}/></button></motion.div>:<motion.div key="cook" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} className="game-content"><div className="pan-stage"><div className={`pan ${g.heat>75?'burning':''}`}><span>{g.basket.map(x=>x.emoji).join(' ')}</span><span className="steam">{g.cooked>0?'〰 〰 〰':''}</span></div><div className="pan-details"><span>YOUR IMPROVISED DISH</span><h3>{g.basket.map(x=>x.name).join(' + ')}</h3><p>Prep {g.prep}% · Cooked {g.cooked}% · Seasoning {g.seasoned}%</p>{g.heat>75&&<b className="warning">Too hot! Plate before it burns.</b>}</div></div><div className="cook-actions">{actions.map(a=><button key={a.id} onClick={()=>doMove(a.id)} className={a.id==='plate'?'plate':''}><span>{a.icon}</span><b>{a.label}</b><small>{a.description}</small></button>)}</div><div className="note"><Sparkles size={16}/>{g.notes[0]}</div></motion.div>}</AnimatePresence></section>}
    {g.phase==='result'&&<section className="result"><div className="kicker">THE PLATE / YOUR RESULT</div><h1>{g.score>=100?'Pantry miracle.':g.score>=70?'Craving conquered.':'A tasty lesson.'}</h1><p>You made something from what you had. That is the real skill: adapt, taste, and keep going.</p><div className="dish-card"><div className="dish-emoji">{g.basket.map(x=>x.emoji).join(' ')||'🍽️'}</div><div><span>YOUR DISH</span><h2>{idea.name}</h2><p>{idea.why}</p></div><div className="score"><small>CRAVE SCORE</small><strong>{g.score}</strong></div></div><div className="result-grid"><div><span>Ingredients used</span><b>{g.basket.length}</b></div><div><span>Time remaining</span><b>{g.time}s</b></div><div><span>Cooked</span><b>{g.cooked}%</b></div><div><span>Hunger</span><b>{g.hunger}%</b></div></div><div className="chef-panel"><div className="chef-head"><div><Sparkles size={20}/><h3>Pantry Chef</h3></div><span>{g.aiError?'OFFLINE RECIPE':g.ai?'AI RECIPE':'READY TO IMPROVISE'}</span></div><p>{g.ai?'Your ingredients became a fresh recipe.':'Get a recipe for the exact ingredients you picked.'}</p><ol>{idea.steps.map((step,i)=><li key={i}>{step}</li>)}</ol><div className="chef-tip">CHEF TIP · {idea.tip}</div>{!g.ai&&<button className="secondary-button" onClick={askChef} disabled={g.aiLoading}>{g.aiLoading?'THE CHEF IS THINKING…':'ASK AI PANTRY CHEF'} <ArrowRight size={16}/></button>}{g.aiError&&<p className="offline-note">The live chef is unavailable, so this local recipe keeps the game playable.</p>}</div><button className="main-button replay" onClick={restart}><RotateCcw size={18}/> TRY ANOTHER CRAVING</button></section>}
    <footer><span>THE PROBLEM: SUDDEN CRAVINGS, TOO FEW INGREDIENTS</span><span>THE SOLUTION: IMPROVISE WHAT'S DELICIOUS</span></footer></main>
}
