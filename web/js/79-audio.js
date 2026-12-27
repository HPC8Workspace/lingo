// Audio (V0.19): soft background music made in code, and (in the Android app only) the lesson voice through Web Audio.
// Neither takes Android audio focus, so music from another app is never paused or left stopped by this game.
// Music: s.music = {on, vol 0-100}, kept in the save. It stops when the app is folded, goes down while a lesson
// voice plays, and is off while the microphone listens. If music from another app plays when the app starts, the
// game's music stays off for that visit (the saved setting is not changed) and Settings offers to turn it on.
const musicState={gain:null,duck:null,bus:null,echo:null,running:false,next:0,beat:0,timer:0,hold:new Set(),
 suppressed:false,preview:null,voiceNow:false}
const midi=n=>440*2**((n-69)/12)
const musicChords=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]          // C  Am  F  G
const musicMelody=[72,74,76,79,81,84]                                     // C major pentatonic
function musicSetting(){return musicState.preview||s.music}
function musicWanted(){
 const m=musicSetting()
 return !!m.on&&m.vol>0&&s.ready&&!musicState.suppressed&&!document.hidden&&!musicState.hold.size
}
function musicGraph(){
 if(musicState.gain)return true
 try{
  ctx??=new AudioContext()
  const m=musicState
  m.bus=ctx.createGain();m.duck=ctx.createGain();m.gain=ctx.createGain()
  const tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=2400
  m.echo=ctx.createDelay(1);m.echo.delayTime.value=.42
  const back=ctx.createGain();back.gain.value=.34
  m.bus.connect(tone);tone.connect(m.duck)
  tone.connect(m.echo);m.echo.connect(back);back.connect(m.echo);m.echo.connect(m.duck)
  m.duck.connect(m.gain);m.gain.connect(ctx.destination)
  m.gain.gain.value=0
  return true
 }catch{return false}
}
// 0-100 on the slider to a gentle curve: 35% is already quiet.
const musicLevel=v=>(v/100)**1.6*.3
function musicNote(time,midiNote,length,kind,peak){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=kind;o.frequency.value=midi(midiNote)
 g.gain.setValueAtTime(0,time)
 if(kind==='sine'){                     // pad: slow in, slow out
  g.gain.linearRampToValueAtTime(peak,time+Math.min(1.2,length*.4))
  g.gain.setValueAtTime(peak,time+length)
  g.gain.linearRampToValueAtTime(0,time+length+1.5)
  o.detune.value=(Math.random()-.5)*8
 }else{                                 // pluck
  g.gain.linearRampToValueAtTime(peak,time+.02)
  g.gain.exponentialRampToValueAtTime(.0008,time+length)
 }
 o.connect(g);g.connect(musicState.bus)
 o.start(time);o.stop(time+length+1.6)
}
// One eighth note of the piece: a chord every 8 eighths, now and then a pluck from the pentatonic scale.
function musicStep(time,beat){
 const chord=musicChords[Math.floor(beat/8)%4]
 if(beat%8===0){
  chord.forEach(n=>musicNote(time,n,3.2,'sine',.05))
  musicNote(time,chord[0]-24,3.4,'sine',.07)
 }
 if(beat%2===0&&Math.random()<.5){
  const pick=musicMelody[Math.floor(Math.random()*musicMelody.length)]
  musicNote(time,pick,1.1,'triangle',.06)
 }
}
function musicTick(){
 const m=musicState
 if(m.preview&&!$('#musicOn'))m.preview=null
 m.voiceNow=!!clipSource||(!audio.paused&&!audio.ended)
 m.hold[rec?'add':'delete']('mic')
 const want=musicWanted()
 if(want&&!m.running&&musicGraph()){
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  m.running=true;m.next=ctx.currentTime+.15
 }
 if(!want&&m.running){
  m.running=false
  if(m.gain)m.gain.gain.setTargetAtTime(0,ctx.currentTime,.12)
 }
 if(m.running){
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const level=musicLevel(musicSetting().vol)*(m.voiceNow?.3:1)
  m.gain.gain.setTargetAtTime(level,ctx.currentTime,.25)
  while(m.next<ctx.currentTime+1.2){musicStep(m.next,m.beat);m.next+=.47;m.beat++}
 }
}
const musicStats=()=>({running:musicState.running,suppressed:musicState.suppressed,holds:[...musicState.hold],
 level:musicState.gain?musicState.gain.gain.value:0,ducked:musicState.voiceNow,state:ctx?ctx.state:'none'})
