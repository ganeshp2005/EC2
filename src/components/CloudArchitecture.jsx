import {useEffect,useRef,useState} from 'react'
import {Layers,Maximize2,Minimize2} from 'lucide-react'
import {types} from '../utils/instanceTypes'
import {duration} from '../hooks/useEC2Simulator'
import {explain} from '../utils/explain'

const modules=type=>Object.keys(types).indexOf(type)+2
const clamp=x=>Math.max(0,Math.min(1,x))
export default function CloudArchitecture({vm:current,load,job:active,recent,metrics}){
 const latest=useRef()
 useEffect(()=>{latest.current=metrics.at(-1)},[metrics])
 const [review,reviewAt]=useState(null)
 const job=active||(!load&&review?.source===recent?review:null)
 const vm=job?.source?job.source.vm:current
 const running=vm.status==='Running'
 const mode=job?.op||(load?'Load':running?'Live':vm.name?'Stopped':'Empty')
 const steps=explain(mode,vm,job)
 const [index,select]=useState(0)
 const step=Math.min(index,steps.length-1)
 useEffect(()=>{reviewAt(null)},[active,load,recent])
 const canvas=useRef(),[big,expand]=useState(false)
 useEffect(()=>{
 const element=canvas.current
 const c=element.getContext('2d')
 if(job||load)canvas.current.parentElement.scrollIntoView({block:'center'})
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame,flow=0,last=performance.now(),start=last,previous=-1,timer
 let visible=false,paused=true,scale=1
 function schedule(now){
  if(paused)return
  if(now-last>=32)draw(now)
  else frame=requestAnimationFrame(schedule)
 }
 function resume(){
  const hidden=!visible||document.hidden||!!document.querySelector('dialog[open]')
  if(hidden===paused)return
  paused=hidden
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  if(!paused){
   last=performance.now()
   draw(last)
  }
 }
 function resize(){
  const width=Math.min(1520,Math.max(608,Math.round(element.clientWidth*Math.min(devicePixelRatio,1.5))))
  if(element.width===width&&scale===width/760)return
  scale=width/760
  element.width=width
  element.height=Math.round(400*scale)
 }
 function draw(now){
 const t=reduce?0:now/1000,p=job?clamp((now-job.start)/(job.source?10500:duration)):0,op=job?.op
 const phase=job?p*steps.length:(Math.max(0,now-start)/3000)%steps.length
 const n=Math.min(steps.length-1,Math.floor(phase))
 if(n!==previous){previous=n;select(n)}
 const power=op==='Launch'?p:op==='Reboot'?clamp(Math.abs(p-.5)*3-.45):running?job?clamp(1-p*2):1:0
 flow+=reduce?0:(now-last)*power*(load?.0016:.00048)
 last=now
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,760,401)
 function paint(fill,stroke,w=1){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function path(points,fill,stroke,w){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 if(fill)c.closePath()
 paint(fill,stroke,w)
 }
 function dot(x,y,r,color,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,7);paint(color)}
 function rect(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);paint(color)}
 function grad(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function label(x,y,s,color='#393863'){
 c.font='bold 15px Arial';c.textAlign='center'
 let w=c.measureText(s).width+24
 rect(x-w/2,y-16,w,26,12,'#ffffffed');c.fillStyle=color;c.fillText(s,x,y+2)
 }
 c.lineCap='round';c.lineJoin='round'
 const violet='#7744ff',blue='#228afa',pink='#ec49ae',mint='#0bbda9'
 for(let i=0;i<50;i++)dot(20+i*167%720,35+(i*71-t*8%320+320)%320,1.5+Math.sin(t+i),[violet,blue,pink,mint][i%4]+'66')
 function wire(points,color){
 path(points,null,color+'35',8);path(points,null,color+'85',2)
 c.save();c.globalAlpha=power
 c.setLineDash([5,9]);c.lineDashOffset=-flow*70;path(points,null,color,3);c.setLineDash([])
 for(let i=0;i<points.length-1;i++){
 let [x,y]=points[i],[a,b]=points[i+1],u=flow%1
 dot(x+(a-x)*u,y+(b-y)*u,5,color);dot(x+(a-x)*u,y+(b-y)*u,2.5,'white')
 }
 c.restore()
 }
 wire([[380,80],[247,80],[127,154],[127,212]],blue)
 wire([[380,80],[513,80],[633,154],[633,212]],pink)
 wire([[380,75],[380,246]],violet)
 wire([[127,212],[230,266],[290,234],[380,246]],blue)
 wire([[380,246],[470,234],[530,266],[633,212]],pink)
 wire([[380,246],[303,288],[393,339],[510,339],[558,311]],mint)
 function slab(x,y,w,h,d,top,left,right){
 const a=[x-w,y],b=[x,y+h],f=[x+w,y]
 path([a,b,[x,y+h+d],[x-w,y+d]],left,left,1.5)
 path([b,f,[x+w,y+d],[x,y+h+d]],right,right,1.5)
 path([a,[x,y-h],f,b],top,'#ffffffac',1.6)
 }
 function platform(x,y,w,color){
 c.save()
 dot(x,y+24,w*.96,color+'1c',w*.44)
 slab(x,y+9,w,w*.44,10,color,color,'#464692')
 c.restore()
 slab(x,y+5,w,w*.44,7,'white',color,'#8581ef')
 slab(x,y,w,w*.44,7,grad(y-44,90,'#fff','#dfdeff'),'#bbbdfc','#a2a9ee')
 for(let k=0;k<4;k++){
 const a=x-w*.74+k*8,b=y+2+k*3.5
 path([[a,b],[a+18,b-9],[a+18,b-15]],null,color+'70',1.3);dot(a,b,2,color)
 }
 }
 const bob=Math.sin(t*2)*4
 // A projected energy field connects the compute platform to the cloud.
 c.save()
 c.globalAlpha=power
 path([[346,84],[414,84],[461,224],[299,224]],grad(84,140,'#8849fe04','#6b4fff44'))
 for(let i=0;i<3;i++){
 const z=(flow*.64+i/3)%1
 c.beginPath();c.ellipse(380,95+z*115,25+45*z,7+10*z,0,0,Math.PI*2)
 paint(null,'#875fff65',1.5)
 }
 c.restore()
 c.save();c.translate(380,66+bob)
 c.shadowColor='#6854e54a';c.shadowBlur=8;c.shadowOffsetY=6
 const cloud=new Path2D('M-62 36 C-110 35 -105 -25 -63 -23 C-53 -64 10 -68 24 -34 C45 -41 63 -28 65 -9 C103 -8 105 36 69 36 Z')
 c.translate(4,8);c.fillStyle='#a49aff';c.fill(cloud);c.shadowBlur=c.shadowOffsetY=0;c.translate(-4,-8)
 c.fillStyle=grad(-40,80,'white','#e8ecff');c.fill(cloud);c.strokeStyle='white';c.lineWidth=3;c.stroke(cloud)
 c.fillStyle='#252748';c.font='bold 39px Arial';c.textAlign='center';c.fillText('aws',0,8)
 c.beginPath();c.moveTo(-32,13);c.quadraticCurveTo(0,29,34,12);paint(null,'#ff9900',4)
 path([[27,11],[39,8],[35,20]],'#ff9900');c.restore()
 function screen(x,side,color,title){
 const y=204+side*bob
 platform(x,y,89,color)
 c.save();c.translate(x,y);c.transform(1,side*.24,0,1,0,0)
 rect(-26,-5,52,9,4,'#737bc2');rect(-8,-29,16,26,3,'#a0a5e6')
 rect(-55,-99,111,80,7,'#716aca');rect(-58,-102,111,80,7,'#252655')
 rect(-53,-97,101,67,4,side===1?'#f4f7ff':'#141541')
 c.globalAlpha=.25+.75*power
 if(side===1){
 rect(-53,-97,101,12,3,blue)
 for(let i=0;i<3;i++)dot(-46+i*6,-91,1.7,'white')
 rect(-46,-79,86,20,3,grad(-79,20,'#8973ff',blue))
 for(let i=0;i<3;i++){rect(-45+i*30,-54,25,11,2,['#88ddff','#b6aeff','#ffb981'][i]);rect(-45+i*30,-40,24,3,1,'#bbc5ea')}
 }else{
 for(let i=0;i<11;i++){let h=12+8*Math.sin(i+flow*5);rect(-46+8*i,-36-h,5,h,2,violet)}
 path(Array.from({length:13},(_,i)=>[-46+7.3*i,-69+Math.sin(i*2+flow*4)*9-i]),null,'#ff61bb',3)
 }
 c.restore();label(side===1?x:x+24,y+87,title)
 }
 screen(123,1,blue,'Web Server');screen(637,-1,pink,'CloudWatch')
 if(power&&latest.current){
 label(120,54,latest.current.Network+' Mbps',blue)
 label(640,54,'CPU '+latest.current.CPU+'%',pink)
 }
 c.save()
 c.globalAlpha=power
 c.shadowColor=violet
 for(let i=0;i<2;i++){
 const angle=flow*2+i*Math.PI
 c.beginPath();c.ellipse(380,237,134,64,0,angle,angle+2.2)
 paint(null,i?blue:violet,2)
 dot(380+134*Math.cos(angle+2.2),237+64*Math.sin(angle+2.2),5,i?blue:violet)
 }
 c.restore()
 platform(380,232,112,violet)
 const from=vm.name?modules(vm.type):0,to=op==='Terminate'?0:job?modules(job.type):from
 for(let i=0;i<Math.max(from,to);i++){
 const change=clamp((p-.25)*2.15)
 const stage=clamp((reduce?Math.round(change):change)*(Math.abs(to-from)+1)-(i-Math.min(from,to)))
 const visible=i<Math.min(from,to)?1:to>from?stage:clamp((1-(reduce?Math.round(change):change))*(from-to+1)-(i-to))
 c.save();c.globalAlpha=visible
 let y=215-i*19-(1-visible)*105
 slab(380,y,69,29,15,grad(y-30,60,'#a99aff',violet),'#4635ac','#272468')
 for(let j=0;j<5;j++){
 const x=321+j*6,b=y+11+j*2.5
 if(power)dot(x,b,3.6,'#34ffba33')
 dot(x,b,2,power?'rgba(62,255,183,'+power*(.85+.15*Math.sin(t*5+j))+')':'#9085cd')
 }
 path([[392,y+31],[436,y+12]],null,'#8985ef',3)
 c.globalAlpha=visible*power
 const offset=(flow+i*.16)%1
 path([[392,y+31],[392+44*offset,y+31-19*offset]],null,'#61f6ff',3)
 if(i===Math.max(from,to)-1){
 c.shadowColor='#a7ffff'
 for(let j=-2;j<=2;j++){
 path([[360+j*5,y-8+j*2],[370+j*5,y-12+j*2]],null,'#c8c3ff',2)
 path([[390+j*5,y+12+j*2],[400+j*5,y+8+j*2]],null,'#c8c3ff',2)
 }
 slab(380,y-4,23,10,4,'#2d236b','#7761f2','#4328a4')
 path([[380,y-10],[394,y-4],[380,y+2],[366,y-4]],'#82fbff')
 }
 c.restore()
 }
 label(380,318,from||to?'Amazon EC2':'EC2 platform',violet)
 platform(559,317,57,mint)
 if(vm.name||op==='Create')for(let i=0;i<3;i++){
 let y=303-i*14
 rect(526,y,66,14,1,grad(y,14,'#14c4bf','#078fae'));dot(559,y+13,33,'#078fae',10)
 dot(559,y,33,'#8cfff0',10);dot(559,y,30,'#47ded3',8);dot(580,y+15,2,power?'white':'#729896')
 }
 label(559,387,vm.name||op==='Create'?'EBS Storage':'No volume')
 if(job&&!reduce){
 for(let i=0;i<42;i++){
 c.globalAlpha=Math.sin(p*Math.PI)
 dot(380+Math.sin(i*51)*(50+p*90),225+Math.cos(i*51)*80-p*80,1+i%3,[pink,violet,blue][i%3])
 }
 c.globalAlpha=1
 if(op==='Launch'){
 let y=254-340*p*p
 for(let i=0;i<28;i++)dot(450+Math.sin(i*6+t)*i,y+30+i*3,5+i*.45,'#ffffffab')
 c.save();c.translate(450,y);path([[-14,15],[0,58],[14,15]],'#ff962a');path([[-25,30],[0,-15],[25,30]],pink)
 dot(0,0,14,'white',33);path([[-12,-16],[0,-40],[12,-16]],'#ff4362');dot(0,-3,9,blue);c.restore()
 }
 if(op==='Stop'||op==='Reboot'){
 c.save();c.translate(380,190);c.rotate(op==='Reboot'?p*13:0)
 dot(0,0,42,'#28205acc');c.beginPath();c.arc(0,0,26,-1,4.1);paint(null,'white',5)
 if(op==='Stop')path([[0,-32],[0,-6]],null,'white',5)
 else path([[-22,-27],[-6,-24],[-16,-11]],'white')
 c.restore()
 }
 }
 // Trace the current explanation directly on the architecture.
 const nodes={cloud:[380,64,105,59],ec2:[380,200,90,79],web:[123,170,92,91],disk:[559,310,67,52],watch:[637,170,92,91]}
 const [a,b,color]=steps[n]
 const [x,y,rx,ry]=nodes[b]
 const routes={
 'cloud-web':[[288,80],[247,80],[164,131]],
 'cloud-ec2':[[380,101],[380,158]],
 'web-ec2':[[173,236],[230,266],[290,234],[312,237]],
 'ec2-watch':[[450,237],[470,234],[530,266],[589,235]],
 'ec2-disk':[[330,270],[303,288],[393,339],[510,339],[535,325]]
 }
 const route=routes[a+'-'+b]||routes[b+'-'+a]?.reverse()
 const cycles=load?5:job&&!job.source?1:2
 const u=reduce?1:((phase-n)*cycles)%1
 c.save()
 c.shadowColor=color
 if(route&&!reduce){
 const lengths=route.slice(1).map(([px,py],i)=>Math.hypot(px-route[i][0],py-route[i][1]))
 const total=lengths.reduce((sum,d)=>sum+d,0)
 for(let j=12;j>=0;j--){
 let distance=(u*1.32-j*.024)*total
 if(distance<0||distance>total)continue
 let i=0
 while(i<lengths.length-1&&distance>lengths[i])distance-=lengths[i++]
 const [ax,ay]=route[i],[bx,by]=route[i+1]
 const px=ax+(bx-ax)*distance/lengths[i],py=ay+(by-ay)*distance/lengths[i]
 c.globalAlpha=1-j/13
 dot(px,py,8-j*.55,color)
 if(!j){dot(px,py,14,color+'40');dot(px,py,4.5,'white')}
 }
 }
 const pulse=route?clamp((u-.72)/.28):u
 c.globalAlpha=reduce?.5:(1-pulse)*.65
 c.beginPath();c.ellipse(x,y,rx*(.8+pulse*.35),ry*(.8+pulse*.35),0,0,Math.PI*2)
 paint(color+'28',color,2)
 c.restore()
 if(job?.source&&p===1){reviewAt(null);return}
 if(!reduce)frame=requestAnimationFrame(schedule)
 else timer=setTimeout(()=>draw(performance.now()),job?250:1000)
 }
 const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()})
 const dialogs=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(node=>node.nodeName==='DIALOG')))resume()
 })
 const sizing=new ResizeObserver(resize)
 resize()
 viewport.observe(element)
 sizing.observe(element)
 dialogs.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true})
 document.addEventListener('visibilitychange',resume)
 return ()=>{
  paused=true
  viewport.disconnect();dialogs.disconnect();sizing.disconnect()
  document.removeEventListener('visibilitychange',resume)
  cancelAnimationFrame(frame);clearTimeout(timer)
 }
 },[vm,job,load,running])
 return <article className={'scene '+(big?'big':'')} onKeyDown={e=>e.key==='Escape'&&expand(false)}><h2><Layers/>Cloud architecture<button className="ml-auto" aria-label={big?'Collapse':'Expand'} onClick={()=>expand(!big)}>{big?<Minimize2/>:<Maximize2/>}</button></h2>
 <canvas width="1520" height="800" ref={canvas} aria-label="AWS network with EC2, web server, storage and monitoring"/>
 <div className={'guide '+(job?'progress':'')} style={{'--accent':steps[step][2]}}>
 <div className="flex items-center gap-2"><b>{job?.source?'Replay · ':''}{mode==='Live'?'Request flow':mode} · {step+1}/{steps.length}</b>
 {steps.map((s,i)=><span key={i} style={{background:i===step?s[2]:'#dcdff2'}}/>)}
 {recent&&!active&&!load&&<button className="ml-auto" onClick={()=>reviewAt(job?null:{...recent,source:recent,start:performance.now()})}>{job?'Exit replay':'Replay '+recent.op}</button>}</div>
 <div key={mode+step} className="caption" role="status">{steps[step][3]}</div>
 </div></article>
}
