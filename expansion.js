// Additional fighters and traversal. Loaded after the core arena.
kits[2].splice(2,2,'Sliding Gate|Door Crush|Turnstile|Exit Rush|High Roller|Double Down|Lucky Draw|Casino Floor','prsd|rbhv')
kits[3].splice(2,2,'Stockpile|Soul Fire|Focus Strike|Body Repel|Fatal Touch|Drill|Spike Wrath|Violet Chamber|Windmill|Face Blitz|Tendril Grab|Counter Strike','jfxp|hjsv|odps')
kits[4].splice(2,2,'Despair|Quiet|Rebuttal|Suppress','jpsd')
kits[5].splice(2,2,'Petal Draw|Spirit Sweep|Flash|Wind Up|Moon Blade|Twin Dive|Starfall|Bloom','ljxo|bdsk')
let jobs=[],flashes=0,guardUntil=0,finisher=false,spin=0,touch=0,cinema=0,
    gamble=0,form=0,strike=0,secondWeapons=[],pet,gear,room=''
const later=(delay,fn)=>jobs.push({at:time+delay,fn})
const gap=a=>hero.position.distanceTo(a.position)
const heading=()=>new V(Math.sin(hero.rotation.y),0,Math.cos(hero.rotation.y))
const aim=a=>a.position.clone().sub(hero.position).setY(0).normalize()
function targets(range,cone=-2){
  return enemies.filter(a=>a.hp&&gap(a)<=range&&aim(a).dot(heading())>=cone).sort((a,b)=>gap(a)-gap(b))
}
function hit(a,n,push=0,stun=.35){
  if(!enemies.includes(a)||!a.hp)return
  if(a.stun<=time&&!stage){
    if(a.mode==='Block'){say('Guarded');return}
    if(a.mode==='Dodge'&&time>=a.next){
      a.next=time+2;a.vel.set(aim(a).z*32,0,-aim(a).x*32);a.stun=time+.4;say('Dodged');return
    }
    if(a.mode==='Counter'&&time>=a.next&&gap(a)<4){
      a.next=time+2;hurt(hero,9,aim(a).negate(),16,.55);return
    }
  }
  hurt(a,n,aim(a),push,stun)
}
function slice(a,color= kits[id][1]){
  const p=a.position.clone();p.y+=1.3
  flash(p,color,new V(3,.09,.11),.27,cube,heading())
  trails.at(-1).mesh.rotateZ(Math.random()*2-1)
}
function series(a,n,total,interval=.1){
  for(let j=0;j<n;j++)later(j*interval,()=>{
    if(!enemies.includes(a))return
    strike=time+.1;slice(a);hit(a,total/n,j===n-1?5:0)
  })
}
function meshBall(parent,x,y,z,w,h,d,color){
  const b=new T.Mesh(orb,mats[color+':true']??=new T.MeshBasicMaterial({color}))
  b.position.set(x,y,z);b.scale.set(w,h,d);parent.add(b);return b
}
function equip(){releaseGrab()
  jobs=[];flashes=guardUntil=spin=touch=cinema=gamble=form=strike=0
  secondWeapons=[];pet=gear=null;room='';hero.ground=0;document.getElementById("shape").textContent="[E] Balanced"
  $('shape').hidden=id!==3
  if(id===3){
    for(const arm of [0,2]){
      const hook=new T.Group();hero.parts[arm].add(hook);secondWeapons.push(hook)
      for(let i=0;i<8;i++)box(hook,0,-.7-.1*i,-i*i*.012,.13,.16,.18,0xffd86e,true)
    }
  }
  if(id===4||id===5){
    gear=new T.Group();hero.parts[2].add(gear);gear.position.y=-.63
    if(id===4){
      box(gear,0,0,.5,.105,.105,3.9,0xedbc82)
      box(gear,0,0,2.5,.18,.09,.52,0xf4f5ff,true)
    }else{
      box(gear,0,0,.4,.11,.11,1,0x311829)
      box(gear,0,0,.7,.43,.43,.08,0xffba65)
      box(gear,0,0,1.8,.08,.16,2.2,0xff96d8,true)
      pet=new T.Group();hero.add(pet)
      meshBall(pet,0,0,0,.57,.78,.48,0xfff6ff)
      meshBall(pet,0,.72,0,.54,.53,.52,0xffffff)
      meshBall(pet,0,.75,.47,.3,.24,.13,0x241129)
      meshBall(pet,0,.75,.59,.12,.15,.04,0xff48ac)
      for(let i=0;i<9;i++){
        const r=.34-i*.028
        meshBall(pet,.22*Math.sin(i*.7),-.52-i*.16,-i*.09,r,.25,r,0x100b18)
        for(let j=-3;j<=3;j++)meshBall(pet,j*(.15+i*.019),1.06-.2*i,-.25-.08*i,.09,.21,.1,0xffffff)
      }
    }
  }
}
function changeShape(){
  form=(form+1)%4
  $('shape').textContent='[E] '+['Balanced','Long arms','Heavy fists','Runner'][form]
}
function superKey(){
  if(id===4){
    if(time<lock||(!fastMode()&&cd[4]>time))return
    guardUntil=time+2;finisher=true;cd[4]=time+15;say('Final counter • 2s');return
  }
  if(id===3&&stage===1){
    if(time<lock)return
    lock=time+.5
    const a=targets(4,.25)[0]
    if(!a)return say('Face a nearby target')
    emberEffect('x',aim(a),4);effect('x');hit(a,12)
    if(++flashes<2)return say('Flash 1 / 2')
    flashes=0;stage=2;duration=30;cd=[];effect('awaken');say('Twin hooks');return
  }
  if(!stage)flashes=0
  awaken()
}
const fastMode=()=>$('fast').checked
function counter(a){
  if(time>=guardUntil)return false
  guardUntil=0
  const final=id===4&&finisher,delay=final?2:.65
  lock=time+delay;cinema=lock
  for(const enemy of enemies)enemy.stun=lock+.2
  const dir=aim(a)
  if(final){
    say('Final exchange')
    for(let i=0;i<10;i++)later(i*.17,()=>{
      const actor=i%2?a:hero
      actor.swing=time+.24;actor.span=.24;actor.move='j'
      burst(i%2?hero:a,1);effect('hit')
    })
  }else{
    say(id===4?'Rebuttal':'Time fracture')
    later(.28,()=>hero.position.copy(a.position).addScaledVector(dir,1.2))
  }
  later(delay,()=>{strike=time+.24;slice(a);hit(a,final?100:id===4?14:100,26)})
  return true
}
const casino=new T.Group();sky.add(casino)
for(let i=0;i<12;i++){
  const wall=new T.Group();casino.add(wall);wall.rotation.y=i*Math.PI/6
  box(wall,0,2,-11.9,5.8,4,.22,0x571832)
  box(wall,0,4,-11.7,6,.15,.2,0xffca51,true)
  sign(wall,i%2?'777':'CASINO',0,3,-11.6,'#ab1748',4,1.4)
  for(let j=-1;j<=1;j++){
    box(wall,j*1.5,1,-11.5,1.3,2,.65,0x172035)
    box(wall,j*1.5,1.4,-11.14,1,.64,.05,j?0xfbb639:0x32edb7,true)
  }
}
function openRoom(type){
  room=type;domain=time+10;for(const a of targets(12))a.captured=domain;center.copy(hero.position);sky.position.copy(center);sky.visible=true
  casino.visible=type==='Casino';sky.material.color.set(type==='Casino'?0x300f1d:type==='Violet'?0x6500ad:0x10072c)
  floor.material.color.set(type==='Casino'?0x094435:type==='Violet'?0x401170:0x10092a)
  sky.rotation.y=0
}
function gate(pos,dir){
  for(let side of [-1,1]){
    const p=pos.clone().addScaledVector(new V(dir.z,0,-dir.x),side*1.45);p.y+=1.6
    flash(p,0x159344,new V(2,3.3,.22),.85,cube,dir)
    trails.at(-1).mesh.material.blending=T.NormalBlending
    flash(p.clone().add(new V(0,.72,0)),0x98ffe4,new V(1.2,.7,.26),.65,cube,dir)
  }
}
function extraSkill(i){
  const k=kits[id][3].split('|')[stage][i],dir=heading()
  const a=targets(16,.08)[0],point=hero.position.clone().addScaledVector(dir,2)
  lock=time+.46;cd[i]=time+[3,5,7,9][i];step=0
  hero.move=k;hero.span=.45;hero.swing=lock;hero.heading=hero.rotation.y
  effect(k);say(kits[id][2].split('|')[stage*4+i])
  if(id===2){
    gate(a?a.position:point,dir)
    if(stage){
      const roll=1+Math.floor(Math.random()*7)
      say('Roll '+roll+(roll===7?' • Jackpot!':''))
      if(roll===7){gamble=time+6;hero.hp=100;cd=[]}
      if(i===3)openRoom('Casino')
      if(i===2)hero.hp=Math.min(100,hero.hp+roll*4)
      for(const b of targets(i===3?12:9))hit(b,14+roll*2,12)
    }else{
      if(i===3)hero.vel.copy(dir).multiplyScalar(36)
      for(const b of targets([12,6,5,8][i],i===2?-2:.35)){
        hit(b,[9,16,13,15][i],i===0?-6*Math.max(0,gap(b)-2):18)
      }
    }
  }
  if(id===3&&!stage){
    if(i===0)for(const b of targets(5))series(b,4,16)
    if(i===1){emberEffect('f',dir,13);for(const b of targets(13,.8))hit(b,17,8)}
    if(i===2){
      flash(point,0xac37ff,new V(.7,.7,6),.52,cube,dir)
      later(.18,()=>{emberEffect('x',dir,4);for(const b of targets(6,.35))hit(b,19,12)})
    }
    if(i===3){
      for(let j=0;j<12;j++){
        const p=hero.position.clone().addScaledVector(dir,j*.8);p.y+=1.4+.3*Math.sin(j)
        flash(p,0x7632aa,new V(.82,.82,.95),.88)
        trails.at(-1).mesh.material.blending=T.NormalBlending
        if(j===11){
          flash(p.addScaledVector(dir,1),0xffd596,new V(1,1,1),.85,ring,dir)
          flash(p,0x110514,new V(.85,.85,.18),.8,orb,dir)
          trails.at(-1).mesh.material.blending=T.NormalBlending
        }
      }
      for(const b of targets(11,.74))hit(b,14,-4*Math.max(0,gap(b)-2))
    }
  }else if(id===3&&stage===1){
    if(i===0){touch=time+4;say('Fatal touch • 4s')}
    if(i===1){hero.vel.copy(dir).multiplyScalar(32);if(a&&gap(a)<9)series(a,6,30)}
    if(i===2)for(const b of targets(9)){
      flash(b.position,0xad4aff,new V(.55,6,.55),.65,cube);hit(b,28,6)
    }
    if(i===3){openRoom('Violet');for(const b of targets(12))hit(b,22,0,3)}
  }else if(id===3){
    if(i===0){
      spin=time+3;lock=spin
      later(3,()=>{for(const b of targets(7))series(b,8,56,.075)})
    }
    if(i===1){
      if(!a){cd[i]=0;lock=time;return say('Face a nearby target')}
      grab={target:a,start:time,held:false}
      hero.vel.set(0,0,0);lock=time+2
      flash(point,0xfff877,new V(.2,.2,8),.3,cube,aim(a))
    }
    if(i===2&&a){
      flash(hero.position.clone().lerp(a.position,.5).add(new V(0,1,0)),0xffd369,new V(.22,.22,gap(a)),.6,cube,aim(a))
      hit(a,18,-6*Math.max(0,gap(a)-1.5))
    }
    if(i===3){guardUntil=time+2;finisher=false}
  }
  if(id===4){
    if(i===0&&a&&gap(a)<=5)series(a,5,10)
    if(i===1){
      const b=targets(5).find(b=>aim(b).dot(dir)<-.1)
      if(!b)return say('Need a target behind you')
      hero.rotation.y+=Math.PI;series(b,5,10)
      later(.48,()=>{b.position.copy(hero.position).addScaledVector(dir,3);b.vel.set(0,0,0)})
    }
    if(i===2){guardUntil=time+2;finisher=false}
    if(i===3){say('What are you hiding?');hero.vel.copy(dir).multiplyScalar(35);if(a&&gap(a)<10)series(a,5,10)}
  }
  if(id===5){
    const pink=0xff53ad
    if(i===2)emberEffect('x',dir,5)
    if(i===3){lock=time+.95;flash(point,pink,new V(2,2,2),.92)}
    if(i===1)pet.lunge=time+.6
    later(i===3?.9:0,()=>{
      burst(hero,stage?10:6,pink)
      for(const b of targets(stage?10:[5,8,5,7][i],i===1?-2:.1)){
        slice(b,pink);hit(b,[14,16,20,25][i]+stage*13,12)
      }
    })
  }
}

