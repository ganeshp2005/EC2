import {types} from './instanceTypes'
const colors={cloud:'#7345ed',ec2:'#6536db',disk:'#008576',watch:'#cd268c',web:'#1367e2'}
const step=(from,to,text)=>[from,to,colors[to],text]
export function explain(mode,vm,job){
 const monitor=step('ec2','watch','CloudWatch receives CPU and network metrics from EC2.')
 const request=step('cloud','web','A browser sends a request to the web server hosted on EC2.')
 const boot=step('disk','ec2','EC2 reads the operating system from the EBS boot volume.')
 switch(mode){
 case 'Create':return [
 step('cloud','ec2','Allocate a virtual machine of type '+job.type+'.'),
 step('ec2','ec2','Configure 2 virtual CPUs and '+types[job.type]+' GiB of memory.'),
 step('ec2','disk','Attach a 20 GiB boot volume. Launch to start the machine.')]
 case 'Launch':return [boot,step('ec2','web','The operating system starts the web service.'),monitor]
 case 'Resize':return [
 step('web','ec2',vm.status==='Running'?'Stop the instance before changing its capacity.':'The instance is stopped and ready to resize.'),
 step('ec2','ec2',vm.type+' → '+job.type+'. Memory changes from '+types[vm.type]+' to '+types[job.type]+' GiB.'),
 step('ec2','disk','The boot volume stays attached. Launch to use the new capacity.')]
 case 'Stop':return [
 step('web','ec2','The web service stops accepting requests.'),
 step('ec2','ec2','The operating system shuts down and network traffic stops.'),
 step('disk','disk','EBS retains your files while the instance is stopped.')]
 case 'Reboot':return [
 step('web','ec2','The web service pauses as the operating system restarts.'),
 boot,step('ec2','web','The web service comes back online with the same capacity.')]
 case 'Terminate':return [
 step('cloud','ec2','AWS receives the request to terminate this instance.'),
 step('ec2','ec2','Release the virtual CPUs and memory.'),
 step('ec2','disk','This simulation deletes the boot volume and its files.')]
 case 'Load':return [step('cloud','web','A burst of requests reaches the web server.'),step('web','ec2','Processing more requests raises CPU use and network traffic.'),monitor]
 case 'Live':return [request,step('ec2','disk','The server reads a requested file from its EBS volume.'),step('web','cloud','The web server sends the file back to the browser.'),monitor]
 case 'Stopped':return [step('disk','disk','EBS keeps your files. Choose Launch to boot the instance.')]
 default:return [step('ec2','ec2','Choose Create to configure a new virtual machine.')]
 }
}
