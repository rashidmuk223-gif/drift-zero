const missions=[
 ['Awakening','Recover three emergency supply pods.','Collect 3 supply pods',90]
]
function model(id,s=1){let a=hulls[id].clone();a.scale.setScalar(s);return a}
function supply(label,p,kind='cargo'){
 let a=model('cargo',kind==='blackbox'?.68:1)
 if(kind!=='cargo')a.traverse(o=>{if(o.name==='rescue')o.material=kind==='cell'?finishes.ion:finishes.brass})
 flare(a,0,0,1.23,3.2,1.6,kind==='blackbox'?0xffbd40:0x54eeff,.74)
 return addBody(kind,label,p,kind==='blackbox'?.83:1.22,kind==='cell'?2.1:1,{mesh:a,grab:true,v:V(.09,.018,-.01),spin:V(.065,.165,.06)})}
function rock(p,r,v=null){
 let a=new T.Mesh((settings.quality?nearRocks:rocks)[bodies.length%4],rockSkin);a.scale.setScalar(r);a.castShadow=true;a.receiveShadow=true
 return addBody('rock','Fragment',p,r*.91,7,{mesh:a,fixed:!v,v:v||V(),danger:!!v,spin:V(.1,.065,.03)})}
function scrap(p){
 let a=model('array',.39);a.rotation.x=.7
 return addBody('junk','Loose panel',p,1.57,2.3,{mesh:a,grab:true,spin:V(.11,.19,.16)})}
function station(p,s=1,rot=.35){
 let root=new T.Group();root.scale.setScalar(s);root.rotation.set(.26,rot,.48)
 root.add(model('hub'))
 for(let side of [-1,1]){
 for(let j of [-1,1]){let a=model('array',1.35);a.position.set(side*9,0,j*3.4);root.add(a)}
 flare(root,side*3.3,0,7.96,3,3,0xff532d)}
 return addBody('hub','Orbital module',p,6*s,100,{mesh:root,turn:rot,fixed:true,spin:V(0,0,.023)})}
function intro(){
 supply('Air recycler',[0,0,-14])
 supply('Field kit',[-9,4,-43])
 supply('Reserve tank',[12,-4,-65])
 supply('Flight recorder',[14,6,-26],'blackbox')
 for(let a of [[-11,-4,-11],[9,1,-19],[-4,10,-34],[9,-9,-48]])scrap(a)
 rock([-4,-4,-29],3.2);rock([3,5,-45],3.5);rock([-17,2,-58],6)
 station([-28,5,-37],1.2,.6);station([31,-14,-61],1.5,-.2)
}
function begin(index){
 initFlight(index)
 run.quota=3
 ;[intro,wreck,storm,stationInterior,escapePlan][index]()
 const random=rng(17+index)
 for(let k=0;k<(index===3?0:20);k++){
 let theta=random()*pi*2,r=27+random()*43
 rock([Math.cos(theta)*r,Math.sin(theta)*r,-random()*110],.85+random()*3)}
 createEffects();updateLock()
}
let beam,shine,plasma,burst,trailPoints
function createEffects(){
 beam=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),new T.LineBasicMaterial({color:0x80fff9,toneMapped:false}))
 beam.frustumCulled=false;stage.add(beam)
 shine=flare(stage,0,0,0,3,3,0x37fbff)
 plasma=new T.PointLight(0x52eeff,0,9);stage.add(plasma)
 burst=new T.InstancedMesh(new T.OctahedronGeometry(.042),plain(0xffac62),44);stage.add(burst);burst.frustumCulled=false;burst.visible=false
 let geo=new T.BufferGeometry(),pos=new Float32Array(600*3)
 for(let k=0;k<pos.length;k++)pos[k]=Math.random()*46-23
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 trailPoints=new T.Points(geo,new T.PointsMaterial({map:glowTex,size:.145,opacity:.6,color:0x9fc5d6,transparent:true,depthWrite:false}))
 trailPoints.frustumCulled=false;stage.add(trailPoints)
}
function sparks(p,col){burst.visible=true;burst.material.color.set(col);burst.position.copy(p);burst.userData.life=run.clock}
function syncWorld(t){
 for(let b of bodies){if(b.dead)continue
 b.mesh.position.copy(b.p)
 if(b.oriented)continue
 b.mesh.rotation.set(b.spin.x*run.clock+(b.type==='hub'?.26:0),b.spin.y*run.clock+(b.turn||0),b.spin.z*run.clock+(b.type==='hub'?.48:0))}
 let attributes=trailPoints.geometry.attributes.position
 for(let i=0;i<attributes.count;i++){
 let a=attributes.array,k=i*3
 for(let j=0;j<3;j++){let d=ship.p.getComponent(j)-a[k+j];if(Math.abs(d)>23)a[k+j]+=Math.sign(d)*46}}
 attributes.needsUpdate=true
 beam.visible=shine.visible=!!cable;plasma.intensity=cable?14:0
 if(cable){
 let origin=V(.59,-.43,-.81).applyQuaternion(camera.quaternion).add(ship.p),line=beam.geometry.attributes.position
 line.setXYZ(0,...origin.toArray());line.setXYZ(1,...cable.p.toArray());line.needsUpdate=true
 shine.position.copy(origin).lerp(cable.p,(t*2.8)%1);shine.scale.setScalar(.84+.26*Math.sin(t*32));plasma.position.copy(cable.p).addScaledVector(look(),-1.8)}
 if(burst.visible){
 let a=run.clock-burst.userData.life
 if(a>.61)burst.visible=false
 else{let temp=new T.Object3D()
 for(let j=0;j<44;j++){temp.position.set(Math.sin(j*21),Math.cos(j*2),Math.sin(j*5.4)).multiplyScalar(a*3.6);temp.scale.setScalar(1-a*1.6);temp.updateMatrix();burst.setMatrixAt(j,temp.matrix)}
 burst.instanceMatrix.needsUpdate=true}}
}