function terrain(a,dt){
  if(ramp){
    a.position.x=T.MathUtils.clamp(a.position.x,.32-ramp.w,ramp.w-.32)
    a.position.z=T.MathUtils.clamp(a.position.z,.32-ramp.d,ramp.d-.32)
    a.position.y=a.ground=0
    return
  }
  const p=a.position
  p.x=T.MathUtils.clamp(p.x,-edge,edge);p.z=T.MathUtils.clamp(p.z,-edge,edge)
  if(sky.visible)return
  let height=0
  const prev=a.last||p
  for(const b of blocks){
    if(Math.abs(p.x-b.x)>b.w||Math.abs(p.z-b.z)>b.d)continue
    if((a.ground||0)>=b.h-.01){height=Math.max(height,b.h);continue}


    if(height<b.h){
      if(Math.abs(prev.x-b.x)>=b.w-.001&&Math.abs(prev.z-b.z)<b.d-.001)p.x=b.x+Math.sign(prev.x-b.x)*(b.w+.001)
      else p.z=b.z+(Math.sign(prev.z-b.z)||1)*(b.d+.001)
    }
  }
  a.ground=Math.max(height,(a.ground||0)-dt*17)
  if(a===hero)p.y=a.ground
  a.last=p.clone()
}
function updateExtra(dt){
  const ready=jobs.filter(j=>time>=j.at);jobs=jobs.filter(j=>time<j.at)
  for(const job of ready)job.fn()
  if(!stage){touch=spin=0}
  if(grab)advanceBlitz(dt)
  if(time<touch)for(const a of targets(1.85))if(a.mode!=='Immortal')hit(a,100)
  for(const w of secondWeapons)w.visible=stage===2
  if(id===3){
    for(const n of [0,2])hero.parts[n].scale.set(form===2?2:1,form===1?1.85:1,form===2?2:1)
    if(time<spin){hero.rotation.y=time*21;hero.parts[0].rotation.z=1.55;hero.parts[2].rotation.z=-1.55}
  }
  if(gear){
    gear.position.z=time<strike?.8:0
    gear.rotation.x=id===4?.35*Math.sin(time*(lock>time?32:2)):-.6+Math.sin(time*12)*(lock>time?1:0)
  }
  if(pet)pet.position.set(1.3,2.4+.22*Math.sin(time*3),pet.lunge>time?3:-.8)
}
function extraUI(){
  if(id===4||id===3&&stage===1){
    const remaining=Math.ceil((cd[4]||0)-time)
    $('power').textContent=id===4?'[G] Final counter '+(remaining>0&&!fastMode()?remaining+'s':''):'[G] Land two flashes • '+flashes+'/2'
    $('power').style.background='#573292'
  }
}


