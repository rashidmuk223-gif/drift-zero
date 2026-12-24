// Flight plans, orbital machinery and mission-specific triggers.
missions.push(
 ['The Wreck','Recover the cargo. Watch the rotating outriggers.','Salvage 3 freight pods',86],
 ['Debris Storm','Cross the moving rock belt. Brake between waves.','Extract 4 mineral cores',105],
 ['The Silent Station','Grapple a blue cell and guide it into its illuminated receiver.','Power both airlocks',135],
 ['Escape','Collect two drive parts, repair the ship and reach open space.','Recover the drive parts',112])
function ring(p,r,color,width=.16){
 let a=mesh(stage,new T.TorusGeometry(r,width,8,64),plain(color),...p)
 return a}
function beacon(label,p,r,type,color){
 let a=new T.Group()
 let rim=ring(p,r,color);a.add(rim);rim.position.set(0,0,0)
 let frame=mesh(a,new T.TorusGeometry(r+.47,.36,8,48),finishes.steel)
 frame.castShadow=true
 let geo=new T.BoxGeometry(1.36,.64,.85)
 for(let j=0;j<12;j++){
 let theta=pi*j/6,x=Math.cos(theta),y=Math.sin(theta)
 let block=mesh(a,geo,j%3?finishes.shell:finishes.rescue,x*(r+.52),y*(r+.52),0)
 block.rotation.z=theta+pi/2
 if(j%3===0)flare(a,x*r,y*r,.4,2,2,color)}
 return addBody(type,label,p,r,0,{mesh:a,ghost:true,fixed:true,oriented:true,rim})}
function obstacle(p,r){
 let a=addBody('proxy','Rotating strut',p,r,200,{mesh:new T.Group(),fixed:true,danger:true})
 return a}
function wreck(){
 supply('Crew locker',[-7,4,-23])
 supply('Science bay',[15,-5,-52])
 supply('Navigation core',[-4,7,-83])
 supply('Flight recorder',[-15,-6,-44],'blackbox')
 let hull=model('tug',2.17)
 let main=addBody('wreck','Drifting freighter',[0,0,-43],8,500,{mesh:hull,fixed:true,oriented:true})
 run.rotor=main;run.struts=[]
 for(let s of [-1,1]){
 for(let j=0;j<2;j++){
 let wing=model('array',.67)
 wing.position.set(s*(5.8+j*6),0,0);hull.add(wing)}
 flare(hull,s*14,0,0,2,2,0xff390c)
 for(let a=9;a<=30;a+=3){
 let b=obstacle([s*a,0,-43],1.85);b.arm=s*a;run.struts.push(b)}}
 station([34,16,-94],1.6);station([-43,2,-80])
 for(let a of [[9,9,-24],[-3,-8,-26],[-8,4,-63],[17,-14,-70]])scrap(a)
}
function showers(count,z0,span,seed){
 let rand=rng(seed)
 for(let j=0;j<count;j++){
 let p=[rand()*60-30,(rand()-.5)*20,-z0-span*(j+.5)/count]
 let b=rock(p,1.12+rand()*1.66,V((j%2?1:-1)*(4.8+rand()*5),0,0))
 b.fixed=true;b.stream=true;b.spin.set(.22+.42*rand(),.66*rand(),.38);run.moving.push(b)
 }}
