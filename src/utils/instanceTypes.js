import {Plus,Play,Expand,Square,RefreshCw,Trash2,Zap,RotateCcw} from 'lucide-react'
export const types={'t3.micro':1,'t3.small':2,'t3.medium':4,'t3.large':8}
export const actions={
 Create:[Plus,'#7145ed','Assembling server modules','Created'],
 Launch:[Play,'#059e76','Launching instance','Launched'],
 Resize:[Expand,'#2876ef','Resizing server modules','Resized'],
 Stop:[Square,'#e9870b','Powering down','Stopped'],
 Reboot:[RefreshCw,'#9950db','Restarting services','Rebooted'],
 Terminate:[Trash2,'#eb445d','Removing instance','Terminated'],
 Load:[Zap,'#7243ea','','Simulated load on'],
 Reset:[RotateCcw,'#59627a'],
 Environment:[Expand,'#008f9f']
}
