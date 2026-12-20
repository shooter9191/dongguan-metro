// 地图外观是设备偏好，日夜切换仅使底图缓存失效。
const LIGHT={
 key:'dgmetro-light',modes:['白天','夜景','自动'],dusk:19*60,dawn:6*60,
 land:{city:'#192d43',edu:'#20374a',grass:'#122f36',woods:'#0e2930',water:'#081b33'},
 roads:{river:'#0c2038',rail:'#415063',street:'#223950',road:'#29435b',main:'#456079',hw:'#827055'},
 blocks:{factory:'#38435a',biz:'#56494b',care:'#574054',campus:'#434847',park:'#1f4944',blocks:'#2b4159'}
}
let night=false,lighting=2
try{
 const saved=LIGHT.modes.indexOf(localStorage.getItem(LIGHT.key))
 if(saved>=0)lighting=saved
}catch{}
function syncLight(minute){
 const next=lighting===1||lighting===2&&(minute>=LIGHT.dusk||minute<LIGHT.dawn)
 if(night===next)return
 night=next;document.documentElement.classList.toggle('night',night)
 cachedZ=0;dirty=baseDirty=true
}
function lightControl(){
 const b=document.createElement('button')
 b.id='lighting';b.className='box'
 const refresh=()=>{
  const labels=LIGHT.modes
  b.title='地图光照 · '+labels[lighting]+'，点击切到'+labels[(lighting+1)%labels.length]
  b.setAttribute('aria-label',b.title)
  const path=['M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1','M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z','M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l4 2']
  b.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="'+path[lighting]+'"/></svg><span>'+labels[lighting]+'</span>'
  syncLight((S?.minute||0)%1440)
 }
 b.onclick=()=>{
  lighting=(lighting+1)%LIGHT.modes.length
  try{localStorage.setItem(LIGHT.key,String(LIGHT.modes[lighting]))}catch{}
  refresh()
  if(lighting===2)toast('自动光照 · 19 点入夜，次日 6 点天亮')
 }
 $('tools').prepend(b);refresh()
}
// 分层描边模拟轨道光晕，避免拖动时整屏模糊。
function litTrack(c,color){
 c.save();c.strokeStyle=color
 const alpha=c.globalAlpha
 for(const [width,a] of [[21,.12],[14,.26],[9,.62]]){
  c.globalAlpha=a*alpha;c.lineWidth=width;c.stroke()
 }
 c.restore()
}
function litStop(c,x,y,r,color){
 const glow=c.createRadialGradient(x,y,r,x,y,r*3)
 glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
 circle(c,x,y,r*3,glow)
}
