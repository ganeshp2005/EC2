import {useEffect,useState} from 'react'
import {actions} from '../utils/instanceTypes'
import {sample} from '../utils/generateMetrics'
export const duration=4000
const demo={name:'web-server-01',type:'t3.medium',status:'Running'}
const entry=(op,name,info='')=>({op,text:actions[op][3]+' '+name+' '+info,time:new Date().toLocaleTimeString()})
export default function useEC2Simulator(){
 const [vm,set]=useState(demo),[job,busy]=useState(null),[modal,show]=useState(null)
 const [history,log]=useState([entry('Launch',demo.name),entry('Create',demo.name,demo.type)])
 const [metrics,chart]=useState(()=>Array.from({length:26},(_,i)=>sample(false,Date.now()-(25-i)*2000)))
 const [load,boost]=useState(false)
 const [recent,remember]=useState(null)
 const running=vm.status==='Running'
 useEffect(()=>{
  if(!running||job)return
  const id=setInterval(()=>chart(m=>[...m.slice(-29),sample(load)]),2000)
  return ()=>clearInterval(id)
 },[running,job,load])
 useEffect(()=>{if(load){const id=setTimeout(()=>boost(false),12000);return ()=>clearTimeout(id)}},[load])
 function request(op){
  if(job)return
  let help
  if(op==='Reset')return show({op})
  if(op==='Create'&&vm.name)help=['Terminate the current instance to create another.','Terminate']
  else if(!vm.name&&op!=='Create')help=['Create an instance first.','Create']
  else if(op==='Launch'&&running)help=['Already running. Stop this instance before launching again.','Stop']
  else if(['Load','Stop','Reboot'].includes(op)&&!running)help=['Launch this instance first.','Launch']
  if(help||['Create','Terminate','Resize'].includes(op))return show({op,help})
  perform(op)
 }
 function perform(op,name=vm.name,type=vm.type){
  show(null)
  if(job)return
  if(op==='Load'){boost(true);log(h=>[entry(op,name),...h]);return}
  boost(false)
  if(op==='Reset'){remember(null);set({status:'Empty'});log([]);chart([]);return}
  remember({vm,op,type,name})
  busy({op,type,name,start:performance.now()})
  setTimeout(()=>{
   const active=['Launch','Reboot'].includes(op)
   set(op==='Terminate'?{status:'Terminated'}:{name,type,status:active?'Running':'Stopped'})
   if(op==='Terminate'||op==='Create')chart([])
   if(active)chart(m=>[...m.slice(-29),sample()])
   const stopped=op==='Resize'&&running?[entry('Stop',name)]:[]
   log(h=>[entry(op,name,op==='Resize'?vm.type+' → '+type:op==='Create'?type:''),...stopped,...h])
   busy(null)
  },duration)
 }
 function record(text){log(h=>[{op:'Environment',text:vm.name+' · '+text,time:new Date().toLocaleTimeString()},...h])}
 return {vm,job,running,modal,show,request,perform,history,clear:()=>log([]),metrics,load,recent,record}
}
