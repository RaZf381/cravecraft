import {useCallback,useEffect,useRef,useState} from 'react'
import {motion,useReducedMotion} from 'motion/react'
import type {Game,Move} from './game'

type Grade='Perfect'|'Early'|'Late'
export function ArcadePan({game,act,toss}:{game:Game;act:(m:Move)=>void;toss:(g:Grade)=>void}){
  const start=useRef(0), lock=useRef(0), needle=useRef<HTMLDivElement>(null)
  const [feedback,setFeedback]=useState('Watch the marker')
  const reduced=useReducedMotion()
  const period=game.mood==='spicy'?1250:1650
  const position=useCallback(()=>100*(1-Math.abs(((performance.now()-start.current)%period)/period*2-1)),[period])
  const left=game.mood==='sweet'?34:54
  const width=game.moves.at(-1)==='cool'?36:24
  useEffect(()=>{
    start.current=performance.now()
    let frame=0
    function draw(){if(needle.current)needle.current.style.left=position()+'%';frame=requestAnimationFrame(draw)}
    draw();return ()=>cancelAnimationFrame(frame)
  },[position])
  function flip(){
    if(performance.now()<lock.current)return
    lock.current=performance.now()+350
    const x=position(),grade=x<left?'Early':x>left+width?'Late':'Perfect'
    setFeedback(grade);toss(grade)
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.code==='Space' && (!(e.target instanceof HTMLButtonElement)||e.target.dataset.toss)){e.preventDefault();if(!e.repeat)flip()}}
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
  })
  const last=game.moves.at(-1)
  return <><div className="pan-stage"><div className={'pan '+(game.heat>75?'burning':'')}><motion.span key={game.moves.length} animate={reduced?{}:last==='heat'?{y:[0,-60,0],rotate:[0,-22,0]}:{scale:[1,1.08,1]}}>{game.basket.map(i=>i.emoji).join(' ')}</motion.span><span className="steam">{game.heat>75?'☁ ☁':game.heat?'♨ · ♨':''}</span></div><div className="pan-details"><span>{game.basket.map(i=>i.name).join(' + ')}</span><h3 role="status">{feedback}</h3><p>Cooked {game.cooked}% · Heat {game.heat}% · Scorches {game.scorched}</p></div></div><div className="timetrack"><i style={{left:left+'%',width:width+'%'}}/><div ref={needle}/></div><p>Tap Toss or press Space when the marker crosses green.</p><div className="cook-actions"><button onClick={()=>{act('prep');setFeedback('Prepped')}}>🔪 Prep</button><button data-toss="true" onClick={flip}>🍳 Toss!</button><button onClick={()=>{act('cool');setFeedback('Pan cooled')}}>Rest pan</button><button onClick={()=>{act('season');setFeedback('Seasoned')}}>Season</button><button className="plate" onClick={()=>act('plate')}>Plate it!</button></div></>
}

function dish(game:Game){
  const ids=game.basket.map(i=>i.id)
  if(ids.includes('noodles'))return 'Noodle bowl'
  if(ids.includes('rice'))return 'Rice bowl'
  if(ids.includes('bread'))return 'Pantry toast'
  if(ids.includes('egg'))return 'Skillet egg'
  if(game.mood==='sweet')return 'Sweet bowl'
  return 'Pantry skillet'
}
const toppings:Record<string,string[]>={'Noodle bowl':['yyyyyyyy','yoyyygyy','yyyyyyyy'],'Rice bowl':[' ww ww  ','wwgwwwow','wwwwwwww'],'Pantry toast':[' tttttt ','tyyygyyt','tyoyyyyt',' tttttt '],'Skillet egg':['  www   ',' wwwyyw ',' wwwyyww','  wwww  '],'Sweet bowl':[' p  p g ','ppwppwpw','wwpwwwpw'],'Pantry skillet':[' gg oo  ','oggttygo','tyooggtt']}
const colors:Record<string,string>={y:'#ffcf62',o:'#ec633c',g:'#73ac53',w:'#fff0cc',t:'#ba753e',p:'#db6886'}
export function Serving({game,done}:{game:Game;done:()=>void}){
  const callback=useRef(done);useEffect(()=>{callback.current=done},[done])
  const button=useRef<HTMLButtonElement>(null)
  useEffect(()=>{button.current?.focus();const timer=setTimeout(()=>callback.current(),2800);const key=(e:KeyboardEvent)=>{if(e.key==='Escape')callback.current()};window.addEventListener('keydown',key);return()=>{clearTimeout(timer);window.removeEventListener('keydown',key)}},[])
  const name=dish(game)
  return <button className="serving" ref={button} onClick={done} aria-label="Dismiss served dish"><small>CRAVE SCORE</small><strong>{game.score}</strong><svg viewBox="0 0 24 16" shapeRendering="crispEdges" role="img" aria-label={name}><path fill="#293e39" d="M2 9h20v3h-2v2H4v-2H2z"/><path fill="#95bbac" d="M1 8h22v3h-2v2H3v-2H1z"/><path fill="#e2ebce" d="M3 7h18v4H3z"/>{toppings[name].flatMap((row,y)=>[...row].map((pixel,x)=>pixel===' '?null:<rect key={y*8+x} x={4+x*2} y={4+y} width="2" height="2" fill={colors[pixel]}/>))}</svg><b>{name}</b><small>Tap to continue</small></button>
}
