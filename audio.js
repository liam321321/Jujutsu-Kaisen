const audioUI=document.createElement('details')
audioUI.style.cssText='position:absolute;left:3%;top:226px;background:#101126f5;padding:12px;border-radius:9px;width:240px;z-index:3'
audioUI.innerHTML=`<summary>♫　AUDIO</summary>
<select id="track" aria-label="Music"><option>Crossing Rush · Original</option><option>Where Our Blue Is</option><option>AIZO</option><option>SPECIALZ</option></select>
<button id="playback">Pause music</button> <button id="loadSong" hidden>Load file</button>
<input id="songFile" type="file" accept="audio/*" hidden>
<label>Music <input id="musicVol" type="range" value="32"></label>
<label>Effects <input id="fxVol" type="range" value="65"></label>
<div id="songInfo" style="overflow-wrap:anywhere;font-size:12px"></div>`
document.body.append(audioUI)
const control=id=>document.getElementById(id)
let ctx,noise,score,effects,beat=0,nextBeat=0,playing=true
const playerAudio=new Audio(),songs=new Map()
playerAudio.loop=true
function volume(){
  playerAudio.volume=control('musicVol').value/100
  if(ctx){
    effects.gain.value=control('fxVol').value/100
    score.gain.value=playing&&!control('track').selectedIndex?playerAudio.volume:0
  }
}
function unlock(){
  if(!ctx){
    ctx=new AudioContext()
    score=ctx.createGain();effects=ctx.createGain()
    const limiter=ctx.createDynamicsCompressor()
    score.connect(limiter);effects.connect(limiter);limiter.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    volume()
    setInterval(sequence,45)
  }
  if(ctx.state==='suspended')ctx.resume()
}
for(const event of ['pointerdown','keydown'])addEventListener(event,unlock,true)
function sound(type,start,end,length,loud,delay=0,bus=effects){
  if(!ctx)return
  const t=ctx.currentTime+delay,g=ctx.createGain()
  let src,pitch
  if(type==='noise'){
    src=ctx.createBufferSource();src.buffer=noise
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass';filter.Q.value=.8
    src.connect(filter);filter.connect(g);pitch=filter.frequency
  }else{
    src=ctx.createOscillator();src.type=type;pitch=src.frequency;src.connect(g)
  }
  pitch.setValueAtTime(start,t);pitch.exponentialRampToValueAtTime(end,t+length)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(loud,t+.006)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  g.connect(bus);src.start(t);src.stop(t+length)
}
function sequence(){
  if(!playing||control('track').selectedIndex||ctx.state!=='running')return
  nextBeat=Math.max(ctx.currentTime,nextBeat)
  while(nextBeat<ctx.currentTime+.14){
    const i=beat%16,root=[55,43.654,65.406,48.999][Math.floor(beat/16)%4]
    const delay=nextBeat-ctx.currentTime
    if([0,6,8,11].includes(i))sound('sine',164,39,.29,.7,delay,score)
    if(i%8===4)sound('noise',2200,580,.22,.38,delay,score)
    if(i%2===0||i===15)sound('noise',9000,6000,.085,.13,delay,score)
    if([0,3,6,8,10,14].includes(i))sound('triangle',root,root,.44,.43,delay,score)
    if(i%2===0){
      const note=root*4*2**([0,7,12,15,10,7,3,7][i/2]/12)
      sound('triangle',note,note,.46,.19,delay,score)
      sound('sine',note*2,note*2,.35,.06,delay+.14,score)
    }
    beat++;nextBeat+=.125
  }
}
function effect(k,chain=0){
  if(!ctx)return
  if(k==='hit'){
    sound('sine',195,38,.19,.72);sound('noise',3600,220,.13,.56);return
  }
  if(k==='a'){
    sound('noise',[850,1120,400,2500][chain],[260,360,2100,110][chain],.27,.45)
    if(chain===3)sound('sine',120,31,.38,.6)
    return
  }
  const [lo,hi,len,count]=({
    k:[540,130,.23,2],j:[830,280,.13,4],p:[1200,76,.62],r:[170,32,.52],
    b:[95,920,.72],v:[520,65,.94],s:[180,710,.26,3],h:[440,880,.44,2],
    d:[140,490,.18],c:[220,40,.46],x:[1900,45,.24,3],o:[220,800,.32,2],
    l:[2300,570,.17,3],w:[3200,95,.51],f:[470,80,.67,3],t:[330,165,.87,3],
    awaken:[220,880,.57,3]
  })[k]||[300,80,.3]
  for(let n=0;n<(count||1);n++){
    sound('noise',lo*2,hi*2,len,.38,n*len*.68)
    sound('triangle',lo,hi,len,.24,n*len*.68)
  }
}
function selectSong(){
  const i=control('track').selectedIndex,file=songs.get(i)
  playerAudio.pause();volume()
  control('loadSong').hidden=!i
  control('playback').textContent=playing?'Pause music':'Play music'
  control('songInfo').textContent=i?(file?.name||'Load your audio file for this song.'):''
  if(file){
    if(playerAudio.src!==file.url)playerAudio.src=file.url
    if(playing)playerAudio.play().catch(()=>control('songInfo').textContent='Unable to play. Try another file.')
  }
}
control('track').onchange=selectSong
control('playback').onclick=()=>{playing=!playing;selectSong()}
control('loadSong').onclick=()=>control('songFile').click()
control('songFile').onchange=e=>{
  const file=e.target.files[0],i=control('track').selectedIndex
  if(!file||!i)return
  if(songs.has(i))URL.revokeObjectURL(songs.get(i).url)
  songs.set(i,{url:URL.createObjectURL(file),name:file.name})
  e.target.value='';playing=true;selectSong()
}
control('musicVol').oninput=control('fxVol').oninput=volume
let rear=false
function toggleRear(){
  rear=!rear
  if(rear)yaw=(hero.heading??hero.rotation.y)-Math.PI
  control('rear').textContent=rear?'Rear lock ON':'Rear lock'
  say(rear?'Camera locked behind fighter':'Free camera')
}

