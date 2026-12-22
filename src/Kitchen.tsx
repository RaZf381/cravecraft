import {useCallback,useEffect,useMemo,useRef,useState} from 'react'
import {motion,useReducedMotion} from 'motion/react'
import type {Game,Mood,Move,TossGrade} from './game'

type Rhythm={period:number;goodStart:number;goodEnd:number;perfectStart:number;perfectEnd:number}
const rhythms:Record<Mood,Rhythm>={
  sweet:{period:2700,goodStart:34,goodEnd:66,perfectStart:45,perfectEnd:55},
  savory:{period:2800,goodStart:35,goodEnd:67,perfectStart:47,perfectEnd:57},
  spicy:{period:2900,goodStart:36,goodEnd:68,perfectStart:49,perfectEnd:59},
}
type TimingWindow={goodStart:number;goodEnd:number;perfectStart:number;perfectEnd:number}
function timingWindow(rhythm:Rhythm,actions:number,rested:boolean,assisted:boolean):TimingWindow{
  const center=(rhythm.goodStart+rhythm.goodEnd)/2
  const shrink=Math.min(16,actions*4.5)
  const goodWidth=assisted?72+(rested?6:0):Math.max(16,rhythm.goodEnd-rhythm.goodStart-shrink+(rested?6:0))
  const perfectCenter=(rhythm.perfectStart+rhythm.perfectEnd)/2
  const perfectShrink=Math.min(4,actions*1)
  const perfectWidth=Math.max(6,rhythm.perfectEnd-rhythm.perfectStart-perfectShrink+(rested?1:0))
  return {
    goodStart:center-goodWidth/2,
    goodEnd:center+goodWidth/2,
    perfectStart:perfectCenter-perfectWidth/2,
    perfectEnd:perfectCenter+perfectWidth/2,
  }
}
function gradeAt(position:number,window:TimingWindow):TossGrade{
  if(position>=window.perfectStart&&position<=window.perfectEnd)return 'Perfect'
  if(position>=window.goodStart&&position<=window.goodEnd)return 'Good'
  return position<window.goodStart?'Early':'Late'
}
const cravingGuides:Record<Mood,string>={
  sweet:'Keep the pan gentle; a little color is enough.',
  savory:'Build a golden cook; rest if the heat climbs.',
  spicy:'Season once, then cook until the craving is satisfied.',
}
const SEASON_PARTICLES=[12,28,44,60,76,90]
const COOLING_ANIMATION={opacity:[0,.8,0],y:[12,-22,-42],scale:[.75,1,1.15]}
const COOLING_TRANSITION={duration:.78,ease:'easeOut' as const}
const SMOKE_ANIMATION={opacity:[0,.8,0],y:[8,-22,-48],scale:[.7,1,1.25]}
const SMOKE_TRANSITION={duration:.9,ease:'easeOut' as const}
const PARTICLE_INITIAL={opacity:0}

type ArcadePanProps={game:Game;act:(m:Move)=>void;toss:(grade:TossGrade)=>void}

