// Requests terminate here in memory. No external fetch or AWS connection.
export async function serve(request,volume){
 const {pathname}=new URL(request.url)
 if(!volume.release)return Response.json({message:'Deploy a site before requesting it.'},{status:404})
 if(pathname==='/health')return Response.json({status:'healthy',version:volume.release.version})
 if(pathname!=='/')return Response.json({message:'Page not found. Try / or /health.'},{status:404})
 if(request.method==='POST'){
  const {text}=await request.json()
  if(!text?.trim()||text.length>60)return Response.json({message:'Invalid task.'},{status:400})
  volume.tasks.push({id:volume.nextId++,text:text.trim()})
 }
 if(request.method==='DELETE'){
  const {id}=await request.json()
  volume.tasks=volume.tasks.filter(task=>task.id!==id)
 }
 return Response.json({...volume.release,tasks:volume.tasks},{status:request.method==='POST'?201:200})
}
