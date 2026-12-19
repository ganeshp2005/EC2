export function sample(load=false,time=Date.now()){
 const random=(base,range)=>Math.round(base+Math.random()*range)
 return {time:new Date(time).toLocaleTimeString(),CPU:load?random(78,21):random(16,32),Memory:load?random(62,22):random(38,16),Network:load?random(65,32):random(6,26)}
}
