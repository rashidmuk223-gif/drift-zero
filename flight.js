const keys=new Set(),dtSim=1/90
let ship,run,bodies=[],selected=null,cable=null,nav=null,aim=null,locked=false,align=false,heat=0,impact=0,boosting=false
const down=k=>keys.has(k)?1:0
const look=()=>V(-Math.sin(ship.yaw)*Math.cos(ship.pitch),Math.sin(ship.pitch),-Math.cos(ship.yaw)*Math.cos(ship.pitch))
const right=()=>V(Math.cos(ship.yaw),0,-Math.sin(ship.yaw))
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function initFlight(index){
 clearAid();releaseArena();stage.clear();bodies=[];keys.clear();nav=selected=aim=cable=null;locked=align=boosting=false;heat=impact=0
 ship={p:V(),v:V(),r:1,m:5,yaw:0,pitch:0,lean:0,fuel:100,o2:100,hull:100,patch:1+profile.gear[2],power:2,immune:0,thrust:0}
 run={index,clock:0,count:0,quota:0,bonus:0,damage:0,gate:0,stage:'salvage',pulse:0,warnings:0,hit:0,score:0,moving:[],decor:[],trail:[],drain:1,approach:0}
}
function addBody(type,label,p,r=1,m=1,optional={}){
 let b={type,label,p:V(...p),r,m,v:V(),spin:V(.09,.17,.025),dead:false,...optional}
 b.home=b.p.clone();bodies.push(b);stage.add(b.mesh);b.mesh.position.copy(b.p)
 return b}
function eligible(b){return !b.dead&&b.grab&&!b.fixed&&(run.index!==3||(b.type==='cargo'?run.count===2:(b.section||0)<=run.count))}
function separation(b){return ship.p.distanceTo(b.p)}
function range(){return 25+profile.gear[0]*8}
function bestTarget(){
 if(selected&&!selected.dead)return selected
 return missionTarget()
}
function updateLock(){
 nav=bestTarget();if(pilotAid.cruise && pilotAid.cruise!==nav)cancelCruise()
 let max=-1,fw=look();aim=null
 for(let b of bodies){
 if(!eligible(b)||separation(b)>range())continue
 let dp=b.p.clone().sub(ship.p).normalize().dot(fw)
 let bias=b===nav?.045:0
 if(dp>(b===nav?.945:.978)&&dp+bias>max){max=dp+bias;aim=b}
 }
 locked=!!aim
}
function cycle(){
 if(cable)return;clearAid()
 let list=bodies.filter(b=>eligible(b)&&b.type!=='junk')
 if(!list.length)return
 let j=list.indexOf(nav);selected=list[(j+1)%list.length];align=true;updateLock();sfx('select')}
function grapple(){
 if(mode!=='fly')return
 cancelCruise();if(cable){cable=null;sfx('off');tell('Magnet released');return}
 updateLock()
 if(!aim){tell(nav&&separation(nav)>range()?'Out of reach • thrust closer':'Aim at a marked item • F to face objective');sfx('deny');return}
 cable=aim;selected=null;align=false;sfx('grab');tell('Flux locked  /  '+cable.label,1)
}
function launch(){
 if(mode!=='fly')return
 if(!cable){tell('Latch a mass first');return}
 cancelCruise();let b=cable;let force=look().multiplyScalar(13+profile.gear[0]*2)
 b.v.copy(ship.v).add(force);ship.v.addScaledVector(force,-.045*b.m);cable=null;sfx('throw');tell('Polarity reversed')}
function repair(){
 if(mode!=='fly')return
 if(dockRepair())return; if(!ship.patch||ship.hull>=100){tell(ship.patch?'Hull intact':'No repair kits left');return}
 ship.patch--;ship.hull=Math.min(100,ship.hull+42);sfx('fix');tell('Hull patch applied')}
function hurt(amount,source){
 if(ship.immune>0||mode!=='fly')return
 let loss=Math.ceil(amount*(1-.19*profile.gear[2]))
 ship.hull=Math.max(0,ship.hull-loss);ship.immune=1.28;impact=1;run.damage+=loss
 sfx('hit',source?.p);tell('Impact  −'+loss+' hull'+(ship.patch?'   /   R repair':''),1.65)}
