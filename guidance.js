// Pilot aids. Deflection uses the pilot's current velocity, not just the camera axis.
const pilotAid={yaw:0,pitch:0,mx:0,my:0,thrust:V(),cruise:null,}
function clearAid(){
 Object.assign(pilotAid,{yaw:0,pitch:0,mx:0,my:0,cruise:null,route:null})
 pilotAid.thrust.set(0,0,0);align=false
}
function cancelCruise(){
 if(pilotAid.cruise){pilotAid.cruise=null;pilotAid.thrust.set(0,0,0);align=false}
}
function guideFlight(){
 if(pilotAid.cruise){cancelCruise();tell('Manual flight',.72);return}
 updateLock()
 if(!nav||cable&&cable.type!=='cell')return
 clearAid()
 pilotAid.cruise=nav;align=true;sfx('select')
}
function pointTo(b){
 let d=b.p.clone().sub(ship.p),dist=d.length()
 return {unit:d.normalize(),dist}
}
function angleStep(v,goal,rate,dt){return v+(goal-v)*(1-Math.exp(-rate*dt))}
function turnPilot(dt){
 const a=pilotAid,dx=down('ArrowLeft')-down('ArrowRight'),dy=down('ArrowUp')-down('ArrowDown')
 if(dx||dy){cancelCruise();align=false}
 if(a.cruise&&a.cruise!==nav)cancelCruise()
 if((a.cruise||align||keys.has('KeyF'))&&nav&&!dx&&!dy){
  const delta=pointTo(nav).unit,y=wrap(Math.atan2(-delta.x,-delta.z)-ship.yaw),p=Math.asin(clamp(delta.y,-1,1))-ship.pitch
  // Ramp up across a long slew and settle exponentially instead of snapping.
  a.yaw=angleStep(a.yaw,clamp(8*y,-3.85,3.85),25,dt)
  a.pitch=angleStep(a.pitch,clamp(8*p,-3,3),25,dt)
  ship.yaw+=clamp(a.yaw*dt,-Math.abs(y),Math.abs(y))
  ship.pitch+=clamp(a.pitch*dt,-Math.abs(p),Math.abs(p))
  a.mx=a.my=0
  if(Math.abs(y)+Math.abs(p)<.018){align=false;a.yaw=a.pitch=0}
 }else{
  a.yaw=angleStep(a.yaw,dx*1.83,dx?12:20,dt)
  a.pitch=angleStep(a.pitch,dy*1.47,dy?12:20,dt)
  const blend=1-Math.exp(-34*dt)
  ship.yaw+=a.yaw*dt+a.mx*blend;ship.pitch+=a.pitch*dt+a.my*blend
  a.mx*=1-blend;a.my*=1-blend
 }
 ship.pitch=clamp(ship.pitch,-1.56,1.56)
}
function stopRadius(b){
 return b.type==='gate'?0:b.type==='dock'?2.8:b.type==='socket'?4.6:Math.min(16,range()*.68)
}
function routeTo(b){
 const {unit,dist}=pointTo(b)
 const length=Math.max(0,dist-stopRadius(b))
 let obstacle=null,nearest=Infinity
 // Look for a clear tangent past the closest solid on the approach.
 for(let obj of bodies){
  if(obj===b||obj===cable||obj.dead||obj.ghost||obj.grab||obj.type==='proxy'||obj.stream)continue
  const v=obj.p.clone().sub(ship.p),ahead=v.dot(unit),margin=obj.r+2.1
  if(ahead<=0||ahead>length+1||ahead>=nearest)continue
  const side=v.addScaledVector(unit,-ahead)
  if(side.lengthSq()<margin*margin){nearest=ahead;obstacle={obj,side,margin}}
 }
 if(!obstacle)return {unit,length,divert:false}
 let {obj,side,margin}=obstacle
 if(side.lengthSq()<.001)side=V(0,-1,0).addScaledVector(unit,unit.y)
 if(side.lengthSq()<.001)side.set(1,0,0)
 const bypass=obj.p.clone().addScaledVector(side.normalize(),-margin-1.9).sub(ship.p)
 return {unit:bypass.normalize(),length,divert:true}
}
function pilotThrust(dt,fw,rt,up){
 const a=pilotAid,side=down('KeyD')-down('KeyA'),brake=down('Space')
 let request=V(side,down('KeyE')-down('KeyQ'),down('KeyW')-down('KeyS')).clampLength(0,1)
 if(request.lengthSq()||brake)cancelCruise()
 const auto=a.cruise
 let power=[0,.48,.78,1][ship.power]
 boosting=!!(!auto&&(down('ShiftLeft')||down('ShiftRight'))&&ship.fuel>0&&request.lengthSq()&&profile.gear[1])
 let braking=brake
 if(auto){
  const path=routeTo(nav),error=path.length,cos=fw.dot(pointTo(nav).unit)
  const limit=nav.type==='gate'?11.4:nav.type==='socket'?7.4:9.5
  let desired=path.unit.multiplyScalar(Math.min(limit,Math.sqrt(11*error),error*1.6))
  if(cos<.68||error<.6)braking=true
  else{
   const move=desired.clone().sub(ship.v).multiplyScalar(2.5).addScaledVector(desired,settings.assist?.44:.038)
   request.set(move.dot(rt),move.dot(up),move.dot(fw)).multiplyScalar(1/(9+profile.gear[1]*1.5)).clampLength(0,1)
  }
  if(error<.6&&ship.v.length()<.23&&cos>.993){cancelCruise();braking=true;align=true}
  power=1
 }
 if(braking||ship.fuel<=0)a.thrust.set(0,0,0)
 else a.thrust.lerp(request,1-Math.exp(-dt*(auto?20:request.lengthSq()?13:21)))
 if(a.thrust.lengthSq()<.000025)a.thrust.set(0,0,0)
 let thrust=fw.clone().multiplyScalar(a.thrust.z).addScaledVector(rt,a.thrust.x).addScaledVector(up,a.thrust.y)
 ship.thrust=thrust.length()*power*(boosting?1.9:1)
 if(ship.thrust){
  ship.v.addScaledVector(thrust.normalize(),dt*(9+profile.gear[1]*1.5)*ship.thrust)
  ship.fuel=Math.max(0,ship.fuel-dt*ship.thrust*(boosting?3.3:2.42))
 }
 ship.lean=angleStep(ship.lean,settings.motion?0:clamp(-a.thrust.x*.05+a.yaw*.015,-.085,.085),6.8,dt)
 ship.v.multiplyScalar(Math.exp(-dt*(braking?6.4:settings.assist?(request.lengthSq()||auto?.44:.89):.038)))
 if(braking&&ship.v.length()<.065)ship.v.set(0,0,0)
}
const amber='#ffac54',cyan='#6affed',white='#ebf6ff'
function projectPoint(p){
 const w=innerWidth,h=innerHeight
 const local=p.clone().sub(ship.p).applyQuaternion(camera.quaternion.clone().invert())
 const z=-local.z,f=h*.5/Math.tan(camera.fov*Math.PI/360)
 let x=local.x,y=-local.y
 if(z<=0&&Math.hypot(x,y)<.001)x=1
 const scale=(z>0?Math.min(f/z,w*.395/Math.max(.00001,Math.abs(x)),(y<0?h*.247:h*.26)/Math.max(.00001,Math.abs(y))):Math.min(w*.395/Math.max(.00001,Math.abs(x)),h*.245/Math.max(.00001,Math.abs(y))))
 return {x:x*scale,y:y*scale,edge:z<=0||scale<f/z-.001,f,z}
}
const guideCanvas=$('guide'),ink=guideCanvas.getContext('2d')
function chevron(x,y,angle,color,size=10,alpha=1){
 ink.save();ink.translate(x,y);ink.rotate(angle);ink.globalAlpha=alpha;ink.beginPath()
 ink.moveTo(-size*.82,-size);ink.lineTo(size*.44,0);ink.lineTo(-size*.82,size);ink.lineTo(-size*.14,size);ink.lineTo(size*1.12,0);ink.lineTo(-size*.14,-size);ink.closePath()
 ink.fillStyle=color;ink.lineWidth=2.5;ink.strokeStyle='#05131cdd';ink.stroke();ink.fill();ink.restore()
}
function stencil(x,y,r,color){
 ink.save();ink.translate(x,y)
 ink.beginPath()
 for(let j=0;j<4;j++){ink.moveTo(-r,-r*.51);ink.lineTo(-r,-r);ink.lineTo(-r*.51,-r);ink.rotate(Math.PI/2)}
 ink.strokeStyle='#041218bd';ink.lineWidth=5;ink.stroke()
 ink.strokeStyle=color;ink.lineWidth=2.5;ink.stroke();ink.restore()
}
function badgeAt(x,y,txt,color){
 const size=innerWidth<820?11:13
 ink.font='bold '+size+'px "Courier New", monospace';ink.textAlign='center';ink.textBaseline='middle'
 let w=ink.measureText(txt).width+18
 x=clamp(x,-innerWidth*.475+w/2,innerWidth*.475-w/2)
 y=clamp(y,-innerHeight*.27,innerHeight*.284)
 ink.fillStyle='#03111df2';ink.fillRect(x-w/2,y-12,w,24)
 ink.fillStyle=color;ink.fillText(txt,x,y+1)
}
function paintGuidance(){
 const w=innerWidth,h=innerHeight,ratio=Math.min(1.5,devicePixelRatio)
 if(guideCanvas.width!==Math.round(w*ratio)||guideCanvas.height!==Math.round(h*ratio)){
  guideCanvas.width=Math.round(w*ratio);guideCanvas.height=Math.round(h*ratio)}
 ink.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2)
 ink.clearRect(-w/2,-h/2,w,h)
 if(!nav)return
 const held=!!cable,carry=cable?.type==='cell',attached=held&&!carry
 const lock=aim===nav&&!held,shot=!held&&aim,arrived=nav.type==='dock'&&separation(nav)<6
 const dest=projectPoint(nav.p),d=separation(nav),r=clamp(nav.r*dest.f/Math.max(1,d)*1.13,22,Math.min(h*.115,80))
 const color=lock||attached||arrived?cyan:amber
 const auto=pilotAid.cruise
 const path=routeTo(nav),flyBy=path.divert&&path.length>1&&!lock&&!attached
 let point=flyBy?projectPoint(ship.p.clone().addScaledVector(path.unit,12)):dest
 let len=Math.hypot(point.x,point.y),angle=Math.atan2(point.y,point.x)
 let approach=nav.type==='gate'?'FLY THROUGH':arrived?'R  REPAIR':nav.type==='dock'?'DOCK':carry?'TOW HERE':attached?'TETHERED':lock?'GRAPPLE':d>range()?'FLY TO':'ALIGN'
 if(!dest.edge){
  let spread=nav.ghost?Math.min(r,54):r
  stencil(dest.x,dest.y,spread,color)
  let upper=dest.y-spread-48>-h*.244,offset=upper?-1:1
  const y=dest.y+(spread+18)*offset
  chevron(dest.x,y,-offset*Math.PI/2,color,11)
  badgeAt(dest.x,y+offset*25,approach+'  '+Math.round(d)+' M',color)
 }
 if(!attached&&!lock&&!arrived){
  if(len>68){
   let until=len-(point.edge||flyBy?8:r+12)
   for(let a=0;a<3;a++){
    const t=30+(until-30)*((a+.45+(settings.motion?0:Math.sin(run.clock*5)*.22))/3)
    if(t>22&&t<until)chevron(t*Math.cos(angle),t*Math.sin(angle),angle,amber,8+a, .66+.17*a)}
  }
  if(point.edge||flyBy){
   chevron(point.x,point.y,angle,amber,18)
   badgeAt(point.x,point.y+(point.y<0?29:-29),flyBy?'DETOUR':(dest.z<0?'TURN  ':'ALIGN  ')+Math.round(d)+' M',amber)}
 }
 if(shot&&shot!==nav){
  let alt=projectPoint(shot.p)
  if(!alt.edge){
   stencil(alt.x,alt.y,21,cyan)
   chevron(alt.x,alt.y+38,-Math.PI/2,cyan,10)
   badgeAt(alt.x,alt.y+62,'G  '+shot.label.toUpperCase(),cyan)
  }}
 let instruction=arrived?'R  Restart drive':attached?(cable.type==='junk'?'X  Throw   /   G  Release':'Reeling in'):lock?'Click or G':auto?'Z  Cancel approach':flyBy?'Z  Fly around obstacle':d>range()||nav.ghost?'Z  Approach':'F  Face target'
 $('target').textContent=nav.label+'   /   '+instruction
 $('target').style.color=color
 $('tip').textContent=attached||carry||run.stage==='dock'||run.stage==='burn'?guidance():lock?'In range • brake with Space to hold position':auto?'Guidance active • steer to take control':flyBy?'Arrow marks a bypass around debris':'Amber arrows show the way to your target'
}

