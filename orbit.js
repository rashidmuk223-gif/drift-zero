const T=THREE,$=id=>document.getElementById(id),V=(...args)=>new T.Vector3(...args),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pi=Math.PI
const canvas=$('space'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
if(!gl){$('loading').innerHTML='WebGL 2 required • Enable graphics acceleration and reload.';throw Error('WebGL 2 unavailable')}
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.06,4800),sky=new T.Group(),stage=new T.Group(),hulls={}
scene.add(sky,stage,camera)
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.type=T.PCFSoftShadowMap
function mesh(parent,geo,mat,x=0,y=0,z=0){let a=new T.Mesh(geo,mat);parent.add(a);a.position.set(x,y,z);return a}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function texture(url){let a=new T.TextureLoader().load(url);a.colorSpace=T.SRGBColorSpace;a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;return a}
const paint=texture(surfaceMaps[3])
const palette={carbon:0x232f39,steel:0x657984,alloy:0x97afb9,shell:0xe8e4d8,rescue:0xf25c17,brass:0xe9a350,glass:0x133142,ion:0x61f7ff,lamp:0xffefd2,hot:0xff4313,solar:0x223e66}
const finishes={}
for(let [name,col] of Object.entries(palette)){
 let m=new T.MeshStandardMaterial({color:col,metalness:name==='shell'?.37:.73,roughness:name==='glass'?.11:.4,map:paint})
 if(['ion','lamp','hot'].includes(name)){m.emissive.set(col);m.emissiveIntensity=3}
 if(name==='glass'){m.metalness=.95;m.envMapIntensity=2.8}
 finishes[name]=m
}
// Blender exports identity transforms and one indexed triangle primitive per finish.
function loadHull(name,encoded){
 const binary=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)),view=new DataView(binary.buffer)
 let len=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(binary.subarray(20,20+len))),start=28+len
 function unpack(id){
 let a=json.accessors[id],b=json.bufferViews[a.bufferView],size=a.type==='VEC3'?3:1,Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 return new T.BufferAttribute(new Type(binary.buffer,start+(b.byteOffset||0)+(a.byteOffset||0),a.count*size),size)}
 let group=hulls[name]=new T.Group()
 for(let m of json.meshes){
 let p=m.primitives[0],geo=new T.BufferGeometry(),position=unpack(p.attributes.POSITION),normal=unpack(p.attributes.NORMAL),uv=[]
 for(let i=0;i<position.count;i++){
 let a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i)),c=Math.abs(normal.getZ(i))
 uv.push((a>b&&a>c?position.getZ(i):position.getX(i))*.48,(b>a&&b>c?position.getZ(i):position.getY(i))*.48)}
 geo.setAttribute('position',position);geo.setAttribute('normal',normal);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(unpack(p.indices))
 let key=m.name.split('.')[0];let part=mesh(group,geo,finishes[key]);part.name=key;part.castShadow=part.receiveShadow=true}
}
equipmentDetail()
const env=document.createElement('canvas');env.width=512;env.height=256
let ctx=env.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,256)
;['#d5eefb','#426275','#0b1826','#03060f','#214668'].forEach((c,i)=>grad.addColorStop(i/4,c));ctx.fillStyle=grad;ctx.fillRect(0,0,512,256)
for(let j=0;j<8;j++){ctx.fillStyle=j%3?'#e9f8ff':'#ff9955';ctx.fillRect(j*74,70+18*(j%5),j%2?8:38,3+j*3)}
const reflections=new T.CanvasTexture(env);reflections.mapping=T.EquirectangularReflectionMapping;reflections.colorSpace=T.SRGBColorSpace;scene.environment=reflections
function plain(color){return new T.MeshBasicMaterial({color,toneMapped:false})}
const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128
let brush=haloCanvas.getContext('2d'),fall=brush.createRadialGradient(64,64,0,64,64,64)
;[[0,'#fff'],[.12,'#ffffffa0'],[.38,'#ffffff36'],[1,'#ffffff00']].forEach(([k,c])=>fall.addColorStop(k,c))
brush.fillStyle=fall;brush.fillRect(0,0,128,128)
const glowTex=new T.CanvasTexture(haloCanvas)
function flare(parent,x,y,z,w,h,col,opacity=1){
 let a=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,opacity,depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false}))
 parent.add(a);a.position.set(x,y,z);a.scale.set(w,h,1);return a}
const starMat=new T.MeshBasicMaterial({map:texture(maps[1]),side:T.BackSide,toneMapped:false})
mesh(sky,new T.SphereGeometry(3500,48,24),starMat)
const rnd=rng(41007)
function scatter(n,r,size,col,parent,rand=rnd){
 let points=[]
 for(let i=0;i<n;i++){let z=rand()*2-1,a=rand()*pi*2,b=Math.sqrt(1-z*z)
 points.push(r*b*Math.cos(a),r*z,r*b*Math.sin(a))}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 let cloud=new T.Points(geo,new T.PointsMaterial({color:col,size,sizeAttenuation:false,toneMapped:false,opacity:.84,transparent:true,depthWrite:false}));parent.add(cloud);return cloud}
