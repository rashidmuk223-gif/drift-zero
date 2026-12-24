function read(key,d){try{return JSON.parse(localStorage.getItem('drift0.'+key))||d}catch{return d}}
let stored=true
function write(key,data){try{localStorage.setItem('drift0.'+key,JSON.stringify(data))}catch{stored=false}}
const fresh=()=>({last:0,best:[],grades:[],gear:[0,0,0],credits:0,finished:false})
let profile=read('pilot',fresh()),saved=!!read('pilot',null)
let settings={quality:1,fov:69,assist:true,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,sens:50,volume:75,sound:true,music:53,effects:80,...read('settings',{})}
let mode='menu',time=0,prev=0,accum=0,drag=null,back=null,notice=0
const panel=$('panel'),num=v=>String(v).padStart(2,'0'),stats=[['o2','O₂'],['fuel','FUEL'],['hull','HULL']]
function add(parent,name,fn,style=''){
 let el=document.createElement('button');el.innerHTML=name;el.className=style;el.disabled=!fn
 el.onclick=()=>{powerAudio();sfx('select');fn?.()};parent.append(el);return el}
function view(m){
 clearAid();mode=m;drag=null;keys.clear();accum=0
 if(panel.open)panel.close()
 $('menu').hidden=m!=='menu';$('hud').hidden=m!=='fly'
 document.body.className=m==='menu'||m==='sub'?'':'flying'
 document.activeElement.blur()
 if(m!=='fly'&&document.pointerLockElement)document.exitPointerLock()
}
function dialog(tag,title,html,actions,escape,flight=false){
 view(flight?'paused':'sub');back=escape
 panel.innerHTML='<small>'+tag+'</small><h2>'+title+'</h2>'+html
 for(let [name,fn,style] of actions)add(panel,name,fn,style)
 panel.showModal();panel.scrollTop=0}
panel.oncancel=e=>{e.preventDefault();back?.()}
function home(){
 view('menu');$('nav').replaceChildren()
 let list=[['New game',newGame],['Continue',saved?()=>start(profile.last,profile.checkpoint):null],['Mission select',select],['Settings',()=>options(home)],['Controls',()=>controls(home)],['Credits',credits]]
 if(saved)list.unshift(list.splice(1,1)[0])
 list.forEach(([s,f],i)=>add($('nav'),s+'<span>'+(i===0?'→':f?'':'—')+'</span>',f,i===0?'primary':''))}
function newGame(){
 const reset=()=>{profile=fresh();start(0)}
 if(!saved)return reset()
 dialog('Pilot data','New game','<p>Start a fresh career? This replaces the current mission records, credits and equipment.</p>',[['Keep current pilot',home,'primary'],['Reset and launch',reset]],home)}
function select(){
 let actions=missions.map(([title,brief],i)=>[num(i+1)+'  /  '+title+'<b>'+(profile.grades[i]?profile.grades[i]+' · '+profile.best[i]:i&&!profile.best[i-1]?'LOCKED':'→')+'</b>',!i||profile.best[i-1]?()=>start(i):null,'btnline'])
 dialog('Halcyon array   /   Personal bests','Mission select','',[...actions,['Equipment bay',()=>shop(select)],['Main menu',home]],home)}
function options(ret,flight=false){
 dialog('Pilot preferences','Settings','<div id="prefs"></div>',[['Apply & back',ret,'primary']],ret,flight)
 for(let [key,name,a,b] of [['quality','Graphics',['Low','Medium','High']],['fov','Field of view',54,90],['sens','Look sensitivity',10,100],['assist','Flight assist'],['motion','Reduce motion'],['sound','Enable sound'],['volume','Master volume',0,100],['music','Music',0,100],['effects','Ship systems',0,100]]){
 let l=document.createElement('label');l.textContent=name
 let el=document.createElement(Array.isArray(a)?'select':'input')
 if(Array.isArray(a)){el.innerHTML=a.map(s=>'<option>'+s+'</option>').join('');el.selectedIndex=settings[key]}
 else if(b){el.type='range';el.min=a;el.max=b;el.value=settings[key];let out=document.createElement('output');out.textContent=el.value;l.append(out)}
 else{el.type='checkbox';el.checked=settings[key]}
 el.oninput=()=>{settings[key]=b?+el.value:a?el.selectedIndex:el.checked;if(b)l.querySelector('output').value=el.value;write('settings',settings);if(key==='sound')powerAudio();levels()}
 l.append(el);$('prefs').append(l)}}
