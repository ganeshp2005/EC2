import {useEffect} from 'react'
export default function CursorEffects(){
 useEffect(()=>{
 if(!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return
 let last=0,previous
 function move(e){
 const {clientX:x,clientY:y}=e
 const target=e.target.closest('button,.tilt')
 if(previous&&previous!==target)previous.style.transform=''
 previous=target
 if(target){
 const r=target.getBoundingClientRect(),u=x-r.left,v=y-r.top,a=u/r.width-.5,b=v/r.height-.5
 target.style.setProperty('--x',u+'px');target.style.setProperty('--y',v+'px')
 target.style.transform=target.matches('button')?'translate('+a*7+'px,'+b*7+'px) scale(1.04)':'perspective(900px) rotateX('+(-4*b)+'deg) rotateY('+4*a+'deg)'
 }
 if(e.timeStamp-last<22)return
 last=e.timeStamp
 const spark=document.createElement('div')
 spark.className='spark';Object.assign(spark.style,{left:x+'px',top:y+'px',color:'hsl('+last/6+' 95% 68%)'})
 document.body.append(spark)
 spark.animate([{opacity:.65},{opacity:0,transform:'translateY(15px) scale(.1)'}],{duration:480}).onfinish=()=>spark.remove()
 }
 window.addEventListener('pointermove',move)
 return ()=>window.removeEventListener('pointermove',move)
 },[])
 return null
}