scatter(8800,3050,1,0x9ebad1,sky);scatter(730,2900,1.8,0xf9e3c2,sky)
const sun=new T.DirectionalLight(0xffe4c8,3.94),edge=new T.DirectionalLight(0x8ad2ff,2.46)
edge.position.set(4,1,-5);scene.add(sun,edge,sun.target,new T.HemisphereLight(0xcaeaff,0x627bbe,.39))
sun.position.set(-9,12,6);sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.00021
Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:130});sun.shadow.camera.updateProjectionMatrix()
const planet=mesh(sky,new T.SphereGeometry(720,112,72),planetFinish(),480,-370,-1220)
planet.rotation.z=-.38
const atmosphere=mesh(sky,new T.SphereGeometry(751,104,64),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=dot(normalize(-p.xyz),normalize(normalMatrix*normal));gl_Position=projectionMatrix*p;}`,fragmentShader:`varying float edge;void main(){float a=exp(-abs(edge-.286)*16.)*.68;gl_FragColor=vec4(vec3(.21,.62,1.)*a+vec3(.6,.8,1.)*pow(a,4.),1.);}`}))
atmosphere.position.copy(planet.position)
flare(sky,343,337,-1150,520,520,0xffc882,.85);flare(sky,343,337,-1150,950,16,0xffaf61,.7)
const rocks=[]
for(let j=0;j<4;j++){
 let geo=new T.IcosahedronGeometry(1,3),p=geo.attributes.position
 for(let k=0;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=.91+.13*Math.sin(x*5+j)*Math.cos(z*6-y)+.056*Math.cos(y*11-x*13)+.033*Math.sin(36*z+y)
 p.setXYZ(k,x*f*(.72+j*.09),y*f,z*f)}
 geo.computeVertexNormals();let uv=[]
 for(let k=0;k<p.count;k++)uv.push(p.getX(k),p.getY(k))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));rocks.push(geo)}
const rockSkin=roughStone(),nearRocks=[0,1,2,3].map(stoneShape)
for(let j=0;j<4;j++){
 let batch=new T.InstancedMesh(rocks[j],rockSkin,86);sky.add(batch)
 for(let i=0;i<86;i++){let a=new T.Object3D(),az=rnd()*pi*2,d=134+rnd()*480
 a.position.set(d*Math.sin(az),d*(Math.sin(az)*.24-.13+(rnd()-.5)*.46),-d*Math.cos(az))
 a.rotation.set(rnd()*pi,rnd()*pi,rnd()*pi);a.scale.setScalar(.7+Math.pow(rnd(),3)*8);a.updateMatrix();batch.setMatrixAt(i,a.matrix)}}
let hero
function showMenu(t){
 if(!hero){hero=hulls.tug.clone();hullMarkings(hero);scene.add(hero)
 for(let x of [-3.05,3.05]){flare(hero,x,0,5.18,4.8,4.8,0x54edff,.86);flare(hero,x,.02,-2.54,1.85,1.85,0xffdb9f,.7)}}
 hero.visible=true;stage.visible=false;camera.position.set(0,0,0);camera.rotation.set(0,0,0);sky.position.set(0,0,0)
 let w=camera.aspect
 hero.position.set(5.7+.26*Math.sin(t*.17),-1.3+.21*Math.sin(t*.45),-Math.max(15.7,25.8/w))
 hero.rotation.order='YXZ';hero.rotation.set(.5+.07*Math.cos(t*.28),.54+.09*Math.sin(t*.19),-.19+.06*Math.sin(t*.32))
 sun.target.position.copy(hero.position);sun.position.copy(hero.position).add(V(-27,36,21))
}
let lastSize=''
function draw(t,menu){
 let key=[innerWidth,innerHeight,settings.quality,settings.fov].join()
 if(lastSize!==key){
 lastSize=key;camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min([.75,1.1,1.65][settings.quality],devicePixelRatio,Math.sqrt(3100000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false);renderer.shadowMap.enabled=sun.castShadow=settings.quality>0;let res=settings.quality===2?2048:1024;if(sun.shadow.mapSize.x!==res){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(res,res)}}
 camera.fov=menu?55:settings.fov+(settings.motion?0:Math.max(0,ship.v.length()-11)*.58);camera.updateProjectionMatrix()
 planet.rotation.y=.24+t*.0015;planet.material.uniforms.wind.value=t*.00012
 if(menu)showMenu(t)
 else{
 if(hero)hero.visible=false
 stage.visible=true;sky.position.copy(ship.p);camera.position.copy(ship.p)
 camera.rotation.set(ship.pitch,ship.yaw,ship.lean,'YXZ')
 sun.target.position.copy(ship.p);sun.position.copy(ship.p).add(V(-27,36,21))
 syncWorld(t)
 }
 renderer.render(scene,camera);if(!menu){drawCabin(t);exhaust()}
}



