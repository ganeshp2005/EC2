import {AreaChart,Area,Tooltip,YAxis,CartesianGrid} from 'recharts'
import {Activity,Zap} from 'lucide-react'
import {motion} from 'framer-motion'
export default function PerformanceMonitor({metrics,job,running,load,request}){
 const live=running&&!job
 return <section id="Monitoring"><h2><Activity/>Performance monitoring<button className="primary ml-auto" disabled={!!job||load} onClick={()=>request('Load')}><Zap/>{load?'Load active':'Simulate load'}</button></h2>
 <p>Instance health · {live?'Healthy':'Offline'}　/　{live?'Live updates every 2s':'Monitoring paused'}</p>
 <div className="charts">{['CPU','Memory','Network'].map((key,i)=>{
 const color=['#7345f7','#0db79c','#3081fe'][i]
 return <motion.article className="tilt" key={key} initial={{opacity:0,y:15}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.1}}>
 {key}{i===2?' traffic':' utilization'}<strong style={{color}}>{live?metrics.at(-1)?.[key]??0:'—'} {i===2?'Mbps':'%'}</strong>
 <AreaChart width={320} height={120} style={{width:'100%',height:'auto'}} data={metrics}><defs><linearGradient id={key} x2="0" y2="1"><stop stopColor={color} stopOpacity=".4"/><stop offset="1" stopColor={color} stopOpacity=".02"/></linearGradient></defs><CartesianGrid vertical={false} stroke="#ededfa"/><YAxis hide domain={[0,100]}/><Tooltip labelFormatter={(_,p)=>p[0]?.payload.time}/><Area type="monotone" dataKey={key} stroke={color} strokeWidth={3} fill={'url(#'+key+')'} animationDuration={420} isAnimationActive={!matchMedia('(prefers-reduced-motion: reduce)').matches}/></AreaChart></motion.article>})}</div>
 <p>Real EC2 memory monitoring requires a configured CloudWatch Agent.</p></section>
}
