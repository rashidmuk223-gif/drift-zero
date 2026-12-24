// The weather map packs cloud opacity, emissive settlements and terrain height.
function planetFinish(){
 const weather=texture(surfaceMaps[1]);weather.colorSpace=T.NoColorSpace
 return new T.ShaderMaterial({
 uniforms:{land:{value:texture(surfaceMaps[0])},weather:{value:weather},wind:{value:0}},
 vertexShader:`
 varying vec2 coord;
 varying vec3 normalWorld,eye;
 void main(){
  coord=uv;
  normalWorld=mat3(modelMatrix)*normal;
  vec4 p=modelMatrix*vec4(position,1.);
  eye=cameraPosition-p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D land,weather;
 uniform float wind;
 varying vec2 coord;
 varying vec3 normalWorld,eye;
 void main(){
  vec3 N=normalize(normalWorld),V=normalize(eye);
  vec3 L=normalize(vec3(-.48,.84,.055));
  float cosine=dot(N,L),limb=1.-max(0.,dot(N,V));
  float daylight=smoothstep(-.145,.18,cosine);
  float diffuse=pow(max(cosine,0.),.68);
  vec2 q=coord+vec2(wind,0.);
  vec3 albedo=texture2D(land,coord).rgb,channels=texture2D(weather,coord).rgb;
  float cloud=texture2D(weather,q).r;
  float shade=texture2D(weather,q+vec2(-.001,.002)).r;
  float relief=channels.b-texture2D(weather,coord+vec2(-.00045,.00058)).b;
  float ocean=smoothstep(.01,.055,albedo.b-albedo.r);
  float reflection=pow(max(dot(N,normalize(V+L)),0.),105.)*ocean;
  vec3 oceanLight=vec3(1.,.86,.68)*reflection*.83;
  vec3 terrain=(albedo+oceanLight)*(.13+diffuse*1.49)*clamp(1.+relief*1.6,.45,1.4);
  terrain*=1.-shade*.58;
  vec3 cloudLight=vec3(.92,.96,1.)*(.21+1.53*diffuse)*clamp(1.+.45*(cloud-shade),.74,1.16);
  vec3 day=mix(terrain,cloudLight,cloud*.95);
  vec3 night=vec3(.001,.0028,.008)+albedo*.015+vec3(1.,.47,.11)*pow(channels.g,2.)*(1.-cloud)*.82;
  vec3 rgb=mix(night,day,daylight);
  rgb+=vec3(.015,.105,.275)*pow(limb,2.6)*(.2+daylight);
  rgb+=vec3(.18,.47,.85)*pow(limb,7.)*daylight;
  rgb+=vec3(.21,.052,.005)*exp(-abs(cosine)*28.)*(cloud+.17);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
}
function roughStone(){
 const map=texture(surfaceMaps[2])
 const material=new T.MeshStandardMaterial({map,color:0xd3c7bc,roughness:.91,metalness:.06,bumpMap:map,bumpScale:.023})
 return material
}
function stoneShape(j){
 const geo=new T.IcosahedronGeometry(1,7),p=geo.attributes.position
 for(let k=0;k<p.count;k++){
 let x=p.getX(k),y=p.getY(k),z=p.getZ(k)
 let r=.93+.113*Math.sin(4*x+j)*Math.cos(5*z-y)+.06*Math.cos(y*12-x*10)+.026*Math.sin(x*31-z*17)
 p.setXYZ(k,x*r*(.79+.068*j),y*r,z*r)}
 geo.computeVertexNormals();return geo}
function equipmentDetail(){
 let micro=texture(surfaceMaps[3]);micro.colorSpace=T.NoColorSpace
 for(let name of ['carbon','steel','alloy','shell','brass','rescue','solar']){
  let a=finishes[name]
  a.bumpMap=micro;a.bumpScale=.015;a.roughnessMap=micro
  a.roughness=name==='steel'?.55:name==='shell'?.42:.49
 }
 // Different reflectance on the glass, painted shell, and heat-treated engine shrouds.
 finishes.glass.map=null;finishes.glass.color.setHex(0x234454)
 finishes.alloy.metalness=.83;finishes.rescue.metalness=.32
 finishes.steel.envMapIntensity=1.24
}
function hullMarkings(parent){
 const c=document.createElement('canvas');c.width=512;c.height=176
 const b=c.getContext('2d');b.fillStyle='#202832';b.fillRect(0,0,512,176)
 b.fillStyle='#f6e9cd';b.font='bold 100px monospace';b.fillText('DZ–09',20,106);b.fillStyle='#ff662a'
 for(let i=0;i<5;i++)b.fillRect(349+i*30,34,15,77)
 b.fillStyle='#b7c9cb';b.font='bold 29px monospace';b.fillText('MAGNETIC RECOVERY',22,149)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let badge=new T.MeshStandardMaterial({map,metalness:.45,roughness:.51})
 for(let s of [-1,1]){
  let m=mesh(parent,new T.PlaneGeometry(1.45,.5),badge,3.05*s,1.229,.32)
  m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,s*Math.PI/2,0)
  for(let z of [-1.76,3.95]){
   let glow=flare(parent,s*3.05,1.22,z,.73,.73,s===1?0xff4014:0x38ebbc,.86)
   glow.name='running light'
  }}
}

