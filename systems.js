// Versioned flight checkpoint. Rebuild the deterministic arena before applying dynamic data.
function checkpoint(){
 if(mode!=='fly'||!run)return
 let fields={}
 for(let k of ['clock','count','bonus','damage','stage','gate','score','drain','remaining'])fields[k]=run[k]
 profile.checkpoint={version:1,i:run.index,fields,ship:{...ship,p:ship.p.toArray(),v:ship.v.toArray()},
 bodies:bodies.map(b=>[b.p.toArray(),b.v.toArray(),b.dead,b.mesh.visible]),link:bodies.indexOf(cable),tracked:bodies.indexOf(selected)}
 write('pilot',profile)}
function recover(cp){
 if(!cp||cp.version!==1||cp.i!==run.index||cp.bodies.length!==bodies.length)return
 Object.assign(ship,cp.ship,{p:V(...cp.ship.p),v:V(...cp.ship.v)})
 Object.assign(run,cp.fields)
 cp.bodies.forEach(([p,v,dead,visible],i)=>{let b=bodies[i];b.p.fromArray(p);b.v.fromArray(v);b.dead=dead;b.mesh.visible=visible})
 if(run.index===3)run.doors.forEach(({door,badge,lock},i)=>{
 if(i<run.count){door.visible=badge.visible=lock.visible=false;run.sockets[i].rim.material.color.set(0x73ff93)}})
 cable=bodies[cp.link]||null;selected=bodies[cp.tracked]||null;updateLock()
 tell('Flight log restored',1.7)}
addEventListener('pagehide',checkpoint)
// Render the pressure cockpit on a separate near plane so its rails cannot pass through salvage.
const cabin=new T.Scene(),seat=new T.PerspectiveCamera(65,1,.025,5)
cabin.environment=scene.environment
const panelGeo=new T.BoxGeometry(),nearLight=new T.DirectionalLight(0xaee3ff,1.21)
nearLight.position.set(1,4,2);cabin.add(nearLight,new T.HemisphereLight(0xe2f3ff,0x354574,1.08))
const ports=[]
for(let s of [-1,1]){
 let group=new T.Group();cabin.add(group);ports.push(group)
 let port=new T.Group();group.add(port)
 port.rotation.set(.17,-s*.27,0)
 for(let [z,r,d,m] of [[-.82,.105,.32,'carbon'],[-.885,.11,.056,'rescue'],[-.92,.112,.013,'ion'],[-1.06,.078,.24,'alloy'],[-1.18,.089,.071,'carbon'],[-1.212,.092,.02,'ion'],[-1.25,.064,.065,'steel']]){
 let a=mesh(port,new T.CylinderGeometry(r,r,d,12),finishes[m],0,0,z);a.rotation.x=pi/2}
 for(let j=0;j<9;j++){
 let a=j*pi*2/9;mesh(port,new T.CylinderGeometry(.008,.008,.27,6),finishes.steel,Math.cos(a)*.108,Math.sin(a)*.108,-.79).rotation.x=pi/2}
 let casing=mesh(port,panelGeo,finishes.carbon,0,-.068,-.72);casing.scale.set(.28,.19,.37)
 let rail=mesh(port,panelGeo,finishes.rescue,s*.106,.021,-.74);rail.scale.set(.045,.041,.35)
 let lamp=flare(port,0,.112,-.933,.26,.18,0x34ddff,.44)
 group.userData={lamp,port}
}
function drawCabin(t){
 if(camera.aspect<1.06)return
 seat.aspect=camera.aspect;seat.updateProjectionMatrix()
 ports.forEach((a,j)=>{
 let s=2*j-1
 a.position.set(s*(.43*seat.aspect+.15),-.56+(settings.motion?0:Math.sin(t*8)*.002),0)
 a.userData.lamp.material.opacity=cable?.72+.25*Math.cos(t*29):.26
 a.userData.port.rotation.y=s*(.115+seat.aspect*.02)})
 renderer.autoClear=false;renderer.clearDepth();renderer.render(cabin,seat);renderer.autoClear=true}
function exhaust(){
 
 let v=ship.thrust
 $('jet').style.opacity=settings.motion?0:Math.min(1,v*.53+Math.max(0,ship.v.length()-10)*.04)
 $('jet').className=boosting?'full':''
}
function releaseArena(){
 const keep=new Set([...Object.values(finishes),rockSkin]),geos=new Set([...rocks,...nearRocks])
 for(let group of Object.values(hulls))group.traverse(o=>{if(o.geometry)geos.add(o.geometry)})
 stage.traverse(o=>{
 if(o.geometry&&!o.isSprite&&!geos.has(o.geometry))o.geometry.dispose()
 if(o.material&&!keep.has(o.material))o.material.dispose()
 if(o.isInstancedMesh)o.dispose()
 })
}


// Closest approach is measured in the pod's moving frame.
function proximity(){
 let eta=1.7,threat=null
 for(let b of bodies){
 if(b.dead||b.ghost||b===cable||b.type==='cargo'||b.type==='blackbox')continue
 let r=b.p.clone().sub(ship.p),v=b.v.clone().sub(ship.v),speed=v.lengthSq()
 if(speed<8)continue
 let t=-r.dot(v)/speed
 if(t>.035&&t<eta&&r.addScaledVector(v,t).length()<ship.r+b.r+.25){eta=t;threat=b}}
 if(!threat)return ''
 let side=threat.p.clone().sub(ship.p).normalize().dot(right())
 if(run.clock>run.warnings){
 run.warnings=run.clock+1.25
 tone(478,.16,.073,'sine',640,side);tone(478,.16,.053,'sine',640,side,.18)}
 return (side>.38?'Starboard':side<-.38?'Port':'Proximity')+'   /   Impact '+eta.toFixed(1)+' s'}
let endingCallback=null,outTime=0,exhausts=[]
function finishFilm(){
 if(!endingCallback)return
 let cb=endingCallback;endingCallback=null;$('film').hidden=true
 for(let p of exhausts)p.visible=false
 cb()}
function victory(cb){
 view('outro');outTime=0;endingCallback=cb;$('film').hidden=false
 if(!exhausts.length)for(let x of [-3.05,3.05]){
 let m=new T.MeshBasicMaterial({color:0x68f1ff,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending})
 let jet=mesh(hero,new T.ConeGeometry(.65,1,24),m,x,0,5);jet.rotation.x=pi/2;exhausts.push(jet)}
 exhausts.forEach(o=>o.visible=true);tone(58,3,.18,'triangle',236);tone(123,3,.18,'sine',370,0,.7)
 $('skip').onclick=finishFilm
}
function finalFrame(dt){
 outTime+=dt;let p=clamp(outTime/4.25,0,1)
 showMenu(time);hero.position.set(-6+17*p,-2+8*p,-13-118*p**3)
 hero.rotation.set(.19+.16*p,-.46*(1-p),.14+.45*Math.sin(p*pi),'YXZ')
 for(let a of exhausts){let d=2+p*17+Math.sin(time*24)*.5;a.scale.y=d;a.position.z=4.9+d*.5}
 camera.fov=58;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 if(p>=1)finishFilm()
}
