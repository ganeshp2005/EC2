import {Presentation,PanelsTopLeft} from 'lucide-react'
import Environment from './Environment'
import {useState} from 'react'
import ScalingLab from './ScalingLab'
export default function Hero({vm,job,request,record,running}){
 const [open,setOpen]=useState(false)
 const [environment,show]=useState(false)
 return <div className="hero flex justify-between items-center">
 <div><h1>Amazon EC2 <span>Simulator</span></h1><p>Build, manage, and monitor your virtual cloud infrastructure.</p></div>
 <div className="envButtons">
 <button disabled={!!job} onClick={()=>vm.name?show(true):request('Create')}><PanelsTopLeft/>Environment</button>
 <button className="primary" disabled={!!job} onClick={()=>setOpen(true)}><Presentation/>Run scaling demo</button>
 </div>
 {vm.name&&<Environment open={environment} close={()=>show(false)} {...{vm,running,request,record}}/>}
 {open&&<ScalingLab close={()=>setOpen(false)}/>}
 </div>
}