function collect(b){
 b.dead=true;b.mesh.visible=false
 if(b===cable)cable=null
 if(b===selected)selected=null
 let optional=b.type==='blackbox'
 if(optional){run.bonus++;run.score+=450;ship.o2=Math.min(100,ship.o2+22);ship.fuel=Math.min(100,ship.fuel+24)}
 else{run.count++;run.score+=300;ship.fuel=Math.min(100,ship.fuel+(run.index===0?4:0));onRecover(b)}
 sparks(b.p,0x58f8df);sfx('collect');tell(optional?'Recorder saved   +450   /   reserves restored':b.label+' secured   +300',1.55)
}
function contact(a,b,shipHit=false){
 let d=a.p.clone().sub(b.p),min=a.r+b.r,sq=d.lengthSq()
 if(sq>=min*min)return
 let length=Math.sqrt(sq)
 if(length<.0001)d.set(1,0,0);else d.divideScalar(length)
 let ia=a.fixed?0:1/a.m,ib=b.fixed?0:1/b.m,sum=ia+ib
 if(!sum)return
 let correction=(min-length+.001)/sum
 a.p.addScaledVector(d,ia*correction);b.p.addScaledVector(d,-ib*correction)
 let closing=b.v.clone().sub(a.v).dot(d)
 if(closing>0){
 let impulse=1.48*closing/sum
 a.v.addScaledVector(d,impulse*ia);b.v.addScaledVector(d,-impulse*ib)
 if(shipHit&&b!==cable&&(closing>2.45||b.danger)){
 hurt(Math.min(37,(b.danger?14:2)+closing*2.3),b);sparks(a.p.clone().addScaledVector(d,-1),0xff762a)}
 }
}
function tick(dt){
 if(mode!=='fly')return
 run.clock+=dt;ship.immune=Math.max(0,ship.immune-dt);impact=Math.max(0,impact-1.7*dt)
 run.pulse=Math.max(0,run.pulse-dt)
 updateLock()
 turnPilot(dt)
 let fw=look(),rt=right(),up=rt.clone().cross(fw)
 pilotThrust(dt,fw,rt,up)
 ship.o2=Math.max(0,ship.o2-dt*run.drain*(boosting?1.12:.68))
 if(cable){
 let b=cable,delta=b.p.clone().sub(ship.p),d=delta.length()
 if(d>range()*1.52){cable=null;sfx('off');tell('Tether exceeded safe length')}
 else{
 let pickup=b.type==='cargo'||b.type==='blackbox'
 let rest=pickup?1:4.5,goal=pickup?delta.normalize().multiplyScalar(rest-d):fw.clone().multiplyScalar(rest).sub(delta)
 let k=5.4+profile.gear[0]*1.35
 let force=goal.multiplyScalar(k).addScaledVector(ship.v.clone().sub(b.v),3.85)
 force.clampLength(0,17+profile.gear[0]*6)
 b.v.addScaledVector(force,dt/b.m)
 ship.v.addScaledVector(force,-.18*dt/ship.m)
 if(pickup&&d<2.6)collect(b)
 }}
 ship.v.clampLength(0,boosting?20:13);ship.p.addScaledVector(ship.v,dt)
 updateMission(dt)
 for(let j=0;j<bodies.length;j++){
 let b=bodies[j];if(b.dead)continue
 if(!b.fixed){
 if(b.grab&&b!==cable&&!b.free){
 b.v.multiplyScalar(Math.exp(-dt*.21))
 let away=b.home.clone().sub(b.p)
 if(away.length()>19)b.v.addScaledVector(away,dt*.17)}
 b.p.addScaledVector(b.v,dt)}
 if(!b.ghost)contact(ship,b,true)
 for(let k=0;k<j;k++){
 let other=bodies[k]
 if(other.dead||other.stream||b.stream||other.ghost||b.ghost||other.fixed&&b.fixed||(!b.grab&&!other.grab))continue
 contact(b,other)}
 }
 if(ship.hull<=0)return finish(false,'Hull breached')
 if(ship.o2<=0)return finish(false,'Oxygen exhausted')
 if(ship.fuel<=0&&ship.v.length()<.23&&!cable)return finish(false,'Propellant depleted')
 if(ship.p.length()>205)return finish(false,'Lost in orbit')
 if(mode==='fly')checkMission()
}