function controls(ret,flight=false){
 let mapping=[['W / S','Thrust forward / reverse'],['A / D','Strafe left / right'],['E / Q','Ascend / descend'],['Drag / arrows','Look around'],['Z','Guided approach / cancel'],['F / Tab','Face target / cycle salvage'],['Click / G','Latch or release magnet'],['Right click / X','Launch attached mass'],['Space','Brake to a stop'],['1 / 2 / 3','Fine / cruise / full thrust'],['R','Use a repair kit'],['Shift','Boost after engine upgrade'],['Esc / P','Pause or resume']]
 dialog('Pilot manual','Controls',mapping.map(([a,b])=>'<div class="row"><small>'+a+'</small><span>'+b+'</span></div>').join('')+'<p>Follow amber arrows. Press Z for a guided approach, or F to face the target and W to fly. Click or press G when the cyan arrow appears. Manual thrust cancels the approach. Cargo stows automatically. Optional gold recorders replenish reserves. The magnet also moves loose panels.</p>',[['Back',ret,'primary']],ret,flight)}
function credits(){dialog('Independent student project','DRIFT//ZERO','<p>Original flight systems, industrial models, procedural worlds and synthesized score created for this project with Codex.</p><p>Spacecraft modeled in Blender 4.3. Three.js r160 · MIT. Anton by the Anton Project Authors · SIL Open Font License. Full notices and source files are included with the game.</p>',[['Main menu',home,'primary']],home)}
const upgrades=[['Flux coil','Extend reach by 8 m and strengthen the magnet.'],['Afterburner','Unlock Shift boost, then improve acceleration.'],['Reinforced hull','Reduce impact damage and add one repair kit.']]
function shop(ret,flight=false){
 let acts=upgrades.map(([name,detail],i)=>{
 let rank=profile.gear[i],cost=120+rank*100
 return ['<div>'+name+' • '+rank+'/2<span>'+detail+'</span></div><b>'+(rank===2?'MAX':cost+' CR')+'</b>',rank<2&&profile.credits>=cost?()=>{profile.credits-=cost;profile.gear[i]++;write('pilot',profile);sfx('fix');shop(ret,flight)}:null,'btnline']})
 dialog('Balance   /   '+profile.credits+' CR','Equipment bay','<p>Complete missions for credits. Replay to fund more upgrades.</p>',[...acts,['Back',ret,'primary']],ret,flight)}
function start(i,cp=null){
 if(!modelsReady){launchPending=[i,cp];$('loading').hidden=false;return}
 powerAudio();view('fly');begin(i);saved=true;profile.last=i;delete profile.checkpoint;write('pilot',profile)
 $('sector').textContent=num(i+1)+'  /  '+missions[i][0];$('toast').textContent='';notice=0;prev=performance.now()
 $('gauges').innerHTML=stats.map(([k,name])=>'<div class="gauge"><span>'+name+'</span><div><i id="'+k+'Bar"></i></div><span id="'+k+'Num"></span></div>').join('')
 $('brackets').replaceChildren()
 for(let b of bodies)if(b.grab||b.type==='socket'){b.tag=document.createElement('span');b.tag.className='pip';$('brackets').append(b.tag)}
 tell(missions[i][1],4);if(cp)recover(cp);else if(i===3)align=true;checkpoint();sfx('fix')}