function storm(){
 run.quota=4;run.drain=1.14
 supply('Platinum core',[2,0,-23])
 supply('Cobalt core',[-12,6,-51])
 supply('Iridium core',[10,-6,-77])
 supply('Titanium core',[0,3,-109])
 supply('Flight recorder',[14,3,-53],'blackbox')
 showers(26,9,111,4791)
 station([-31,-10,-67],1.45);station([31,12,-115],1.4)
 for(let p of [[-7,4,-39],[17,4,-61],[-5,-7,-70],[7,10,-95]])scrap(p)
}
function stationInterior(){
 run.quota=3;run.drain=.83;run.cells=[];run.sockets=[];run.doors=[]
 const tube=mesh(stage,new T.CylinderGeometry(16,16,114,16,1,true),new T.MeshStandardMaterial({map:paint,color:0x434e57,metalness:.57,roughness:.48,side:T.BackSide}),0,0,-42)
 tube.rotation.x=pi/2;tube.receiveShadow=true
 let batch=new T.InstancedMesh(new T.BoxGeometry(.52,1.1,7.84),finishes.steel,16*14)
 stage.add(batch);let obj=new T.Object3D()
 for(let j=0;j<14;j++){
 let z=10-j*8
 mesh(stage,new T.TorusGeometry(15.6,.49,6,32),finishes.carbon,0,0,z)
 for(let k=0;k<16;k++){
 let a=k*pi/8;obj.position.set(Math.cos(a)*15.58,Math.sin(a)*15.58,z);obj.rotation.z=a;obj.updateMatrix();batch.setMatrixAt(j*16+k,obj.matrix)
 if(k%4===2){
 let l=mesh(stage,new T.BoxGeometry(.24,.32,6.55),j%4?finishes.lamp:finishes.ion,Math.cos(a)*15.21,Math.sin(a)*15.21,z)
 l.rotation.z=a}}
 }
 for(let z of [-8,-44,-82]){
 let light=new T.PointLight(0x9adfff,300,26);light.position.set(1,6,z);stage.add(light)}
 for(let j=0;j<2;j++){
 let cell=supply('Power cell '+(j?'B':'A'),j?[7,-5,-51]:[-6,3,-14],'cell');cell.v.set(0,0,0);cell.section=j;run.cells.push(cell)
 let dest=beacon('Receiver '+(j?'B':'A'),j?[-8,4,-66]:[7,1,-25],2.2,'socket',0x68ffff)
 run.sockets.push(dest)
 let z=j?-73:-33
 let door=mesh(stage,new T.CylinderGeometry(16,16,1,32),finishes.steel,0,0,z);door.rotation.x=pi/2
 let badge=ring([0,0,z+.56],6,0xff5d2d,.13),lock=mesh(stage,new T.TorusGeometry(6.55,.46,6,48),finishes.carbon,0,0,z+.51)
 run.doors.push({z,door,badge,lock})}
 supply('Reactor key',[0,0,-91]);supply('Flight recorder',[10,5,-46],'blackbox').section=1
 scrap([0,1,-21]);scrap([1,-3,-56])
}
function escapePlan(){
 run.quota=2
 supply('Coolant pump',[-8,2,-19]);supply('Drive relay',[11,-3,-39])
 supply('Flight recorder',[-13,-6,-33],'blackbox')
 run.dock=beacon('Repair berth',[0,0,-56],5,'dock',0x65faff)
 run.gates=[[6,4,-82],[-9,1,-109],[7,-6,-136],[0,3,-169]].map((p,i)=>beacon('Exit '+(i+1)+' / 4',p,6.6,'gate',0xffac44))
 run.gates.forEach(a=>a.mesh.visible=false)
 station([-23,0,-54],1.1);station([26,0,-55],1.2)
 station([33,-7,-110],1.35);station([-32,0,-149],1.4)
 showers(18,63,102,1148)
 for(let p of [[1,5,-24],[-2,-5,-38],[8,7,-49]])scrap(p)
}
function missionTarget(){
 if(run.index===3&&run.count<2){
 if(cable===run.cells[run.count])return run.sockets[run.count]
 return run.cells[run.count]}
 if(run.stage==='dock')return run.dock
 if(run.stage==='burn')return run.gates[run.gate]
 if(cable&&eligible(cable))return cable
 return bodies.find(b=>!b.dead&&b.type==='cargo')}
function onRecover(b){
 if(run.index===4&&run.count===2){
 run.stage='dock';selected=null;align=true}}
