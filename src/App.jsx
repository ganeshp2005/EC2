import useSimulator from './hooks/useEC2Simulator'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import InstanceDetails from './components/InstanceDetails'
import InstanceControls from './components/InstanceControls'
import InstanceModal from './components/InstanceModal'
import {lazy,Suspense} from 'react'
const PerformanceMonitor=lazy(()=>import('./components/PerformanceMonitor'))
import ActivityHistory from './components/ActivityHistory'
import Footer from './components/Footer'
import CloudArchitecture from './components/CloudArchitecture'
import CursorEffects from './components/CursorEffects'
import ScrollAnimations from './components/ScrollAnimations'
export default function App(){
 const s=useSimulator()
 return <div id="Overview"><Navbar {...s}/><ScrollAnimations/><CursorEffects/>
 <main className="wrap"><Hero {...s}/><div className="dashboard"><CloudArchitecture {...s}/><InstanceDetails {...s}/></div>
 <InstanceControls {...s}/><Suspense fallback={<section id="Monitoring">Loading charts…</section>}><PerformanceMonitor {...s}/></Suspense><ActivityHistory {...s}/><Footer/></main>
 {s.modal&&<InstanceModal key={s.modal.op} {...s}/>}</div>
}