function resume(){view('fly');prev=performance.now()}
function pause(){if(mode!=='fly'&&mode!=='paused')return
 checkpoint();dialog('Flight suspended  /  '+num(run.index+1),'Paused','<p>'+missions[run.index][1]+'</p>',[['Resume',resume,'primary'],['Restart mission',()=>start(run.index)],['Settings',()=>options(pause,true)],['Controls',()=>controls(pause,true)],['Save & exit',home]],resume,true)}
function finish(ok,reason){
 if(mode!=='fly')return
 delete profile.checkpoint;write('pilot',profile);let i=run.index,reward=0,grade='',final=ok&&i===missions.length-1
 if(ok){
 let speed=Math.max(0,Math.round((missions[i][3]-run.clock)*8))
 run.score+=speed+Math.round(ship.hull*4)+200
 grade=run.damage===0&&run.bonus&&speed?'S':run.damage<20&&speed?'A':ship.hull>=50?'B':'C'
 reward=140+40*i+run.bonus*90+(grade==='S'?80:0)
 profile.credits+=reward
 profile.best[i]=Math.max(profile.best[i]||0,run.score)
 if(!profile.grades[i]||'SABC'.indexOf(grade)<'SABC'.indexOf(profile.grades[i]))profile.grades[i]=grade
 profile.last=Math.min(i+1,missions.length-1);if(final)profile.finished=true;write('pilot',profile)
 }
 const result=()=>{
 const body='<p>'+(ok?final?'Your drive clears the debris belt. Halcyon is behind you.':'Recovery confirmed. The next sector is open.':reason+'. Restart with full reserves. Your upgrades are safe.')+'</p>'+
 [['Mission time',run.clock.toFixed(1)+' s'],['Recovered',run.count+' / '+run.quota],['Recorders',run.bonus],['Hull',Math.ceil(ship.hull)+'%'],['Score',run.score],...(ok?[['Rating',grade],['Salvage credit','+'+reward+' CR']]:[])].map(([k,v])=>'<div class="row">'+k+'<b>'+v+'</b></div>').join('')
 dialog(num(i+1)+' / '+missions[i][0],ok?final?'Escape complete':'Mission clear':'Signal lost',body,
 [...(ok?[[final?'Mission select':'Next mission →',final?select:()=>start(i+1),'primary']]:[]),['Equipment bay',()=>shop(result,true)],['Restart mission',()=>start(i),ok?'':'primary'],['Main menu',home]],home,true)}
 sfx(ok?'win':'loss');if(final&&!settings.motion)victory(result);else result()}