function updateMission(dt){
 if(run.rotor){
 let a=run.clock*.33+.6
 run.rotor.mesh.rotation.z=a
 for(let b of run.struts){
 b.p.set(Math.cos(a)*b.arm,Math.sin(a)*b.arm,-43)
 b.v.set(-.33*b.p.y,.33*b.p.x,0)}}
 for(let b of run.moving){
 b.p.addScaledVector(b.v,dt)
 if(Math.abs(b.p.x)>36)b.p.x-=Math.sign(b.p.x)*72}
 if(run.index===3){
 let room=run.count,door=run.doors[room],limit=door?door.z+1.7:-96
 let constrain=(b,rad,z0,z1)=>{
 let d=Math.hypot(b.p.x,b.p.y)
 if(d>rad){let u=V(b.p.x/d,b.p.y/d,0),v=b.v.dot(u)
 b.p.addScaledVector(u,rad-d)
 if(v>0)b.v.addScaledVector(u,-v*1.3)
 if(v>4&&b===ship)hurt(9)}
 if(b.p.z<z0||b.p.z>z1){b.p.z=clamp(b.p.z,z0,z1);if(Math.abs(b.v.z)>4&&b===ship)hurt(8);b.v.z*=-.28}}
 constrain(ship,14.1,limit,10)
 for(let b of bodies)if(!b.dead&&!b.fixed&&b.grab){
 let section=b.section??(b.home.z< -73?2:b.home.z< -33?1:0)
 constrain(b,13.7,[-31,-71,-96][section],[10,-35,-75][section])}
 if(room<2){
 let b=run.cells[room],socket=run.sockets[room]
 if(b.p.distanceTo(socket.p)<3.35){
 b.dead=true;b.mesh.visible=false;socket.dead=true;socket.rim.material.color.set(0x73ff93)
 door.door.visible=door.badge.visible=door.lock.visible=false
 run.count++;run.score+=500;cable=selected=null;align=true;ship.o2=Math.min(100,ship.o2+12)
 sparks(socket.p,0x7effef);sfx('fix');tell('Power restored  /  bulkhead open',2.5)}
 }}
 if(run.stage==='burn'){
 run.remaining-=dt
 let gate=run.gates[run.gate]
 if(gate&&separation(gate)<6.42){
 gate.mesh.visible=false;gate.dead=true;run.gate++;run.score+=320;sfx('collect');align=true;selected=null;tell('Lane '+run.gate+' cleared',.82)}
 else if(gate&&ship.p.z<gate.p.z-2){
 ship.p.z=gate.p.z+2;ship.v.z=4;hurt(7);tell('Missed lane • align with F')}
 }}
function checkMission(){
 if(run.stage==='burn'){
 if(run.gate===4)return finish(true)
 if(run.remaining<=0)return finish(false,'Breach wave reached the pod')
 }else if(run.index!==4&&run.count>=run.quota)finish(true)}
function dockRepair(){
 if(run.stage!=='dock'||separation(run.dock)>6)return false
 run.dock.dead=true;run.dock.mesh.visible=false;run.stage='burn';run.remaining=52;run.gates.forEach(a=>a.mesh.visible=true)
 ship.fuel=ship.hull=ship.o2=100;ship.v.set(0,0,0);cable=selected=null;align=true
 sfx('win');tell('Drive online  /  clear four lanes in 52 s',3)
 return true}
function missionObjective(){
 if(run.stage==='burn')return 'Escape  /  '+run.gate+' of 4   •   '+Math.ceil(run.remaining)+' s'
 if(run.stage==='dock')return 'Restart the drive at the berth'
 if(run.index===3)return run.count===2?'Retrieve the reactor key':'Power airlock '+(run.count?'B':'A')
 return missions[run.index][2]}
function guidance(){
 if(run.stage==='burn')return 'Pass through each amber ring • Z to approach'
 if(run.stage==='dock')return separation(run.dock)<6?'Press R to restart the drive':'Enter the blue ring and press R'
 if(cable?.type==='cell')return 'Z to tow the cell to the ring • X to launch'
 if(cable?.type==='junk')return 'Panel tethered • X to throw or G to release'
 if(cable)return 'Reeling in • pilot reaction active'
 if(run.index===0&&run.count===0&&nav===aim)return 'Left click or G to latch the marked target'
 if(run.index===3&&run.count<2)return 'Grab blue cell with G • carry it to the matching ring'
 return separation(nav)>range()?'F to face target • W to close range':'Space to brake • G to retrieve'}
function warningText(){
 if(ship.o2<22)return 'Oxygen critical'
 if(ship.fuel<22)return 'Fuel low'
 if(ship.hull<30)return 'Hull critical'
 if(run.stage==='dock'&&separation(run.dock)<6)return 'Press R • restart drive'
 
 if(run.rotor&&Math.abs(ship.p.z+43)<8)return 'Rotating machinery'
 return ''}