function avoidWalls(look){
  const line=C.position.clone().sub(look)
  const sample=new V()
  for(let i=1;i<=24;i++){
    sample.copy(look).addScaledVector(line,i/24)
    if(blocks.some(b=>sample.y<b.h+.15&&Math.abs(sample.x-b.x)<b.w-.2&&Math.abs(sample.z-b.z)<b.d-.2)){
      C.position.copy(look).addScaledVector(line,(i-1)/24)
      C.position.y+=1
      break
    }
  }
}

const edge=Math.sqrt(2000000)*.3048/2
const panels=document.createElement('button')
panels.style.cssText='position:absolute;top:16px;left:50%;transform:translateX(-50%);z-index:5'
panels.textContent='Hide panels'
document.body.append(panels)
panels.onclick=()=>{
  const hide=!audioUI.hidden
  for(const panel of [audioUI,document.querySelector('aside'),$('help')])panel.hidden=hide
  panels.textContent=hide?'Show panels':'Hide panels'
  panels.blur()
}
const parts=[]
function tile(x,y,z,w,h,d,color){parts.push([x,y,z,w,h,d,color])}
tile(0,-.32,0,2*edge,.6,2*edge,0x282a43)
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  const x=i*48,z=j*48
  if(!i&&!j)continue
  for(let k=-20;k<=20;k+=8){
    tile(x+k,.01,z,.16,.018,3,0xffcd68)
    tile(x,.01,z+k,3,.018,.16,0xffcd68)
  }
  for(const dx of [-12,12])for(const dz of [-12,12]){
    const a=x+dx,b=z+dz
    if(Math.max(Math.abs(a),Math.abs(b))<42)continue
    const park=Math.abs(i+j*3+Math.sign(dx)+Math.sign(dz))%4===0
    tile(a,.02,b,15,.04,15,park?0x247353:0x60627b)
    if(park){
      for(let n=-1;n<=1;n++){
        const tx=a+n*5,tz=b+Math.cos(n*3)*4
        tile(tx,1.6,tz,.62,3.2,.62,0x6b3928)
        tile(tx,3.6,tz,3.7,2.6,3.7,0x168458)
        tile(tx,5.3,tz,2.7,1.8,2.7,0x49b076)
      }
    }else{
      const h=9+Math.floor(Math.random()*7)*4
      blocks.push({x:a,z:b,w:6.4,d:6.4,h})
      tile(a,h/2,b,12,h,12,0x242747)
      tile(a,h-.2,b,12.1,.28,12.1,0x7999dc)
      for(let y=3;y<h-1;y+=4)for(let side of [-1,1]){
        const tint=Math.random()<.4?0xffb86d:0x5586c9
        tile(a,y,b+side*6,9,1.1,.08,tint)
        tile(a+side*6,y,b,.08,1.1,9,tint)
      }
    }
  }
}
const city=new T.InstancedMesh(cube,new T.MeshStandardMaterial(),parts.length)
parts.forEach(([x,y,z,w,h,d,c],i)=>{
  city.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  city.setColorAt(i,new T.Color(c))
})
S.add(city)
function movementPose(a,walk,u){
  if(u)return
  const climb=false
  const phase=climb?ramp.progress*ramp.angle*5:time*12
  for(let j=0;j<4;j++){
    const limb=a.parts[j],arm=j%2===0,side=j<2?1:-1
    if(arm&&a===hero&&keys.KeyF)continue
    if(climb)limb.rotation.x=(arm?-.4:-.3)+Math.cos(phase)*side*(arm?.58:-.68)
    else if(walk)limb.rotation.x=Math.sin(phase)*side*(arm?.73:-.91)-(arm?.24:0)
    else if(arm)limb.rotation.x=-.33+.07*Math.sin(time*3)
    limb.rotation.z=arm?side*(.13+.045*Math.sin(time*3)):0
  }
  a.rotation.z=walk?.055*Math.sin(phase):.015*Math.sin(time*2)
}


