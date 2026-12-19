import {Server,Cpu,MemoryStick,HardDrive,Globe2,Wifi,Box} from 'lucide-react'
import {types} from '../utils/instanceTypes'
export default function InstanceDetails({vm,job,running}){
 const online=running&&!job
 return <article className="details tilt"><h2><Server/>Instance details<b role="status" className={'pill '+(online?'green':'')}>● {job?'Updating':vm.status}</b></h2>
 <div className="identity"><i><Box size={24}/></i><div>Instance name<strong>{vm.name||'No instance'}</strong></div></div>
 {[[Cpu,'Instance type',vm.type],[Server,'Virtual CPUs','2 vCPUs'],[MemoryStick,'Memory',types[vm.type]+' GiB'],[HardDrive,'EBS storage','20 GiB'],[Globe2,'Region','us-east-1'],[Wifi,'Network',online?'Connected':'Disconnected']].map(([Icon,label,value])=><div className="row" key={label}><Icon/>{label}<strong className={value==='Connected'?'online':''}>{vm.name?value:'—'}</strong></div>)}
 </article>
}
