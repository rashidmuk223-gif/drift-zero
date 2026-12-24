let ac,master,music,systems,drive,grip,room,seq=0,alarm=0
function powerAudio(){
 if(!settings.sound)return
 if(ac){ac.resume();levels();return}
 ac=new AudioContext()
 function bus(target=ac.destination){let a=ac.createGain();a.connect(target);return a}
 let limiter=ac.createDynamicsCompressor();limiter.connect(ac.destination)
 master=bus(limiter);music=bus(master);systems=bus(master);drive=bus(systems);grip=bus(systems);room=bus(systems)
 drive.gain.value=grip.gain.value=0;room.gain.value=.032
 let noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),arr=noise.getChannelData(0)
 for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
 function air(g,f){let src=ac.createBufferSource(),filter=ac.createBiquadFilter();src.loop=true;src.buffer=noise;filter.frequency.value=f;src.connect(filter).connect(g);src.start()}
 air(room,580);air(drive,285)
 for(let [g,f] of [[drive,52],[grip,114],[grip,117],[room,46],[room,69]]){
 let a=ac.createOscillator();a.type='sine';a.frequency.value=f;a.connect(g);a.start()}
 levels()
 setInterval(()=>{
 if(!settings.sound||document.hidden||ac.state!=='running')return
 let base=[55,41.203,49,36.71][Math.floor(seq/8)%4]
 if(seq%8===0)for(let r of [1,1.5,3,4.01])tone(base*r,6,.043,'sine',base*r,0,.24,music)
 if(seq%2===0||mode==='fly'&&run.index>1)tone(base*[6,8,9,12,8,6,4,9][seq%8],1.65,.023,'triangle',base*6,Math.sin(seq)*.53,0,music)
 seq++},575)}
function levels(){if(!ac)return
 master.gain.setTargetAtTime(settings.sound?settings.volume/100:0,ac.currentTime,.03);music.gain.value=settings.music/100;systems.gain.value=settings.effects/100}
function tone(f,d,v,w='sine',to=f,pan=0,delay=0,bus=systems){
 if(!ac||!settings.sound)return
 let a=ac.createOscillator(),b=ac.createGain(),p=ac.createStereoPanner(),t=ac.currentTime+delay
 a.type=w;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(to,t+d)
 p.pan.value=pan;b.gain.setValueAtTime(.00001,t);b.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,d*.23));b.gain.exponentialRampToValueAtTime(.00001,t+d)
 a.connect(b).connect(p).connect(bus);a.start(t);a.stop(t+d)}
function sfx(id,p){
 if(!ac)return
 let pan=p&&ship?clamp(p.clone().sub(ship.p).normalize().dot(right()),-1,1):0
 switch(id){
 case 'hit':tone(134,.68,.43,'triangle',22,pan);tone(480,.18,.09,'sawtooth',36,pan);break
 case 'grab':tone(91,.43,.19,'triangle',726);tone(730,.18,.06,'sine',920,0,.21);break
 case 'off':case 'throw':tone(530,.35,.145,'triangle',48);break
 case 'deny':tone(142,.18,.1,'square',95);break
 case 'collect':case 'fix':case 'win':[330,494,660,830,988].slice(0,id==='win'?5:3).forEach((f,i)=>tone(f,.44,.11,'sine',f,0,.094*i));break
 case 'loss':tone(142,1.6,.21,'triangle',30);break
 default:tone(675,.105,.063,'sine',550)
 }}
function audioFrame(){
 if(!ac)return
 let active=mode==='fly',t=ac.currentTime
 drive.gain.setTargetAtTime(active?.129*ship.thrust:0,t,.055)
 grip.gain.setTargetAtTime(active&&cable?.038:0,t,.04)
 room.gain.setTargetAtTime(active&&run.index===3?.055:.025,t,.25)
 if(active&&Math.min(ship.o2,ship.hull,ship.fuel)<22&&t>alarm){alarm=t+2;tone(960,.16,.065);tone(770,.16,.054,'sine',770,0,.2)}
}