let grab=null
function releaseGrab(){
  if(!grab)return
  const a=grab.target
  if(grab.held){
    a.stun=Math.min(a.stun,time)
    a.position.y=a.ground||0
    a.rotation.x=0
  }
  hero.position.y=hero.ground||0
  hero.rotation.x=0
  grab=null
}
function advanceBlitz(dt){
  const {target:a,start}=grab
  if(stage!==2||!a.hp||!enemies.includes(a)){
    releaseGrab();lock=time;return
  }
  if(!grab.held){
    const dir=aim(a)
    hero.position.addScaledVector(dir,Math.min(42*dt,Math.max(0,gap(a)-1.12)))
    terrain(hero,0)
    if(gap(a)>1.55){
      if(time-start>.45){releaseGrab();lock=time;say('Missed')}
      return
    }
    grab.held=true
    grab.at=time
    grab.dir=dir.lengthSq()?dir:heading()
    a.air=0;a.vel.set(0,0,0)
    lock=time+1.51
    a.stun=lock+.1
    effect('hit');say('Grab')
  }
  const t=time-grab.at,dir=grab.dir
  const jump=Math.max(0,Math.min(3,(t-.18)/.44))
  const arc=Math.sin(Math.PI*(jump%1))*(jump>=2?3.6:1.85)
  const slam=Math.max(0,Math.min(1,(t-1.28)/.22))
  hero.rotation.y=Math.atan2(dir.x,dir.z)
  hero.vel.set(0,0,0)
  hero.position.addScaledVector(dir,dt*(t<.18?7:2.2))
  terrain(hero,0)
  hero.position.y=(hero.ground||0)+arc
  hero.rotation.x=.55*slam
  for(const j of [0,2]){
    hero.parts[j].rotation.set(-1.65-arc*.17+slam*.8,0,j===0?-.47:.47)
  }
  a.position.copy(hero.position).addScaledVector(dir,1.13)
  a.ground=hero.ground||0
  a.position.y+=.32+arc*.14
  a.rotation.y=hero.rotation.y+Math.PI
  a.rotation.x=-slam*1.3
  if(t>=1.5){
    releaseGrab()
    hit(a,36,18,.85)
    burst(a,4,0xffd86e)
    effect('c');say('Downslam')
  }
}

