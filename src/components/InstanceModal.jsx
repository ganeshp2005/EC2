import {useRef,useEffect,useState} from 'react'
import {types} from '../utils/instanceTypes'
export default function InstanceModal({modal:{op,help},vm,running,show,request,perform}){
 const ref=useRef(),[name,set]=useState(''),[type,choose]=useState(op==='Resize'?(vm.type==='t3.large'?'t3.medium':Object.keys(types)[Object.keys(types).indexOf(vm.type)+1]):'t3.micro')
 useEffect(()=>{ref.current.showModal()},[])
 const create=op==='Create',resize=op==='Resize'
 return <dialog ref={ref} aria-labelledby="title" onCancel={()=>show(null)}><form onSubmit={e=>{e.preventDefault();if(help){show(null);request(help[1])}else perform(op,create?name.trim():vm.name,type)}}>
 <h2 id="title">{op} {op==='Reset'?'simulation':'instance'}</h2>
 {help?<p>{help[0]}</p>:<>
 {create&&<label>Instance name<input autoFocus required maxLength={32} pattern="[A-Za-z0-9][A-Za-z0-9_ .\-]{0,31}" title="Start with a letter or number. Use letters, numbers, spaces, dots, underscores or hyphens." value={name} onChange={e=>set(e.target.value)}/></label>}
 {resize&&<p>Current · {vm.type} · 2 vCPUs · {types[vm.type]} GiB</p>}
 {(resize||create)&&<label>New instance type<select value={type} onChange={e=>choose(e.target.value)}>{Object.entries(types).map(([k,v])=><option key={k} value={k} disabled={resize&&k===vm.type}>{k} · 2 vCPUs · {v} GiB</option>)}</select></label>}
 {resize&&running&&<p>Resizing will stop {vm.name}. Launch again when ready.</p>}
 {op==='Reset'&&<p>Remove the instance and clear all metrics and history?</p>}
 {op==='Terminate'&&<p>Permanently remove {vm.name} and its simulated storage?</p>}</>}
 <div className="flex justify-end gap-3 mt-6"><button type="button" onClick={()=>show(null)}>Cancel</button><button className="primary">{help?help[1]:running&&resize?'Stop and resize':op}</button></div>
 </form></dialog>
}