function musicApply(){musicState.preview=null;musicTick()}
function musicPreview(){musicState.preview={on:$('#musicOn').checked,vol:+$('#musicVol').value};musicTick()}
function musicNote2(){
 return musicState.suppressed?'<small>เพลงในเกมปิดไว้ก่อน เพราะมีเพลงจากแอปอื่นเล่นอยู่ <button type="button" class="link" onclick="musicForce()">เปิดเพลงในเกม</button></small>':''
}
function musicForce(){musicState.suppressed=false;musicTick();settings()}
// The app tells the page when it goes to the background and when it comes back.
function appPause(){
 musicState.hold.add('app')
 clipStop()
 audio.pause()
 musicTick()
 try{ctx?.suspend()}catch{}
}
function appResume(){
 musicState.hold.delete('app')
 musicState.suppressed=otherMusicPlaying()
 try{ctx?.resume()}catch{}
 musicTick()
}
function otherMusicPlaying(){
 try{return !!window.TownAudio&&window.TownAudio.otherMusicActive()===true}catch{return false}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){musicState.hold.add('hidden');try{ctx?.suspend()}catch{}}
 else{musicState.hold.delete('hidden');try{ctx?.resume()}catch{}}
 musicTick()
})
addEventListener('pointerdown',()=>{if(ctx&&ctx.state==='suspended'&&!document.hidden&&!musicState.hold.has('app'))ctx.resume().catch(()=>{})},true)
musicState.suppressed=otherMusicPlaying()
setInterval(musicTick,300)

// ---- Lesson voice in the app. A normal <audio> would take permanent audio focus and stop other apps' music for good;
// Web Audio takes none. Slow and fast playback keep the pitch (a simple overlap-add stretch, see stretchClip).
const clipBuffers=new Map()
let clipSource=null,clipToken=0
async function clipBuffer(url,rate){
 const key=url.length+':'+url.slice(-60)+':'+rate
 if(clipBuffers.has(key))return clipBuffers.get(key)
 let buffer=clipBuffers.get(url)
 if(!buffer){
  buffer=await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer())
  clipBuffers.set(url,buffer)
 }
 const out=Math.abs(rate-1)<.01?buffer:stretchClip(buffer,rate)
 if(clipBuffers.size>60)clipBuffers.delete(clipBuffers.keys().next().value)
 clipBuffers.set(key,out)
 return out
}
function stretchClip(buffer,rate){
 const sr=buffer.sampleRate,x=buffer.getChannelData(0),N=Math.round(sr*.032)&~1,H=N>>1,tol=Math.round(sr*.01)
 const total=Math.ceil(x.length/rate)+N,y=new Float32Array(total),weight=new Float32Array(total)
 const win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*(i+.5)/N))
 let previous=0
 for(let t=0;t*H<total-N;t++){
  const target=Math.round(t*H*rate)
  if(target+N>=x.length)break
  let best=Math.min(target,x.length-N)
  if(t>0){
   const reference=previous+H
   let top=-Infinity
   for(let c=Math.max(0,target-tol);c<=Math.min(x.length-N,target+tol);c+=2){
    let sum=0
    for(let i=0;i<N&&reference+i<x.length;i+=3)sum+=x[reference+i]*x[c+i]
    if(sum>top){top=sum;best=c}
   }
  }
  for(let i=0;i<N;i++){y[t*H+i]+=x[best+i]*win[i];weight[t*H+i]+=win[i]}
  previous=best
 }
 for(let i=0;i<total;i++)if(weight[i]>1e-3)y[i]/=weight[i]
 const out=ctx.createBuffer(1,total,sr)
 out.copyToChannel(y,0)
 return out
}
// pitch above 1 makes the voice higher: the sound is stretched first, so the pace stays the same.
async function clipPlay(url,rate,pitch=1){
 const id=++clipToken
 try{
  ctx??=new AudioContext()
  if(ctx.state==='suspended')await ctx.resume()
  const buffer=await clipBuffer(url,rate/pitch)
  if(id!==clipToken)return
  const source=ctx.createBufferSource()
  source.buffer=buffer;source.playbackRate.value=pitch;source.connect(ctx.destination)
  source.onended=()=>{if(clipSource===source)clipSource=null}
  clipSource=source
  source.start()
 }catch(e){
  if(id===clipToken){audio.src=url;audio.play().catch(()=>msg('แตะปุ่มฟังอีกครั้งเพื่อเปิดเสียง'))}
 }
}
function clipStop(){
 clipToken++
 try{clipSource?.stop()}catch{}
 clipSource=null
}
