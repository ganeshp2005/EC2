import {History} from 'lucide-react'
import {actions} from '../utils/instanceTypes'
export default function ActivityHistory({history,clear}){return <section id="Activity"><h2><History/>Activity history<button className="ml-auto" disabled={!history.length} onClick={clear}>Clear history</button></h2><article>{history.length?history.map(({op,text,time},i)=>{const [Icon,color]=actions[op];return <div key={i} className="row"><Icon style={{color}}/>{text}<time className="ml-auto">{time}</time></div>}):'No activity yet.'}</article></section>}