// Interior geometry uses the same building centers and roof elevations as terrain.
let ramp=null
function nearbyRamp(){
  if(grab||sky.visible||time<lock||time<spin)return
  const p=hero.position
  return blocks.find(b=>{
    const dx=Math.abs(p.x-b.x)-b.w,dz=Math.abs(p.z-b.z)-b.d
    return Math.max(dx,dz)<.65 && (Math.abs(p.y-b.h)<.1 ||
      (p.y<.2&&Math.max(dx,dz)>-.2))
  })
}
function enterRamp(b){
  if(!b||ramp)return
  const roof=hero.position.y>.5
  const entry=roof?new V(b.x,0,b.z+b.d+.1):hero.position.clone()
  const count=Math.max(2,Math.round(b.h/4))
  b.rooms??=Array.from({length:count},()=>({occupied:Math.random()<.55}))
  ramp={b,entry,roof,count,outside:enemies,w:Math.max(3,b.w-.55),d:b.d-.55}
  enemies=[]
  showFloor(roof?count:1)
}
function clearRoom(){
  if(!ramp.scene)return
  for(const a of enemies){
    if(a.blob){
      const state=ramp.b.rooms[ramp.level-1]
      state.hp=a.hp;state.grade=a.grade;state.kit=a.kit
    }
    remove(a)
  }
  enemies=[]
  for(const m of ramp.labels){m.material.map.dispose();m.material.dispose();m.geometry.dispose()}
  hero.removeFromParent()
  S.add(sky,shrine)
}
function showFloor(level){
  clearRoom()
  const r=ramp
  r.level=level
  const scene=r.scene=new T.Scene()
  const {w,d,b,count}=r
  r.labels=[]
  scene.background=new T.Color(0x172436)
  scene.add(new T.HemisphereLight(0xffffff,0xb3c7ff,2.1))
  const tint=[0x27687b,0x744571,0x355682][level%3]
  box(scene,0,-.1,0,w*2,.2,d*2,0x3a495b)
  for(let i=1-w;i<w;i++)box(scene,i,.005,0,.016,.01,d*2,0x6a7889)
  for(let i=1-d;i<d;i++)box(scene,0,.005,i,w*2,.01,.016,0x6a7889)
  for(const side of [-1,1]){
    box(scene,side*w,2,0,.1,4,d*2,tint)
    box(scene,0,2,side*d,w*2,4,.1,tint)
    for(let j=-d+1;j<d;j+=2){
      box(scene,side*(w-.07),2,j,.05,2,1.7,0x91bad4,true)
      box(scene,side*(w-.1),1.1,j,.08,.3,1.7,0x29435b)
    }
    const x=side*w*.52
    box(scene,x,1.2,-d+.08,2,2.4,.14,0x142138)
    for(let j=0;j<5;j++)box(scene,x,.08+j*.14,-d+1.4-j*.24,1.8,.16,.26,0x879cb0)
    const title=side>0?(level===count?'T  ROOF':'T  UP'):(level===1?'Y  STREET':'Y  DOWN')
    r.labels.push(sign(scene,title,x,2.75,-d+.18,2.6,.65,side>0?'#087974':'#584596'))
    box(scene,x,3.6,0,.17,.08,d*1.5,0xcffaff,true)
  }
  scene.add(hero,sky,shrine)
  hero.position.set(0,0,Math.min(2,d*.45));hero.last=hero.position.clone()
  hero.ground=hero.jumpHeight=hero.jumpSpeed=0;hero.vel.set(0,0,0)
  yaw=0;hero.rotation.y=Math.PI
  const state=b.rooms[level-1]
  if(state.occupied&&state.hp!==0){
    const a=makeCurse(0,-d*.48,state.kit??Math.floor(Math.random()*6),state.grade)
    a.hp=state.hp??a.maxHp;a.next=time+1.4
    a.floorState=state
  }
  say('Floor '+level+' / '+count)
}
function switchFloor(delta){
  if(grab||time<lock||sky.visible||time<spin)return
  const next=ramp.level+delta
  if(next<1||next>ramp.count)leaveRamp(next>ramp.count)
  else showFloor(next)
}
function leaveRamp(roof){
  if(!ramp)return
  const {b,entry,outside}=ramp
  clearRoom()
  enemies=outside
  ramp=null
  S.add(hero)
  hero.position.copy(roof?new V(b.x,b.h,b.z):entry)
  hero.ground=hero.position.y;hero.last=hero.position.clone()
  hero.vel.set(0,0,0);hero.jumpSpeed=hero.jumpHeight=0
  say(roof?'Rooftop • T to enter':'Street level')
}

