import {actions} from '../utils/instanceTypes'
export default function InstanceControls({request,job}){return <article className="controls">{Object.entries(actions).slice(0,6).map(([op,[Icon,color]])=><button disabled={!!job} key={op} style={{'--tone':color}} onClick={()=>request(op)}><Icon/>{op}</button>)}</article>}
