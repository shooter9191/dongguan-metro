// 临时停表与玩家主动暂停分开，关闭重大弹窗后沿用原倍速。
function blocked7(){
 return dlg.open&&!!dlg.querySelector('#career,#level6,#replace6,#restart,#busy6,#continue6,#accept6,#openReport6,#declineStory,#nextChapter,#confirmRelief,#confirmDebt,#confirm7,#pay6,#invest6,#startWork,#confirmProject,#yes,[data-hold]')
}
function saved7(){
 const now=new Date()
 $('saved7').textContent='已自动保存 '+[now.getHours(),now.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':')
}
function result7(h){
 if(!h||h.profit>=0)return ''
 if(h.interest>0&&h.interest>h.profit+h.interest)return '利息吃掉了经营结余。先看还款能省多少月息。'
 if(h.left>h.board*.08)return '高峰有乘客上不了车。试试加长编组，减少流失。'
 return '收入还盖不住运营成本。先开启覆盖率优先托管，再看下月变化。'
}
function updateSummary7(){
 const h=S.last,n=$('net7')
 n.previousElementSibling.textContent=S.era?'上月盈亏':'昨日盈亏'
 n.textContent=h?(h.profit>0?'+':'')+(h.profit/1e4).toFixed(0)+'万':'待结算'
 n.className=h?(h.profit>=0?'up7':'down7'):''
 n.title=h?fmtCash(h.profit):'首次结算后更新'
 $('stats').title='运营 '+$('km').textContent+' 公里 · 近 60 分钟最高断面 '+$('loadv').textContent+'%'
}
function guide7(){
 document.querySelectorAll('.guide7').forEach(el=>el.classList.remove('guide7'))
 if(!S?.mall?.guide)return
 const target=dlg.open?dlg.querySelector('#visit7,#next7,#startWork')||dlg.querySelector('[id^="plan-"]:not(:disabled)')||dlg.querySelector('[id^="sign-"]:not(:disabled)'):
  editing?$('open'):S.mall.guide==='mall'?$('mall7'):!S.era?$('build'):S.era.jobs.length?$('finish6'):$('projects6')
 if(target&&!target.disabled)target.classList.add('guide7')
}
let feedback7=true,audio7
function sound7(kind){
 if(!feedback7)return
 try{
  navigator.vibrate?.(kind==='open'?[45,40,65]:35)
  if(!audio7)return
  const notes={open:[392,523,659],claim:[523,659,784,1047],rent:[659,988],award:[494,740]}[kind]
  notes.forEach((hz,i)=>{
   const at=audio7.currentTime+i*.1,osc=audio7.createOscillator(),gain=audio7.createGain()
   osc.frequency.value=hz;osc.connect(gain);gain.connect(audio7.destination)
   gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.075,at+.015)
   gain.gain.exponentialRampToValueAtTime(.001,at+.27)
   osc.start(at);osc.stop(at+.28)
  })
 }catch{}
}
function bindExperience(){
 feedback7=storageGet('dgmetro-feedback')!==false
 document.addEventListener('click',()=>{
  if(!feedback7||!window.AudioContext)return
  try{audio7??=new AudioContext();if(audio7.state==='suspended')audio7.resume().catch(()=>{})}catch{}
 },true)
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg||$('busy6'))return
  const r=dlg.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('exit')?.click()
 })
 dlg.addEventListener('close',()=>{guide7();$('pausedLabel').hidden=!paused&&!blocked7()})
 $('moreStats').onclick=()=>modal('运营概况',row6('运营里程',$('km').textContent+' km')+row6('实时最高断面 · 近 60 分钟',$('loadv').textContent+'%')+
  '<p>断面表示最拥挤区间的载客量占运力的比例。</p>'+btn6('report7',S.era?'打开月报':'打开日报',true))
 $('moreStats').addEventListener('click',()=>{$('report7').onclick=()=>operations('ledger')})
 $('fast7').onchange=()=>pace(+$('fast7').value)
}