function jumpTick(dt){
  const h=hero
  if(grab){h.jumpHeight=h.jumpSpeed=0;return}
  h.jumpSpeed=(h.jumpSpeed||0)-14*dt
  h.jumpHeight=Math.max(0,(h.jumpHeight||0)+dt*h.jumpSpeed)
  if(!h.jumpHeight)h.jumpSpeed=0
  h.position.y=(h.ground||0)+h.jumpHeight
}
function populate(){
  const spots=[[0,-9],[16,0],[-17,0],[0,22]]
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    if((i||j)&&(i+j)%2===0)spots.push([48*i,48*j])
  }
  spots.forEach(([x,z],n)=>makeCurse(x,z,n%kits.length,4-n%4))
}
function makeCurse(x,z,n,grade=1+Math.floor(Math.random()*4)){
    const kit=n%kits.length,color=kits[kit][1]
    const a=fighter(color,'Grade '+grade)
    if(ramp)ramp.scene.add(a)
    a.grade=grade
    a.hp=a.maxHp=140-20*grade
    for(const child of a.children)child.visible=child===a.tag||child===a.bar
    a.blob=new T.Group();a.add(a.blob)
    meshBall(a.blob,0,1,0,1.6,1.18,1.4,color)
    for(let j=0;j<7;j++)meshBall(a.blob,Math.sin(j*.898),.48,Math.cos(j*.898),.71,.53,.71,color)
    for(const x of [-.56,.56]){
      meshBall(a.blob,x,1.4,1.07,.38,.47,.24,0x241133)
      meshBall(a.blob,x,1.4,1.28,.13,.22,.1,0xfff6ec)
    }
    a.position.set(x,0,z);a.kit=kit;a.slot=0;a.next=1
    enemies.push(a)
    return a
}
function curseTurn(a,dt,dist,dir){
  a.blob.scale.y=1+.09*Math.sin(time*6+a.kit)
  if(dist>15||a.stun>time||sky.visible&&a.captured!==domain){a.cast=null;return}
  const kit=kits[a.kit],k=kit[3][a.slot],range=({p:10,r:8,f:9,d:7,s:5})[k]||3
  dir.y=0;dir.normalize()
  if(!a.cast){
    if(dist>range*.8)a.position.addScaledVector(dir,dt*(3.6-.35*a.grade))
    if(dist<=range&&time>=a.next){
      a.cast=time+.42+.1*a.grade
      say('Curse • '+kit[2].split('|')[a.slot])
      burst(a,range,kit[1])
    }
    return
  }
  a.blob.scale.y=.65
  if(time<a.cast)return
  a.cast=null;a.next=time+1.4+.3*a.grade;a.slot=(a.slot+1)%4
  effect(k)
  if(k==='d')a.vel.copy(dir).multiplyScalar(25)
  if(dist>range+.4||hero.jumpHeight>.45||counter(a)||keys.KeyF)return
  const power=k==='p'?-Math.max(0,dist-1)*6:k==='r'?32:5
  const damage=({k:7,j:8,r:10,p:5,f:9,x:12,s:7,d:8})[k]||6
  if(k==='p'||k==='f'||k==='x'){
    const pos=a.position.clone().lerp(hero.position,.5);pos.y+=.2
    flash(pos,kit[1],new V(.15,.15,dist),.34,cube,dir)
  }else slice(hero,kit[1])
  hurt(hero,Math.round(damage*(1.8-.25*a.grade)),dir,power,k==='s'?.65:.2)
}

