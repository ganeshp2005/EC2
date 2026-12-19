import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
const p=await b.newPage()
await p.addInitScript(()=>{
window.framesDrawn=0
const old=CanvasRenderingContext2D.prototype.clearRect
CanvasRenderingContext2D.prototype.clearRect=function(...args){window.framesDrawn++;return old.apply(this,args)}
})
await p.goto(process.env.URL||'http://127.0.0.1:5173')
await p.waitForSelector('canvas')
const measure=()=>p.evaluate(async()=>{
await new Promise(r=>setTimeout(r,700))
let last=performance.now(),start=last,dt=[]
window.framesDrawn=0
await new Promise(resolve=>requestAnimationFrame(function tick(t){dt.push(t-last);last=t;if(t-start<2500)requestAnimationFrame(tick);else resolve()}))
return {draws:window.framesDrawn,frames:dt.length,ms:last-start,slow:dt.filter(d=>d>50).length}
})
async function check(label,visible){
 const result=await measure()
 console.log(label,result)
 assert.equal(result.draws>0,visible,label)
}
await check('visible',true)
await p.getByText('Environment',{exact:true}).click()
await check('dialog',false)
await p.keyboard.press('Escape')
await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
await check('scrolled',false)
await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
await check('resumed',true)
}finally{await b.close()}