export function ArcadePan({game,act,toss}:ArcadePanProps){
  const lock=useRef(0)
  const positionPercent=useRef(0)
  const direction=useRef<1|-1>(1)
  const lastFrame=useRef<number|null>(null)
  const needle=useRef<HTMLDivElement>(null)
  const beat=useRef<HTMLSpanElement>(null)
  const tossRef=useRef(toss)
  const [feedback,setFeedback]=useState('Prep before your first toss, then aim for amber or green.')
  const [grade,setGrade]=useState<TossGrade|null>(null)
  const [misses,setMisses]=useState(0)
  const reduced=useReducedMotion()
  const rhythm=rhythms[game.mood]
  const [slowNextBeat,setSlowNextBeat]=useState(false)
  const [stabilityBonus,setStabilityBonus]=useState(false)
  const [plating,setPlating]=useState(false)
  const completedActions=game.moves.filter(move=>move==='heat').length
  const difficulty=game.successfulTosses+Math.min(game.scorched,2)*.5
  const period=Math.max(2450,rhythm.period-Math.round(Math.min(difficulty,6)*100)+(slowNextBeat?700:0)+(stabilityBonus?40:0))
  const practiceAssist=misses>=3
  const plateDone=useRef(false)
  const previousScorches=useRef(game.scorched)
  const [scorchFeedback,setScorchFeedback]=useState(false)
  const timing=timingWindow(rhythm,completedActions,slowNextBeat,practiceAssist)
  const last=game.moves.at(-1)
  const tossHeight=grade==='Perfect'?66:grade==='Good'?48:grade==='Early'?25:35
  const panAnimation=useMemo(()=>reduced||last!=='heat'?{}:{y:[0,-tossHeight*1.1,0]},[last,reduced,tossHeight])
  const plateAnimation=useMemo(()=>({y:reduced?0:-112,scale:reduced?1:.4,opacity:0}),[reduced])
  const ingredientAnimations=useMemo(()=>game.basket.map((_,index)=>{
    if(reduced)return {}
    if(last==='prep'){
      const offset=(index-(game.basket.length-1)/2)*12
      return {x:[offset,0],y:[index%2?8:-8,0],rotate:[index%2?6:-6,0]}
    }
    if(last==='heat')return {y:[0,-tossHeight,0],rotate:[0,index%2?12:-12,0],scale:[1,1.08,1]}
    return {x:0,y:0,rotate:0,scale:1}
  }),[game.basket,last,reduced,tossHeight])
  const outcomeAnimation=useMemo(()=>{
    if(reduced||!grade)return {}
    if(grade==='Perfect')return {scale:[1,1.05,1],boxShadow:['0 0 0 rgba(112,245,143,0)','0 0 28px rgba(112,245,143,.8)','0 0 0 rgba(112,245,143,0)']}
    if(grade==='Good')return {scale:[1,1.025,1],boxShadow:['0 0 0 rgba(112,245,143,0)','0 0 14px rgba(112,245,143,.35)','0 0 0 rgba(112,245,143,0)']}
    return {}
  },[grade,reduced])
  const seasoningParticles=useMemo(()=>last==='season'&&!reduced?SEASON_PARTICLES.map((left,index)=>({
    left:`${left}%`,
    animation:{opacity:[0,1,0],y:[8,-22,-42],x:[0,(index-2.5)*4,0],scale:[.5,1.1,.7]},
  })):[],[last,reduced])

  useEffect(()=>{tossRef.current=toss},[toss])
  useEffect(()=>{
    if(game.scorched>previousScorches.current){
      setScorchFeedback(true)
      setFeedback('Scorch! Rest the pan to cool it before your next toss.')
    }
    previousScorches.current=game.scorched
  },[game.scorched])
  useEffect(()=>{
    lastFrame.current=null
    let frame:number|null=null
    let lastBeat=''
    const draw=()=>{
      const now=performance.now()
      const previous=lastFrame.current
      lastFrame.current=now
      if(previous!==null){
        const delta=Math.min(Math.max(0,now-previous),50)
        const phase=(direction.current===1?positionPercent.current:200-positionPercent.current)+delta/period*100
        const cyclePosition=phase%200
        positionPercent.current=cyclePosition<=100?cyclePosition:200-cyclePosition
        direction.current=cyclePosition<100?1:-1
      }
      const x=positionPercent.current
      const marker=needle.current
      if(marker){
        const trackWidth=marker.parentElement?.clientWidth??0
        const travel=Math.max(0,trackWidth-marker.offsetWidth)
        marker.style.transform=`translate3d(${travel*x/100}px,0,0)`
      }
      const inPerfect=x>=timing.perfectStart&&x<=timing.perfectEnd
      const inGood=x>=timing.goodStart&&x<=timing.goodEnd
      const untilPerfect=direction.current===1
        ?x<timing.perfectStart?timing.perfectStart-x:200-x-timing.perfectEnd
        :x>timing.perfectEnd?x-timing.perfectEnd:x+timing.perfectStart
      const message=inPerfect?'PERFECT NOW':inGood?'TOSS NOW':`GREEN IN ${Math.ceil(untilPerfect*period/100000)}s`
      if(beat.current&&message!==lastBeat){beat.current.textContent=message;lastBeat=message}
      frame=requestAnimationFrame(draw)
    }
    const schedule=()=>{if(frame===null)frame=requestAnimationFrame(draw)}
    const onVisibilityChange=()=>{
      if(document.visibilityState==='hidden'){
        if(frame!==null)cancelAnimationFrame(frame)
        frame=null
        lastFrame.current=null
        return
      }
      lastFrame.current=null
      schedule()
    }
    schedule()
    document.addEventListener('visibilitychange',onVisibilityChange)
    return ()=>{
      if(frame!==null)cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',onVisibilityChange)
    }
  },[period,timing.goodEnd,timing.goodStart,timing.perfectEnd,timing.perfectStart])

  const lockAction=()=>{
    const now=performance.now()
    if(now<lock.current)return false
    lock.current=now+260
    return true
  }
  const flip=useCallback(()=>{
    if(plating||!lockAction())return
    const result=gradeAt(positionPercent.current,timing)
    setSlowNextBeat(false)
    setStabilityBonus(result==='Perfect')
    setScorchFeedback(false)
    setGrade(result)
    setMisses(result==='Early'||result==='Late'?value=>value+1:0)
    setFeedback(result==='Perfect'?'Nailed the beat — a big, even cook.':result==='Good'?'Nice timing — the dish is cooking evenly.':result==='Early'?'Too early — wait for the next beat.':'Too late — rest the pan before another toss.')
    tossRef.current(result)
  },[plating,timing])
  const flipRef=useRef(flip)
  useEffect(()=>{flipRef.current=flip},[flip])
  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{
      if(event.code!=='Space'||event.repeat)return
      const target=event.target
      if(target instanceof HTMLButtonElement&&target.dataset.toss!=='true')return
      if(target instanceof HTMLElement&&target.isContentEditable)return
      event.preventDefault()
      flipRef.current()
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[])
  const actOnce=(action:Move,message:string)=>{
    if(plating||!lockAction())return
    if(action==='plate'){
      plateDone.current=false
      setPlating(true)
      setGrade(null)
      setScorchFeedback(false)
      setFeedback(message)
      return
    }
    if(action==='cool'){
      setSlowNextBeat(true)
    }
    setScorchFeedback(false)
    setGrade(null)
    setFeedback(message)
    act(action)
  }
  const finishPlating=()=>{
    if(!plating||plateDone.current)return
    plateDone.current=true
    act('plate')
  }
  const outcomeClass=scorchFeedback?'outcome outcome--scorch':grade?`outcome outcome--${grade.toLowerCase()}`:'outcome outcome--ready'
  const difficultyLabel=completedActions===0?'Gentle first beat':'Heat rising · timing tightening'
  return <section className="arcade-pan" aria-label="Cooking challenge">
    <div className={`pan-stage mood-${game.mood}`}>
      <div className={`pan ${game.heat>75?'burning':''} ${game.scorched>0?'scorched':''}`}>
        <motion.div className="pan-ingredients" animate={plating?plateAnimation:panAnimation} transition={plating?{duration:reduced?0:.36,ease:'easeIn'}:{duration:.3}} onAnimationComplete={finishPlating}>
          {game.basket.map((item,index)=><motion.span className="pan-ingredient" key={item.id} initial={false} animate={ingredientAnimations[index]} transition={last==='prep'?{duration:.42,delay:index*.04,ease:'easeOut'}:last==='heat'?{duration:.62,delay:index*.04,ease:'easeInOut'}:{duration:.3}}>{item.emoji}</motion.span>)}
        </motion.div>
        {game.heat>0&&<span className="steam" aria-hidden="true">♨</span>}
        {last==='cool'&&!reduced&&<motion.span key={`cool-${game.moves.length}`} className="cooling-steam" aria-hidden="true" initial={PARTICLE_INITIAL} animate={COOLING_ANIMATION} transition={COOLING_TRANSITION}>〰</motion.span>}
        {game.scorched>0&&!reduced&&<motion.span key={`smoke-${game.scorched}`} className="scorch-smoke" aria-hidden="true" initial={PARTICLE_INITIAL} animate={SMOKE_ANIMATION} transition={SMOKE_TRANSITION}>☁</motion.span>}
        {seasoningParticles.map((particle,index)=><motion.span key={`${game.moves.length}-${index}`} className="season-particle" aria-hidden="true" style={{left:particle.left}} initial={PARTICLE_INITIAL} animate={particle.animation} transition={{duration:.68,delay:index*.035,ease:'easeOut'}}>✦</motion.span>)}
      </div>
      <div className="pan-details">
        <span>{game.basket.map(item=>item.name).join(' + ')}</span>
        <motion.div key={game.moves.length} className={outcomeClass} role="status" aria-live="polite" initial={false} animate={outcomeAnimation} transition={{duration:grade==='Perfect'?.5:.36}}>
          <strong>{scorchFeedback?'SCORCH!':grade??'GET READY'}</strong>
          <span>{feedback}</span>
        </motion.div>
        <p>Cooked {game.cooked}% · Heat {game.heat}% · Seasoned {game.seasoned}% · Scorches {game.scorched}</p>
        <p className="craving-guide">{cravingGuides[game.mood]}</p>
      </div>
    </div>
    <div className="timing-panel">
      <div className="current-action"><span>CURRENT ACTION</span><strong>TOSS ON THE BEAT</strong></div>
      <div className="timing-heading"><span>BEAT METER</span><strong ref={beat} aria-hidden="true">FIND THE BEAT</strong></div>
      <div className={`timetrack ${practiceAssist?'assisted':''}`} role="img" aria-label={`Toss timing from early to late. Good zone ${Math.round(timing.goodEnd-timing.goodStart)} percent wide; Perfect zone ${Math.round(timing.perfectEnd-timing.perfectStart)} percent wide.`}>
        <span className="timing-good" style={{left:`${timing.goodStart}%`,width:`${timing.goodEnd-timing.goodStart}%`}}/>
        <span className="timing-perfect" style={{left:`${timing.perfectStart}%`,width:`${timing.perfectEnd-timing.perfectStart}%`}}/>
        <div ref={needle} className="timing-needle"/>
      </div>
      <div className="timing-labels" aria-hidden="true"><span>EARLY</span><span>GOOD</span><span>PERFECT</span><span>GOOD</span><span>LATE</span></div>
      <p className="timing-instruction">Toss anywhere in the green zone for progress. Each crossing takes {Math.round(period/100)/10} seconds; the marker reverses at each end.</p>
      <p className="timing-difficulty" aria-live="polite">{slowNextBeat?'Rested · wider, slower beat':stabilityBonus?'Perfect stability · slower next beat':difficultyLabel}</p>
      {misses>=2&&<p className="practice-hint" role="status">{practiceAssist?'Practice assist on: the safe zone is wider.':'One more miss turns on a wider practice zone.'}</p>}
    </div>
    <p className="cook-flow"><strong>Cook flow</strong> · Prep → Toss on beat → Rest if heat is high → Season → Plate any time.</p>
    <div className="cook-actions" role="group" aria-label="Cooking actions">
      <button className="prep-action" disabled={plating} onClick={()=>actOnce('prep','Prepped — your next toss gets an even cook.')}><span aria-hidden="true">🔪</span><b>Prep</b><small>Before your first toss</small></button>
      <button className="toss-action" data-toss="true" aria-keyshortcuts="Space" disabled={plating} onClick={flip}><span aria-hidden="true">🍳</span><b>Toss!</b><small>On green or amber · Space</small></button>
      <button className="rest-action" disabled={plating} onClick={()=>actOnce('cool','Rested — heat drops and the next beat slows.')}><span aria-hidden="true">💨</span><b>Rest Pan</b><small>Cool the pan; slow the next beat</small></button>
      <button className="season-action" disabled={plating} onClick={()=>actOnce('season',game.successfulTosses>0?'Seasoned — taste and balance the craving.':'Get a Good or Perfect toss in before seasoning.')}><span aria-hidden="true">🧂</span><b>Season</b><small>After a successful toss</small></button>
      <button className="plate" disabled={plating} onClick={()=>actOnce('plate','Plating your dish.')}><span aria-hidden="true">🍽️</span><b>Plate</b><small>Finish whenever you’re ready</small></button>
    </div>
  </section>
}

