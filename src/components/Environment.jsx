import {useEffect,useRef,useState} from 'react'
import {X,CloudUpload,Globe,ShieldCheck,Server,Database,RotateCcw,Send,Check,PanelsTopLeft} from 'lucide-react'
import {serve} from '../utils/virtualServer'
import './environment.css'

const nodes=[[Globe,'Browser'],[ShieldCheck,'Security group'],[Server,'EC2'],[Database,'EBS']]
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

export default function Environment({open,close,vm,running,request,record}){
 const dialog=useRef()
 const volume=useRef({release:null,tasks:[],nextId:1})
 const [versions,save]=useState([]),[version,select]=useState(0)
 const [title,rename]=useState('CloudVerse project board'),[theme,paint]=useState('Indigo')
 const [allowed,allow]=useState(true),[service,power]=useState(true)
 const [path,route]=useState('/'),[task,write]=useState('')
 const [stage,move]=useState(null),[result,render]=useState(null)
 const [trace,log]=useState([]),[stats,count]=useState({total:0,ok:0})
 const busy=stage!==null
 const online=running&&service
 useEffect(()=>{
  if(open)dialog.current.showModal()
  else dialog.current.close()
 },[open])
 function note(message){
  log(lines=>[new Date().toLocaleTimeString()+'  '+message,...lines].slice(0,30))
 }
 function update(message){render(null);note(message);record(message)}
 async function step(from,to,message){
  move({from,to,message})
  await wait(440)
 }
 async function deploy(release){
  render(null)
  await step(0,1,'Uploading the site through the management channel')
  await step(1,2,'Installing release v'+release.version+' on EC2')
  await step(2,3,'Saving files on the EBS volume')
  volume.current.release=release
  if(release.version>versions.length)save([...versions,release])
  select(release.version)
  rename(release.title);paint(release.theme)
  update('Active release v'+release.version+' · '+release.title)
  move(null)
 }
 async function send(method='GET',payload){
  const url=method==='GET'?path:'/'
  const req=new Request('http://web.cloudverse.test'+url,{method,body:payload?JSON.stringify(payload):undefined})
  note(method+' '+url)
  await step(0,1,'Checking the inbound HTTP rule on port 80')
  let data
  if(!allowed)data={message:'Blocked by security group. Allow HTTP to reach EC2.'}
  else{
   await step(1,2,'Connecting to the web service')
   if(!online)data={message:'Connection refused. Start the web service.'}
   else{
    await step(2,3,method==='GET'?'Reading the deployed application':'Writing changes to the EBS volume')
    const response=await serve(req,volume.current)
    data={...await response.json(),code:response.status,ok:response.ok}
    await step(3,2,'Preparing the response on EC2')
    if(response.ok&&method==='POST')write('')
   }
   await step(2,1,'Returning the result through the network')
  }
  await step(1,0,'Updating the browser')
  const outcome=data.code?'HTTP '+data.code:data.message
  count(s=>({total:s.total+1,ok:s.ok+Number(!!data.ok)}))
  update(method+' '+url+' · '+outcome)
  render(data)
  move(null)
 }
 return <dialog ref={dialog} className="env" aria-labelledby="envTitle" onCancel={e=>busy?e.preventDefault():close()}>
 <div className="envTop"><h2 id="envTitle"><PanelsTopLeft/>Application environment</h2>
 <button disabled={busy} aria-label="Close environment" onClick={close}><X/></button></div>
 <div className="envMeta">{vm.name} · {vm.type} · {vm.status} · Local simulation</div>
 {!running?<div className="envStart"><Server size={54}/><h2>Your instance is stopped</h2>
 <p>Launch it, then reopen Environment. Saved releases and tasks stay on this instance during stops.</p>
 <button className="primary" onClick={()=>{close();request('Launch')}}>Launch instance</button></div>:<>
 <div className="envMap">
 {nodes.map(([Icon,name],i)=><div key={name} className={'envNode '+(stage?.to===i?'lit ':'')+((i===1&&!allowed||i===2&&!online)?'denied':'')}>
 <div><Icon size={26}/></div><strong>{name}</strong><small>{[stats.total+' requests',allowed?'HTTP allowed':'HTTP blocked',online?'Service online':'Service off','20 GiB · v'+version][i]}</small>
 {i<3&&<span className="cable">{stage&&Math.min(stage.from,stage.to)===i&&<b key={stage.message} className={stage.from>stage.to?'back':''}/>}</span>}
 </div>)}
 </div>
 <div role="status" className="envStatus">{stage?.message||(!version?'Deploy your task board, then send a request to open it.':result?.message||(!allowed?'HTTP is blocked. Send a request to test the rule.':!service?'Web service stopped.':result?.ok?'HTTP '+result.code+' · Request successful':'Release v'+version+' ready. Send a request to view it.'))}</div>
 <div className="envGrid">
 <fieldset disabled={busy}>
 <h3>1 · Deploy a website</h3>
 <label>Task board name<input maxLength={40} value={title} onChange={e=>rename(e.target.value)}/></label>
 <div className="palette">{['Indigo','Ocean','Rose'].map(color=><button key={color} className={color} aria-pressed={theme===color} onClick={()=>paint(color)}>{color}</button>)}</div>
 <div className="envActions"><button className="primary" disabled={!title.trim()} onClick={()=>deploy({title:title.trim(),theme,version:versions.length+1})}><CloudUpload/>Deploy v{versions.length+1}</button>
 <button disabled={version<2} onClick={()=>deploy(versions[version-2])}><RotateCcw/>Rollback</button></div>
 <h3>2 · Control access</h3>
 <div className="envActions"><button aria-pressed={allowed} onClick={()=>{allow(!allowed);update(allowed?'Blocked HTTP':'Allowed HTTP')}}>{allowed?'Block HTTP':'Allow HTTP'}</button>
 <button aria-pressed={service} onClick={()=>{power(!service);update(service?'Stopped service':'Started service')}}>{service?'Stop service':'Start service'}</button></div>
 </fieldset>
 <fieldset disabled={busy}>
 <h3>3 · Test the application</h3>
 <div className="envActions"><select aria-label="Request path" value={path} onChange={e=>{route(e.target.value);render(null)}}>
 {['/','/health','/missing'].map(p=><option key={p} value={p}>GET {p}</option>)}</select>
 <button className="primary" onClick={()=>send()}><Send/>Send request</button></div>
 <div className="miniBrowser"><div>● ● ●　 web.cloudverse.test{path}</div>
 {result?.tasks?<div className={'board '+result.theme}>
 <strong>{result.title} · v{result.version}</strong>
 <form onSubmit={e=>{e.preventDefault();if(task.trim()&&!busy)send('POST',{text:task})}}>
 <input aria-label="New task" placeholder="Add a project task" maxLength={60} value={task} onChange={e=>write(e.target.value)}/>
 <button disabled={!task.trim()}>Add</button></form>
 {result.tasks.map(item=><button className="task" key={item.id} onClick={()=>send('DELETE',{id:item.id})}><Check/>{item.text}</button>)}
 <small>Click a task to complete it.</small></div>:<div className="envBlank">{result?.status?JSON.stringify({status:result.status,version:result.version}):result?.message||'Your response will appear here.'}</div>}
 </div>
 </fieldset></div>
 <div className="envLog"><strong>Request log　·　{stats.ok} successful　/　{stats.total-stats.ok} failed</strong>
 {trace.length?trace.map((line,i)=><div key={i}>{line}</div>):<div>Waiting for deployment…</div>}</div>
 </>}
 </dialog>
}