function tell(text,secs=2){notice=secs;$('toast').textContent=text}
function hud(dt){
 if((notice-=dt)<=0)$('toast').textContent=''
 let fw=look()
 for(let [k] of stats){let v=Math.ceil(ship[k]);$(k+'Num').textContent=v;let bar=$(k+'Bar');bar.style.width=v+'%';bar.className=v<25?'low':''}
 $('objective').textContent=missionObjective();if(!stored)$('sector').textContent='Storage blocked • Session only'
 $('tip').textContent=nav?guidance():''
 $('cargo').textContent='CARGO '+run.count+' / '+run.quota
 $('points').textContent=run.score+' PTS  ·  '+run.bonus+' REC'
 $('velocity').innerHTML='<strong>'+ship.v.length().toFixed(1)+'</strong> m/s<br>'+['','Fine','Cruise','Full'][ship.power]+'  /  '+(keys.has('Space')?'Braking':pilotAid.cruise?'Guided':boosting?'Boost':ship.thrust?'Thrust':'Drift')
 $('tools').innerHTML='<span style="color:var(--ice)">'+(cable?'Magnet active':'Magnet • '+range()+' m')+'</span><span>Repair × '+ship.patch+'   [R]</span><span>'+(profile.gear[1]?'Boost • Shift':'PWR '+ship.power+'   [1–3]')+'</span>'
 $('helpbar').textContent='Z  APPROACH    /    F  FACE    /    WASD + Q E  FLY    /    DRAG  LOOK    /    SPACE  BRAKE    /    G  GRAPPLE'
 $('hit').style.opacity=settings.motion?0:impact
 $('warning').textContent=warningText()||proximity()
 $('cross').className=aim||cable?'lock':''
 $('marker').hidden=true;$('compass').textContent=''
 for(let b of bodies)if(b.tag){
 let v=b.p.clone().project(camera)
 b.tag.hidden=b.dead||(!eligible(b)&&b.type!=='socket')||b.type==='socket'&&run.sockets[run.count]!==b||b===nav||b===aim||v.z>1||v.z<0||Math.abs(v.x)>.9||Math.abs(v.y)>.8
 b.tag.style.left=50+50*v.x+'%';b.tag.style.top=50-50*v.y+'%';b.tag.style.borderColor=b.type==='blackbox'?'#ffd666':'#73dfef'}
 paintGuidance()
}
function rotate(dx,dy){
 if(!dx&&!dy)return
 cancelCruise();align=false
 pilotAid.mx-=dx*settings.sens*.000067;pilotAid.my-=dy*settings.sens*.000067}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{if(mode!=='fly')return
 if(e.button===2){launch();return}
 drag={x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag||mode!=='fly')return
 let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.moved+=Math.abs(x)+Math.abs(y);drag.x=e.clientX;drag.y=e.clientY;rotate(x,y)}
canvas.onpointerup=e=>{if(drag&&drag.moved<6&&e.button===0)grapple();drag=null}
canvas.onpointercancel=()=>drag=null
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(mode==='outro'&&['Enter','Escape','Space'].includes(e.code)){e.preventDefault();finishFilm();return}
 if(mode==='paused'&&e.code==='KeyP'&&back===resume){resume();return}
 if(mode!=='fly')return
 e.preventDefault();keys.add(e.code)
 if(e.code==='Escape'||e.code==='KeyP')pause()
 if(e.code==='KeyF'){pilotAid.mx=pilotAid.my=0;align=true}
 if(e.code==='KeyZ')guideFlight()
 if(e.code==='Tab')cycle()
 if(e.code==='KeyG')grapple()
 if(e.code==='KeyX')launch()
 if(e.code==='KeyR')repair()
 if(/^Digit[123]$/.test(e.code))ship.power=+e.code.slice(-1)})
addEventListener('keyup',e=>keys.delete(e.code))
$('pause').onclick=pause
addEventListener('blur',()=>{if(mode==='fly')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='fly')pause();ac?.suspend()}else if(settings.sound)ac?.resume()})
function frame(now){
 let dt=clamp((now-prev)/1000,0,.115);prev=now
 if(mode==='fly'){
 accum+=dt;time+=dt
 while(accum>=dtSim&&mode==='fly'){tick(dtSim);accum-=dtSim}
 if(mode==='fly'){if((run.clock%6)<dt&&run.clock>2)checkpoint();updateLock();draw(time,false);hud(dt)}
 }else if(mode==='outro'){time+=dt;finalFrame(dt)}else if(mode==='menu'||mode==='sub'){if(!settings.motion)time+=dt;draw(time,true)}
 audioFrame();requestAnimationFrame(frame)}
let launchPending=null,modelsReady=false
home();draw(0,true);$('loading').hidden=true;requestAnimationFrame(frame)
function loadAsset(id){return new Promise((ok,fail)=>{let s=document.createElement('script');s.src=id+'.js';s.onload=ok;s.onerror=fail;document.head.append(s)})}
Promise.all(['array','hub'].map(loadAsset)).then(()=>{modelsReady=true;$('loading').hidden=true;if(launchPending!==null)start(...launchPending)}).catch(()=>{$('loading').hidden=false;$('loading').textContent='Missing ship data • Extract the whole game folder and reopen index.html.'})



