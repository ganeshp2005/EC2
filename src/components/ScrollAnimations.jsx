import {motion,useScroll,useReducedMotion} from 'framer-motion'
export default function ScrollAnimations(){
 const {scrollYProgress}=useScroll(),reduce=useReducedMotion()
 return <motion.div className="rainbow" style={{scaleX:reduce?1:scrollYProgress}}/>
}