type DishType='noodles'|'rice'|'toast'|'egg'|'sweet'|'skillet'|'chilled'
type ServingEffect='steam'|'steam-burst'|'heat-shimmer'|'flame'|'sparkle'|'cool-sparkle'|'golden-glow'|'settle'|'egg-wobble'|'egg-shine'
type DishSilhouette='bowl'|'pan'|'sandwich'
type ServingPresentation={name:string;accent:string;silhouette:DishSilhouette;toppingSize?:1|2;shape:string[];toppings:string[];strands?:string[];colors:Record<string,string>;effects:ServingEffect[]}
const servingPresentations:Record<DishType,ServingPresentation>={
  noodles:{
    name:'Noodle bowl',accent:'#ffc16d',silhouette:'bowl',toppingSize:1,
    shape:['                ','      rrrrr     ','   rrrrrrrrrr   ','  rrrrrrrrrrrr  ','  bbbbbbbbbbbb  ','   bbbbbbbbbb   ','   bbbbbbbbbb   ','    bbbbbbbb    ','     bbbbbb     ','     ssssss     ','                ','                ','                '],
    toppings:['                ','      g   o     ','    g  y  y  g  ','   y  o   o  y  ','    y  ggg  y   ','      o   o     ','       ggg      ','                ','                ','                ','                ','                ','                '],
    strands:['M6 10h3v-1h3v2h3v-1h4v2h3','M5 12h3v2h3v-2h3v2h4v-2h4','M7 15h3v-2h3v3h4v-3h3v2h3','M9 18h3v-2h3v3h4v-3h3v2h3'],
    colors:{r:'#e98b4e',b:'#9f392f',s:'#4a302b',n:'#d46b2f',y:'#ffd45c',g:'#7eaa58',o:'#e9653e'},effects:['steam'],
  },
  rice:{
    name:'Rice bowl',accent:'#f3dcab',silhouette:'bowl',toppingSize:1,
    shape:['      rrrr      ','    rrrrrrrr    ','   rrrrrrrrrr   ','  rrrrrrrrrrrr  ','  bbbbbbbbbbbb  ','   bbbbbbbbbb   ','   bbbbbbbbbb   ','    bbbbbbbb    ','     bbbbbb     ','     ssssss     ','                ','                ','                '],
    toppings:['      w  w      ','    w  w  w w    ','   ww  wwww  w   ','  w  www  ww  w  ','   w gwwww g w   ','    ww  y  ww    ','      gggg       ','                ','                ','                ','                ','                ','                '],
    colors:{r:'#fff1cf',b:'#c99555',s:'#63452e',w:'#fff9e8',g:'#79a95b',y:'#e8bd62'},effects:['steam'],
  },
  toast:{
    name:'Pantry sandwich',accent:'#ffc36c',silhouette:'sandwich',toppingSize:2,
    shape:['                ','   tttttttttt   ','  tyywwyyyyyt   ',' tyywwyyyyyyyt  ',' tyywwyyyyyyyt  ','  ttttttttttt   ','  ddddddddddd   ','  ttttttttttt   ',' tyybbbbbbbbyt  ',' tyybbbbbbbbyt  ','  tyyyyyyyyyt   ','   ttttttttt    ','    ddddddd     '],
    toppings:['                ','                ','  wwwwwwwwww    ','  gggggggggg    ','  oooooopppp    ','  gggggggggg    ','  yyyyyyyyyy    ','                ','                ','                ','                ','                ','                '],
    colors:{t:'#a55b32',y:'#e8ae60',w:'#ffe2a1',d:'#574135',b:'#72a456',g:'#6c9b4d',o:'#df6744',p:'#d47c83'},effects:['golden-glow','settle'],
  },
  egg:{
    name:'Skillet egg',accent:'#f6d884',silhouette:'pan',toppingSize:2,
    shape:['                ','    pppppppp    ','  ppbbbbbbbbpp  ',' ppbbbbbbbbbbpp ',' ppbbbbbbbbbbpp ',' ppbbbbbbbbbbppp','  pppppppppppppp','      pppp      ','      dddd      ','                ','                ','                ','                '],
    toppings:['                ','                ','      www       ','    wwwwwww     ','   wwwwwwwwww   ','  wwwwwwyywww   ','  wwwwwyyywww   ','   wwwwwwwww    ','    wwwwwww     ','      www       ','                ','                ','                '],
    colors:{p:'#4d5147',b:'#333b34',d:'#222a26',w:'#fff3dc',y:'#ffc83d',g:'#75a65b'},effects:['egg-wobble','egg-shine'],
  },
  sweet:{
    name:'Sweet bowl',accent:'#ef9bb0',silhouette:'bowl',toppingSize:2,
    shape:['                ','      rrrr      ','    rrrrrrrr    ','  rrrrrrrrrrrr  ','  bbbbbbbbbbbb  ','   bbbbbbbbbb   ','   bbbbbbbbbb   ','    bbbbbbbb    ','     bbbbbb     ','     ssssss     ','                ','                ','                '],
    toppings:['      gggg      ','    wwwwwwww    ','   wwwpppwww    ','  wwppppppww    ','  wwyyppyyww    ','   wppyyppw     ','    gggggg      ','      ppyy      ','                ','                ','                ','                ','                '],
    colors:{r:'#f2b6c3',b:'#8c4c65',s:'#5d3047',p:'#e87999',y:'#f6d06f',w:'#fff3df',g:'#86b66c'},effects:['sparkle'],
  },
  skillet:{
    name:'Pantry skillet',accent:'#ed9864',silhouette:'pan',toppingSize:2,
    shape:['                ','    pppppppp    ','  ppbbbbbbbbpp  ',' ppbbbbbbbbbbpp ',' ppbbbbbbbbbbpp ',' ppbbbbbbbbbbppp','  pppppppppppppp','      pppp      ','      dddd      ','                ','                ','                ','                '],
    toppings:['                ','                ','   ggg    oo    ','  ggggg  oooo   ','  gggwggoyyoo   ','   ggggoyyyy     ','    gggyyyyy     ','      yyyyy      ','                ','                ','                ','                ','                '],
    colors:{p:'#a99b73',b:'#49483c',d:'#333127',g:'#78a75b',o:'#e16d42',y:'#f1c764',w:'#fff0ce'},effects:['heat-shimmer','steam-burst'],
  },
  chilled:{
    name:'Chilled yogurt bowl',accent:'#b5baff',silhouette:'bowl',toppingSize:2,
    shape:['                ','      rrrr      ','    rrrrrrrr    ','  rrrrrrrrrrrr  ','  bbbbbbbbbbbb  ','   bbbbbbbbbb   ','   bbbbbbbbbb   ','    bbbbbbbb    ','     bbbbbb     ','     ssssss     ','                ','                ','                '],
    toppings:['      www       ','    wwwwwwww    ','   wwwwwwwwww   ','  wwwwwwwwwwww  ','  wwwbwwpwww    ','   wwwwwwww     ','    wwgwww      ','      ppyy      ','                ','                ','                ','                ','                '],
    colors:{r:'#cbd2ff',b:'#858bc1',s:'#555a8a',w:'#f5f4ff',p:'#d881a8',g:'#8ab8a0',y:'#f2d18a'},effects:['cool-sparkle'],
  },
}
function servingType(game:Game):DishType{
  const ids=game.basket.map(item=>item.id)
  if(ids.includes('noodles'))return 'noodles'
  if(ids.includes('rice'))return 'rice'
  if(ids.includes('bread'))return 'toast'
  if(ids.includes('egg'))return 'egg'
  if(ids.includes('yogurt'))return 'chilled'
  if(game.mood==='sweet')return 'sweet'
  return 'skillet'
}
function servingPixels(rows:string[],colors:Record<string,string>,layer:string,pixelSize=2){
  const offset=pixelSize===1?.5:0
  return rows.flatMap((row,y)=>[...row].map((pixel,x)=>pixel===' '||pixel==='.'||!colors[pixel]?null:<rect key={`${layer}-${x}-${y}`} x={x*2+offset} y={y*2+offset} width={pixelSize} height={pixelSize} fill={colors[pixel]}/>))
}
export function Serving({game,done}:{game:Game;done:()=>void}){
  const callback=useRef(done)
  const dismissed=useRef(false)
  const button=useRef<HTMLButtonElement>(null)
  useEffect(()=>{callback.current=done},[done])
  const dismiss=useCallback(()=>{if(dismissed.current)return;dismissed.current=true;callback.current()},[])
  useEffect(()=>{
    button.current?.focus()
    const timer=window.setTimeout(dismiss,3000)
    const key=(event:KeyboardEvent)=>{if(event.key==='Escape')dismiss()}
    window.addEventListener('keydown',key)
    return ()=>{window.clearTimeout(timer);window.removeEventListener('keydown',key)}
  },[dismiss])
  const type=servingType(game)
  const presentation=servingPresentations[type]
  const name=presentation.name
  const praise=game.score>=100?'Pantry miracle!':game.score>=70?'Craving conquered!':'A dish from almost nothing.'
  const effects=[...presentation.effects,...(game.mood==='spicy'?['flame' as const]:[])]
  const hasEffect=(effect:ServingEffect)=>effects.includes(effect)
  return <button className={`serving serving--${type} ${game.mood==='spicy'?'serving--spicy':''}`} ref={button} onClick={dismiss} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();dismiss()}}} aria-label={`${name} served. Crave score ${game.score}. Continue to your result.`}>
    <span className="serving-kicker">THE CRAVING IS SERVED</span>
    <small>CRAVE SCORE</small>
    <strong>{game.score}</strong>
    <div className={`serving-art ${effects.map(effect=>`serving-effect--${effect}`).join(' ')}`} style={{color:presentation.accent}}>
      <div className="serving-atmosphere" aria-hidden="true">
        {(hasEffect('steam')||hasEffect('steam-burst'))&&[0,1,2,3].slice(0,hasEffect('steam-burst')?4:3).map(index=><i key={`steam-${index}`} className={`serving-particle serving-particle--steam serving-particle--${index+1}`}/>)}
        {(hasEffect('sparkle')||hasEffect('cool-sparkle'))&&[0,1,2,3].map(index=><i key={`sparkle-${index}`} className={`serving-particle serving-particle--sparkle serving-particle--${index+1}`}>✦</i>)}
        {hasEffect('flame')&&[0,1,2].map(index=><i key={`flame-${index}`} className={`serving-particle serving-particle--flame serving-particle--${index+1}`}/>)}
      </div>
      <svg className={`dish-pixel-art dish-pixel-art--${presentation.silhouette}`} viewBox="0 0 32 26" shapeRendering="crispEdges" role="img" aria-label={name}>
        {servingPixels(presentation.shape,presentation.colors,'silhouette')}
        {servingPixels(presentation.toppings,presentation.colors,'topping',presentation.toppingSize)}
        {presentation.strands?.map((strand,index)=><g key={`strand-${index}`} fill="none" strokeLinecap="square" strokeLinejoin="miter">
          <path d={strand} stroke={presentation.colors.n} strokeWidth="2.4"/>
          <path d={strand} stroke={presentation.colors.y} strokeWidth="1.2"/>
        </g>)}
      </svg>
    </div>
    <b>{name}</b>
    <span className="serving-praise">{praise}</span>
    <small className="serving-dismiss">Tap, press Enter, or Esc to see your full result</small>
  </button>
}
