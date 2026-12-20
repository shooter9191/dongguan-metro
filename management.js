// 只调整运营参数。签约、贷款、开工与物业投资均只从玩家确认入口触发。
const AUTO={
 reserve:5, horizon:24, notice:3, // 亿元、安全快进月数、到期提前月数
 cars:[3,4,6,8],seconds:[120,180,240,300,360,420,600],
 modes:{off:'手动运营',cover:'覆盖率优先',riders:'客流优先'},
 cover:{peak:.44,maxWait:420},riders:{peak:.30,maxWait:240,floor:.38,quiet:300} // 目标最高满载率、间隔秒、低负荷下限
}
function restoreEra(e){
 // 旧存档从续玩月份开始计时，不回放历史奖励。
 e.schema=70;e.story??=storyState()
 e.auto??='off';e.properties??={};e.property??=0
}
function scheduleFor(l,stats,policy){
 // 峰值按编组、间隔和等车时长引起的客流变化换算。滞留客不能被当作需求消失。
 const pressure=stats.peak*(1+(stats.left||0)/Math.max(1,stats.rides))
 if(policy.floor&&!stats.left&&stats.peak<policy.floor)return {cars:l.cars,headway:policy.quiet}
 let best=null
 for(const headway of AUTO.seconds){
   if(headway>policy.maxWait)continue
  for(const cars of AUTO.cars){
   const peak=pressure*l.cars/cars*(headway/l.headway)**(1-FIN.waitLoss)
   const cost=runCost6(1,cars,headway)
   const excess=Math.max(0,peak-policy.peak)
   if(!best||excess<best.excess||excess===best.excess&&cost<best.cost)best={cars,headway,cost,excess}
  }
 }
 return best
}
function manageMonth(){
 const mode=S.era.auto,decisions=[]
 if(mode==='off')return decisions
 const describe=l=>l.cars+' 节 / '+l.headway/60+' 分'
 S.lines.forEach((l,i)=>{
  const a=S.city.perLine[i],name=lineTitle(i)
  if(!a?.peak){decisions.push(name+' · 等待首月客流，维持班次');return}
  const next=scheduleFor(l,a,AUTO[mode]),before=describe(l)
  const reason='高峰满载 '+ratio6(a.peak)+'，滞留 '+nf(a.left||0)+' 人次'
  const pending=S.era.pending??={}
  const direction=Math.sign(next.cars-l.cars)
  if(mode==='riders'&&direction&&pending[i]!==direction){
   pending[i]=direction
   decisions.push(name+' · '+reason+' · 暂维持 '+before+'，连续两月同向再调整编组')
   return
  }
  delete pending[i]
  l.cars=next.cars;l.headway=next.headway
  decisions.push(name+' · '+reason+' · '+(before===describe(l)?'维持 '+before:before+' → '+describe(l)))
 })
 if(!S.lines.length)decisions.push('暂无线路运营，等待手动建设')
 refreshWait();computeSegLoad()
 return decisions
}
function monthEvents(news){
 const events=news.filter(s=>!s.startsWith('过半拨款')),e=S.era
 for(const p of contracts6()){
  const c=agreement(p)
  if(!c||c.done||c.late||c.deadline-e.month!==AUTO.notice)continue
  const a=assess6(p)
  events.push(p.name+' 距到期还有 '+AUTO.notice+' 个月 · '+(a.ok?'行程达标，请检查工程并验收':a.text))
 }
 if(cash6()<AUTO.reserve)events.push('可用资金低于 '+AUTO.reserve+' 亿，请检查收支')
 return events
}
function managementPanel(){
 const current=S.era.auto
 modal('智能托管','<p>每月结算后按本线高峰满载率和滞留调整下月班次，月报记录理由。手动修改编组或间隔即可接管全网。</p>'+
  Object.entries(AUTO.modes).map(([id,title])=>'<section class="card6">'+
   btn6('mode-'+id,(current===id?'当前 · ':'')+title,current===id)+
   '<small>'+({off:'保持当前设置。仍会在项目到期前提醒。',cover:'控制行车成本，最长 7 分钟一班，目标峰值不高于 44%。',riders:'低于 38% 且无滞留时放宽间隔，连续两月同向再改编组。'})[id]+'</small></section>').join('')+
  '<p>不会自动签约、投资、贷款或开工。票价由你决定。新项目、通车、物业竣工、到期前 3 个月和可用资金不足 5 亿时，事件快进会停下。一次最多推进 24 个月。</p>')
 for(const id of Object.keys(AUTO.modes))$('mode-'+id).onclick=()=>{
  S.era.auto=id;S.era.pending={};save();dlg.close();list()
 }
}
