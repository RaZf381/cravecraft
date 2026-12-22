import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { ArrowRight, ChefHat, Clock3, Flame, Heart, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { fallbackIdea, move, newGame, orderComplete, orders, select, startCooking, tick, type ChefIdea, type Game, type Move } from './game'
import { ArcadePan, Serving } from './Kitchen'
import './App.css'

function sound(ok=true){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=ok?520:220;g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.13);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.14);o.onended=()=>{void c.close()}}catch{/* optional */}}
const moodCopy={savory:'something savory',sweet:'something sweet',spicy:'something spicy'}
export default function App(){
  const [g,setG]=useState<Game>(newGame)
  const [revealed,setRevealed]=useState(false)
  const [muted,setMuted]=useState(false)
  const [previousBest,setPreviousBest]=useState(() => Number(localStorage.getItem('cravecraft-best-v2')) || 0)
  const best=Math.max(previousBest,g.phase==='result'?g.score:0)
  useEffect(() => {
    if(best>previousBest) localStorage.setItem('cravecraft-best-v2',String(best))
  },[best,previousBest])
  useEffect(()=>{if(g.phase!=='pantry'&&g.phase!=='cook')return;const t=window.setInterval(()=>setG(x=>tick(x)),1000);return()=>window.clearInterval(t)},[g.phase])
  const choose=(id:string)=>{setG(x=>select(x,id));if(!muted)sound()}
  const doMove=(id:Move)=>{setG(x=>move(x,id));if(!muted)sound(id!=='heat'||g.heat+32<=75)}
  const restart=()=>{setRevealed(false);setPreviousBest(best);setG(newGame())}
  const askChef=async()=>{
    if(g.aiLoading||g.ai||g.basket.length<2)return
    setG(x=>({...x,aiLoading:true,aiError:false}))
    const controller=new AbortController()
    const timeout=window.setTimeout(()=>controller.abort(),14000)
    try{
      const response=await fetch('/api/chef',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mood:g.mood,ingredients:g.basket.map(x=>x.name),heat:g.heat}),signal:controller.signal})
      if(!response.ok)throw new Error('Chef unavailable')
      const idea=await response.json() as ChefIdea
      if(!idea.name||!idea.tip||!Array.isArray(idea.steps)||!idea.why)throw new Error('Invalid recipe')
      setG(x=>({...x,ai:idea,aiLoading:false}))
    }catch{setG(x=>({...x,ai:fallbackIdea(x),aiLoading:false,aiError:true}))}
    finally{window.clearTimeout(timeout)}
  }
  const update=(fn:(x:Game)=>Game)=>{setG(fn);if(!muted)sound()}
  const idea=g.ai??fallbackIdea(g)
  const order=orders[g.mood]
  const fulfilled=orderComplete(g)
  return <MotionConfig reducedMotion="user"><main className="app"><div className="grain"/><header className="topbar"><div className="logo"><img src="/cravecraft-mark.svg" alt="" /> CRAVECRAFT <small>MAKE SOMETHING DELICIOUS</small></div><div className="top-actions"><span className="live"><i/> PANTRY PLAYGROUND</span><button className="icon-button" onClick={()=>setMuted(!muted)} aria-label={muted?'Unmute':'Mute'}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button></div></header>
    {g.phase==='intro'&&<section className="intro"><div className="kicker"><span className="dot"/> A REAL CRAVING. A NEARLY EMPTY KITCHEN.</div><h1>The craving hits.<br/><em>The fridge says no.</em></h1><p>It might be morning, evening, or 2 a.m. You want {moodCopy[g.mood]}, but the pantry has other plans. Grab what you have and make something delicious before hunger wins.</p><div className="intro-stats"><span><Clock3 size={17}/> 90-second challenge</span><span><ChefHat size={17}/> Limited pantry</span><span><Sparkles size={17}/> AI recipe reveal</span></div><button className="main-button" onClick={()=>update(x=>({...x,phase:'pantry'}))}>OPEN THE PANTRY <ArrowRight size={19}/></button><div className="intro-art" aria-hidden="true"><span>🍞</span><span>🥚</span><span>🌶️</span><span>🍳</span></div></section>}
    {(g.phase==='pantry'||g.phase==='cook')&&<section className="game"><div className="game-heading"><div><span className="kicker">CRAVING / {g.mood.toUpperCase()}</span><h2>{g.phase==='pantry'?'Find your ingredients':'Make it delicious'}</h2><p>{g.phase==='pantry'?'Choose 2–4 items. There is no perfect pantry.':'Toss in the green zone. Rest to cool down, or plate while you’re ahead.'}</p></div><div className={`clock ${g.time<25?'critical':''}`}><Clock3 size={19}/><strong>{Math.floor(g.time/60)}:{String(g.time%60).padStart(2,'0')}</strong><small>left</small></div></div><div className="order-ticket"><span>🍴 {order.title}</span><strong>{order.objective}</strong><b>{fulfilled?'✓ Ready to plate':'+20 points'}</b></div><div className="hud"><div><Heart size={17}/><span>HUNGER</span><b>{g.hunger}%</b><div className="bar"><motion.i animate={{width:`${g.hunger}%`}} className="hunger-fill"/></div></div><div><Flame size={17}/><span>HEAT</span><b>{g.heat}%</b><div className="bar"><motion.i animate={{width:`${g.heat}%`}} className={g.heat>75?'hot-fill':'heat-fill'}/></div></div></div>
      <AnimatePresence mode="wait">{g.phase==='pantry'?<motion.div key="pantry" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} className="game-content"><div className="section-heading"><span>YOUR RANDOM PANTRY</span><small>Tap up to 4 ingredients</small></div><div className="ingredients">{g.pantry.map(x=><button key={x.id} className={`ingredient ${g.basket.some(y=>y.id===x.id)?'selected':''}`} onClick={()=>choose(x.id)} aria-pressed={g.basket.some(y=>y.id===x.id)}><span className="emoji">{x.emoji}</span><span>{x.name}</span><small>{x.kind} · {x.tags.includes(g.mood)?'craving match':'wild card'}</small><b>{g.basket.some(y=>y.id===x.id)?'✓':'+'}</b></button>)}</div><div className="basket"><span>IN YOUR HANDS</span><strong>{g.basket.length}/4</strong><div>{g.basket.length?g.basket.map(x=><span key={x.id}>{x.emoji} {x.name}</span>):<em>Pick at least two ingredients</em>}</div></div><button className="main-button next" onClick={()=>update(x=>startCooking(x))} disabled={g.basket.length<2}>GO TO THE PAN <ArrowRight size={18}/></button></motion.div>:<motion.div key="cook" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} className="game-content"><ArcadePan game={g} act={doMove} toss={grade=>{setG(x=>move(x,'heat',grade));if(!muted)sound(grade==='Perfect')}}/></motion.div>}</AnimatePresence></section>}
    {g.phase==='result'&&!revealed&&<Serving game={g} done={()=>setRevealed(true)}/>}
    {g.phase==='result'&&revealed&&<section className="result"><div className="kicker">THE PLATE / YOUR RESULT</div><h1>{g.score>=100?'Pantry miracle.':g.score>=70?'Craving conquered.':'A tasty lesson.'}</h1><p>{fulfilled?'You nailed the craving and earned the 20-point ticket bonus.':order.objective} {g.scorched>0?`Scorched ${g.scorched}×.`:''}</p><div className="dish-card"><div className="dish-emoji">{g.basket.map(x=>x.emoji).join(' ')||'🍽️'}</div><div><span>YOUR DISH</span><h2>{idea.name}</h2><p>{idea.why}</p></div><div className="score"><small>CRAVE SCORE</small><strong>{g.score}</strong></div></div><div className="result-grid"><div><span>Ingredients used</span><b>{g.basket.length}</b></div><div><span>Time remaining</span><b>{g.time}s</b></div><div><span>Cooked</span><b>{g.cooked}%</b></div><div><span>Personal best</span><b>{best}</b></div></div><div className="chef-panel"><div className="chef-head"><div><Sparkles size={20}/><h3>Pantry Chef</h3></div><span>{g.aiError?'OFFLINE RECIPE':g.ai?'AI RECIPE':'READY TO IMPROVISE'}</span></div><p>{g.ai?'Your ingredients became a fresh recipe.':'Get a recipe for the exact ingredients you picked.'}</p><ol>{idea.steps.map((step,i)=><li key={i}>{step}</li>)}</ol><div className="chef-tip">CHEF TIP · {idea.tip}</div>{!g.ai&&g.basket.length>=2&&<button className="secondary-button" onClick={askChef} disabled={g.aiLoading}>{g.aiLoading?'THE CHEF IS THINKING…':'ASK AI PANTRY CHEF'} <ArrowRight size={16}/></button>}{g.aiError&&<p className="offline-note">The live chef is unavailable, so this local recipe keeps the game playable.</p>}</div><button className="main-button replay" onClick={restart} disabled={g.aiLoading}><RotateCcw size={18}/> TRY ANOTHER CRAVING</button></section>}
    <footer><span>THE CHALLENGE: SUDDEN CRAVINGS, TOO FEW INGREDIENTS</span><span>THE SOLUTION: IMPROVISE WHAT'S DELICIOUS</span></footer></main></MotionConfig>
}
