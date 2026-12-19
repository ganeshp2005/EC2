import {Cloud,LayoutDashboard,Activity,History,RotateCcw} from 'lucide-react'
import {useState,useEffect} from 'react'
export default function Navbar({request,job}){
 const [current,set]=useState('Overview')
 useEffect(()=>{
  const scroll=()=>set(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?'Activity':document.querySelector('#Monitoring').getBoundingClientRect().top<140?'Monitoring':'Overview')
  window.addEventListener('scroll',scroll);return ()=>window.removeEventListener('scroll',scroll)
 },[])
 return <header><nav className="wrap flex items-center justify-between"><a className="brand" href="#Overview"><i><Cloud size={27}/></i>Cloud<span>Verse</span></a>
 <div className="links">{Object.entries({Overview:LayoutDashboard,Monitoring:Activity,Activity:History}).map(([name,Icon])=><a key={name} href={'#'+name} className={current===name?'selected':''}><Icon/>{name}</a>)}</div>
 <button disabled={!!job} onClick={()=>request('Reset')}><RotateCcw/>Reset simulation</button></nav></header>
}
