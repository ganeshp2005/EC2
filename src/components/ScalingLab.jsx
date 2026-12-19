import {useEffect,useRef,useState} from 'react'
import {X,Play,Pause,RotateCcw,Globe,Network,Power,ShieldCheck} from 'lucide-react'
import './lab.css'

const scenes=[
 [55,false,'One server handles light traffic. Each simulated server can process 100 requests per second.'],
 [220,false,'Traffic surges. Auto Scaling starts two more servers to keep utilization near or below 75%.'],
 [220,true,'Server 01 fails. The load balancer routes around it. Watch the group start a replacement.'],
 [220,false,'Server 01 recovers. The group releases excess capacity to reduce cost.'],
 [40,false,'Demand drops. The group scales in to one server. Compare the hourly cost with peak traffic.']
]
const ids=[0,1,2,3]
function NetworkStage({states,rate,healthy}){
 return <div className="topology">
 <div className="source"><Globe/> Internet <b>{rate} req/s</b></div>
 <div className="uplink"/>
 <div className="router"><Network/> Load balancer</div>
 <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="paths" aria-hidden="true">
 {states.map((state,i)=>{
 const x=100+i*200
 const d='M400 0 C400 45 '+x+' 22 '+x+' 80'
 return <g key={i}><path d={d} stroke="#393e68" strokeWidth="2" fill="none"/>
 {state==='Online'&&<path className="stream" d={d} pathLength="100" stroke="#69f4ee" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 17" fill="none" style={{animationDuration:Math.max(.23,1.15-rate/healthy/110)+'s'}}/>}</g>
 })}</svg>
 <div className="racks">{states.map((state,i)=><div key={i} className={'slot '+state}>
 <div className="stack">{[0,1,2].map(k=><div key={k} style={{'--k':k}}><span/></div>)}</div>
 <strong>EC2 · 0{i+1}</strong><small>{state}</small>
 <small>{state==='Online'?Math.min(100,rate/healthy).toFixed(1)+' req/s':'—'}</small>
 </div>)}</div></div>
}
export default function ScalingLab({close}){
 const ref=useRef()
 const [scene,go]=useState(0),[playing,play]=useState(true),[manual,edit]=useState(null)
 const [rate,failed,caption]=manual||scenes[scene]
 const [auto,scale]=useState(true),[online,setOnline]=useState([0])
 const wanted=auto?Math.min(4,Math.ceil(rate/75)):1
 const target=auto?ids.filter(i=>!failed||i!==0).slice(0,wanted):[0]
 const key=target.join(',')
 const states=ids.map(i=>failed&&i===0?'Failed':online.includes(i)?'Online':target.includes(i)?'Starting':'Idle')
 const healthy=states.filter(s=>s==='Online').length
 const billed=states.filter(s=>s!=='Idle').length
 const lost=Math.max(0,rate-healthy*100)
 useEffect(()=>{ref.current.showModal()},[])
 useEffect(()=>{
  const timer=setTimeout(()=>setOnline(key.split(',').map(Number)),1800)
  return ()=>clearTimeout(timer)
 },[key])
 useEffect(()=>{
  if(!playing)return
  const timer=setTimeout(()=>scene===4?play(false):go(scene+1),6200)
  return ()=>clearTimeout(timer)
 },[scene,playing])
 function customize(r,f){play(false);edit([r,f])}
 function restart(){edit(null);scale(true);go(0);setOnline([0]);play(true)}
 return <dialog className="lab" aria-labelledby="labTitle" ref={ref} onCancel={close}>
 <div className="labHead"><div><small>CLOUDVERSE　/　INTERACTIVE LAB</small><h2 id="labTitle">Auto Scaling & failover</h2></div><button aria-label="Close lab" onClick={close}><X/></button></div>
 <div className="labGrid"><NetworkStage {...{states,rate,healthy}}/>
 <div className="tuning">
 <div className="flex justify-between items-center"><strong>Traffic</strong><b>{rate} req/s</b></div>
 <input aria-label="Requests per second" type="range" min="5" max="400" step="5" value={rate} onChange={e=>customize(+e.target.value,failed)}/>
 <div className="flex justify-between"><small>5</small><small>400</small></div>
 <button aria-pressed={auto} onClick={()=>{customize(rate,failed);scale(!auto)}}><ShieldCheck/>Auto Scaling {auto?'on':'off'}</button>
 <button onClick={()=>customize(rate,!failed)}><Power/>{failed?'Restore server 01':'Fail server 01'}</button>
 <div className="stats">
 {Object.entries({'Healthy':healthy+' / 4','CPU per server':healthy?Math.min(100,Math.round(rate/healthy))+'%':'—','Dropped / sec':lost,'Compute / hr':'$'+(billed*.04).toFixed(2)}).map(([k,v])=><div key={k}><small>{k}</small><strong style={{color:k==='Dropped / sec'&&lost?'#ff889a':''}}>{v}</strong></div>)}
 </div>
 <small>Illustrative rate of $0.04 per provisioned server per hour, including failed servers.</small>
 </div></div>
 <div className="lesson" role="status"><b>{manual?'Manual experiment':'Step '+(scene+1)+' of 5'}</b>
 <div>{caption||(lost?'Capacity exceeded. Requests are being dropped. Restore a server, enable scaling or reduce traffic.':auto?'The group targets 75% CPU. New servers take 1.8 seconds to join.':'One server is provisioned. Increase traffic above 100 requests per second to see overload.')}</div></div>
 <div className="labFoot">
 <button onClick={restart}><RotateCcw/>Restart demo</button>
 {!manual&&<button onClick={()=>!playing&&scene===4?restart():play(!playing)}>{playing?<Pause/>:<Play/>}{playing?'Pause':scene===4?'Play again':'Resume'}</button>}
 <small>Independent simulation · Your instance stays unchanged</small>
 </div></dialog>
}
