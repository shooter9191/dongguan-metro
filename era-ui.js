const lateRules={easy:'轻松 · 延期保留全额尾款',normal:'标准 · 延期尾款减半，口碑扣 10',hard:'困难 · 延期取消尾款，收回未用专项款'}
const names6=pts=>pts.map(p=>esc(p.name)).join(' → ')
const row6=(label,value)=>'<div class="item6"><span>'+label+'</span><b>'+value+'</b></div>'
const btn6=(id,text,primary=false)=>button(id,text,(primary?'primary':'secondary')+' grow')
function chooseEra(){
 const years=[2000,2015,2017]
 modal('年代经营','<p>选择起点，每个年代单独存档。一天代表一个月，早晚高峰照常运行。</p>'+
 years.map(y=>{
  const data=storageGet(eraKey(y))
  const intro=y===2000?['千禧起步','33 亿起步，暂无地铁和城际。先建中心区先导线。']:y===2015?['白纸开局','55 亿启动资金，建议先接北部进城。']:['接手 2 号线','15 座车站已经通车，试着优化班次。']
  return '<section class="card6"><h2>'+y+' · '+intro[0]+'</h2><p>'+intro[1]+'</p><div class="row">'+
   (data?.era?btn6('resume'+y,'继续 '+date6(data.era.month),true):'')+btn6('start'+y,'新开局',!data)+'</div></section>'
 }).join('')+'<label>新开局难度<select id="level6">'+Object.entries(lateRules).map(([v,t])=>'<option value="'+v+'" '+(v==='normal'?'selected':'')+'>'+t+'</option>').join('')+'</select></label>')
 $('exit').onclick=menu
 for(const y of years){
  const data=storageGet(eraKey(y))
  if($('resume'+y))$('resume'+y).onclick=()=>enter6(y,data)
  $('start'+y).onclick=()=>{
   const level=$('level6').value
   if(!data){enter6(y,null,level);return prologue()}
   modal('重新开始 '+y+'？','<p>只会替换这个年代的进度。</p>'+btn6('replace6','确认重新开始',true))
   $('exit').onclick=chooseEra
   $('replace6').onclick=()=>{enter6(y,null,level);prologue()}
  }
 }
}
function enter6(year,data,level){
 dlg.close();SAVEKEY=eraKey(year);saving=true;$('unsaved').hidden=true
 if(data)loadState(data)
 else{
  S={...blankState(),v:6,era:eraState(year,level),money:year===2000?EARLY.cash:FIN.cash,minute:329}
  if(year===2017){
   const l=facilities6[0]
   S.lines.push({name:l.name,color:COLORS[1],stops:l.points.map(p=>addStation(p.x,p.y,p.name)),headway:FIN.service,cars:FIN.cars})
  }
  newCompany();rebuild()
 }
 list();home();pace(1)
 $('notice').hidden=true
 if(S.era.story.queue.length)showSettlement()
}
function panel6(){
 const e=S.era,n=live6().filter(p=>!agreement(p)&&!assess6(p).ok).length
 return '<section class="dash6"><div class="row between"><b>'+date6()+'</b><small>口碑 '+S.city.rating+' · '+(S.last?.opCost?'上月票款覆盖率 '+ratio6(S.last.cover):'每月结算')+'</small></div>'+
 '<div class="row">'+btn6('projects6','政府项目'+(n?' · '+n:''),true)+btn6('refs6','规划参考')+(S.lines.length?btn6('access6',e.access?'接驳试跑':'社区接驳'):'')+'</div>'+
 '<div class="row">'+btn6('auto6',e.auto==='off'?'智能托管':AUTO.modes[e.auto])+btn6('event6','推进到下一事件')+'</div>'+
 (e.jobs.length?e.jobs.map(j=>'<small>'+esc((j.stations[j.ids.at(-1)]||S.stops[j.ids.at(-1)]).name)+'方向 · 还需 '+j.left+' 个月</small>').join(''):'')+
 '<div class="row">'+btn6('month6','推进到下个月')+btn6('finish6','推进到下一段完工')+'</div></section>'
}
function bind6(){
 $('projects6').onclick=projects6
 if($('access6'))$('access6').onclick=accessPanel
 $('refs6').onclick=refs6
 $('auto6').onclick=managementPanel
 $('event6').onclick=()=>S.era.story.queue.length?showSettlement():skip6('event')
 if(S.era.story.queue.length)$('event6').textContent='城市来信 · '+S.era.story.queue.length
 $('month6').onclick=()=>skip6(false)
 $('finish6').disabled=!S.era.jobs.length
 $('finish6').onclick=()=>skip6(true)
}
async function skip6(finish){
 const event=finish==='event'
 const n=event?AUTO.horizon:finish?Math.min(...S.era.jobs.map(j=>j.left)):1
 if(!isFinite(n))return
 modal('正在推进','<p id="busy6">逐月结算…</p>'+btn6('stop6','停止快进'))
 $('exit').hidden=true
 let stop=false
 $('stop6').onclick=()=>{stop=true}
 const news=[]
 for(let i=0;i<n;i++){
  $('busy6').textContent=date6()+' · '+(i+1)+' / '+n
  await new Promise(requestAnimationFrame)
  if(stop)break
  advanceMonth()
  news.push(...new Set([...S.last.news,...S.last.events]))
  if(event&&S.last.events.length)break
  if(event&&i===n-1)news.push('未来 '+n+' 个月无待办，已暂停快进')
 }
 // 快进沿用玩家进入前的倍速和暂停状态。
 list();home();showSettlement(news)
}
function showSettlement(news=S.last.news,skipLetters=false){
 if(!skipLetters&&S.era.story.queue.length)return storyPopup(()=>showSettlement(news,true))
 const h=S.last
 if(!h?.opening)return ledger6(h,news)
 const projects=h.opened.map(id=>offers6.find(p=>p.id===id)).filter(p=>p&&!agreement(p).done)
 const claim=projects.find(p=>assess6(p).ok&&agreement(p).parts.every(x=>x.progress===1))
 const p=claim||projects.find(nextSpan6),c=p&&agreement(p),span=p&&nextSpan6(p)
 const next=claim?btn6('accept6','验收并领取尾款 '+money6(Math.max(0,eligible6(c)-issued6(c))*tail6(c)),true):
  span?btn6('continue6','续建到'+p.route[span.end].name.replace(/站$/,'')+'站',true):''
 modal('新段通车','<section id="monthSummary"><div class="dash6"><small>'+date6(h.period)+' · 运营里程 '+$('km').textContent+' km</small><h2>'+h.news.filter(s=>s.endsWith('已通车')).map(esc).join('<br>')+'</h2></div>'+
 news.filter(s=>!s.endsWith('已通车')).map(s=>'<p class="'+(s.includes('月租增加')?'rise7':'')+'">'+esc(s)+'</p>').join('')+
 '<div class="card6">'+next+btn6('openReport6','查看月报',!next)+'</div></section>')
 $('openReport6').onclick=()=>ledger6(h,news)
 if(claim)$('accept6').onclick=()=>{
  const result=[]
  if(claim6(p,result)){dlg.close();list();toast(result[0])}else projects6()
 }
 else if(span)$('continue6').onclick=()=>place6(p,span.end,false)
}
function refs6(){
 const e=S.era
 modal('规划参考','<p>虚线为历史参考，橙色为施工区段。现实地铁不会自动建成，城际按开通月份接驳，不收取地铁票款。</p>'+
 (gmSigned()?btn6('focusGM','定位黄江 — 光明城',true)+'<p>蓝绿色为已开通外部线路，光明城接驳深圳 6 号线支线，外部票款不计入本公司。</p>':'')+
 references6().map(r=>row6(r.name+' · '+date6(r.date),!r.rail?'仅参考':e.month>=r.date?'已接驳':'待开通')+'<p>'+names6(r.points)+'</p>').join('')+
 btn6('toggle6',e.showPlan?'隐藏参考线':'显示参考线',true))
 $('toggle6').onclick=()=>{e.showPlan=!e.showPlan;dirty=true;save();dlg.close()}
 if($('focusGM'))$('focusGM').onclick=focusGuangming
}
function draw6(){
 ctx.save()
 const draw=(pts,color,dash)=>{
  ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=2.5
  for(const p of pts)ctx.lineTo(X(p.x),Y(p.y))
  ctx.stroke()
 }
 if(S.era.showPlan){
  for(const r of references6())draw(r.points,r.rail&&S.era.month>=r.date?(night?'#52bac6':'#027d8a'):(night?'#82a1c3aa':'#526b87b8'),[6,6])
  if(gmSigned())draw(gmProject.route,'#684f96',[8,5])
 }
 for(const j of S.era.jobs)draw(j.ids.map(id=>j.stations[id]||S.stops[id]),'#d7771d',[10,3])
 if(editing?.project){
  const p=offers6.find(p=>p.id===editing.project)
  draw(p.route,'#097464',[4,4])
  for(const pt of p.route){
   ctx.beginPath();ctx.arc(X(pt.x),Y(pt.y),5,0,Math.PI*2);ctx.fillStyle='#097464';ctx.fill()
   ctx.fillStyle=night?'#aaf8e5':'#123b3d';ctx.font='bold 12px sans-serif';ctx.fillText(pt.name,X(pt.x)+7,Y(pt.y)-6)
  }
 }
 ctx.restore()
}
function nextSpan6(p){
 const c=agreement(p)
 const start=c.weights.findIndex((v,i)=>v&&!c.parts.some(x=>x.indices.includes(i))&&!edgeExists(p.route[i],p.route[i+1]))
 if(start<0)return null
 const stop=p.route[start]
 const line=S.lines.findIndex(l=>[l.stops[0],l.stops.at(-1)].some(id=>near6(S.stops[id],stop)))
 return {start,line:line<0?null:line,end:start<p.split?p.split:p.route.length-1}
}
function phaseHint(p,end){
 const left=Number(end<p.split)+Number(end<p.route.length-1)
 return '本期到 '+p.route[end].name+' · '+(left?'按推荐还需 '+left+' 期到终点':'本期到达终点')
}
function projects6(){
 const e=S.era
 modal('政府项目 · '+date6(),'<p>'+lateRules[e.difficulty]+'。到期先验收，通过后免罚。重大项目要求口碑 ≥ '+FIN.majorRating+'。</p>'+
 '<p>圈内 650 米算覆盖。时间含首班候车、行驶、停站、换乘步行及再次候车。按间隔的一半估计候车。</p>'+
 contracts6().sort((a,b)=>Number(assess6(a).ok&&!agreement(a))-Number(assess6(b).ok&&!agreement(b))).map(p=>{
  const a=assess6(p),signed=agreement(p),c=signed||quote6(p)
  const check=!signed&&signing7(p,c)
  const status=(p.early?(year6()<FIN.baseYear?'游戏虚构 · ':'历史合同 · '):'')+(c.refused?'已放弃':c.done?'已验收':c.late?'已延期':signed?'已签约':p.type)
  if(c.refused)return row6(p.name,status)
  const span=signed&&nextSpan6(p)
  const busy=e.jobs.some(j=>j.project===p.id)
  const reached=p.targets.map((t,i)=>(a.met[i]?'✓ ':'○ ')+t.name).join(' → ')
  return '<section class="card6">'+row6(p.name,status)+'<b>'+reached+'</b><p>'+p.type+' · '+(p.direct?'同一班地铁直达':'允许城际和换乘')+' · 限 '+p.limit+' 秒</p>'+
   (p.id==='gm'?gmInfo(c):'')+(check?check.html:'')+
   '<p class="result6">'+esc(a.text)+'</p><details><summary>参考走向与专项款</summary><p>'+names6(p.route)+(p.via?' → 换乘 '+names6(p.via):'')+'</p>'+
   '<p>新增合规区段按核准价与开支较低者计。'+(c.match?'各期开工预拨本段专项的 95%，验收结清。':c.nodes||!signed&&p.id==='gm'?'开工预拨 30%，首段验收拨 40%，全线验收结清。':'开工预拨 30%，工程过半再拨 40%，验收结清。')+'已有工程和绕行增量不给补助。</p>'+
   c.paid.map(x=>row6(x.stage+' · '+date6(x.month),money6(x.amount))).join('')+'</details>'+
   row6(date6(c.deadline)+' 到期',ratio6(c.rate)+' · 上限 '+money6(c.cap))+
   (c.match?row6('北段完工配套 · 直接抵工程款',ratio6(c.match)):'')+
   (signed?row6('核准进度 '+ratio6(progress6(c)),'到账 '+money6(issued6(c)))+row6('待合规工程抵扣',money6(locked6(c))):'')+
   (c.done?'':!signed&&a.ok?'<small>现有线路已达标，无新增工程款。</small>':!signed?'<div class="row">'+(check.blocked?'资金不足':p.major&&Math.min(S.city.rating,health7().cap)<FIN.majorRating?'口碑不足':btn6('sign-'+p.id,'签约',true))+btn6('reject-'+p.id,'放弃')+'</div>':
   busy?'<p>施工中，可在主面板推进到完工。</p>':
   (a.ok?btn6('claim-'+p.id,'验收并领款',true):'')+
   (span?'<label>本期终点<select id="cut-'+p.id+'">'+p.route.map((t,i)=>i<=span.start?'':'<option value="'+i+'" '+(span.end===i?'selected':'')+'>'+t.name+'</option>').join('')+'</select></label><small id="hint-'+p.id+'">'+phaseHint(p,span.end)+'</small><div class="row">'+btn6('plan-'+p.id,'新手推荐 · 一键布站',true)+btn6('alter-'+p.id,'自选走向')+'</div>':''))+'</section>'
 }).join('')+'<p>新项目会随年代陆续发布。未签约前放弃不会扣款。</p>')
 for(const p of contracts6()){
  const on=(id,fn)=>{const b=$(id+'-'+p.id);if(b)b.onclick=fn}
  const cut=$('cut-'+p.id)
  if(cut)cut.onchange=()=>$('hint-'+p.id).textContent=phaseHint(p,+cut.value)
  on('sign',()=>{sign6(p);projects6()})
  on('reject',()=>{e.contracts[p.id]={refused:true,done:true};save();projects6()})
  on('claim',()=>{if(claim6(p)){update();projects6()}})
  for(const id of ['plan','alter'])on(id,()=>place6(p,+$('cut-'+p.id).value,id==='alter'))
 }
 $('exit').onclick=()=>{dlg.close();list()}
}
function place6(p,end,manual){
 const {start,line}=nextSpan6(p)
 dlg.close();build(line)
 const e=editing
 e.project=p.id
 const pts=p.route.slice(start,end+1)
 if(e.extend)e.side=near6(S.stops[S.lines[line].stops[0]],pts[0])?'first':'last'
 for(const pt of pts.slice(e.extend?1:0,manual?1:undefined)){
  const id=SID.find(id=>near6(S.stops[id],pt))
  if(id){if(e.extend)e.added.push(id);else e.ids.push(id);continue}
  const k=pt.x+'_'+pt.y
  e.newStops[k]={name:pt.name,x:pt.x,y:pt.y,exits:defaultExits(pt),din:0,dout:0,dtr:0,wait:0}
  if(e.extend)e.added.push(k);else e.ids.push(k)
 }
 planner();fit(pts);dirty=true
}
function bankButtons(q){
 return pressurePanel(q)+'<div class="row">'+btn6('borrow6','贷款 10 亿')+(S.era.debt?btn6('repay6','灵活还款'):'')+'</div><small>年息 4.8% · 本金 '+money6(S.era.debt)+' / '+FIN.credit+' 亿 · 每月付息，可随时还本</small>'
}
function bindBank(refresh){
 if($('relief6'))$('relief6').onclick=()=>confirmRelief(refresh)
 if($('repay6'))$('repay6').onclick=()=>repayment(refresh)
 const delta=FIN.loanStep
 $('borrow6').disabled=S.era.debt+delta>FIN.credit
 $('borrow6').onclick=()=>{
  const {interest,operating,risky}=loanPreview(delta)
  if(S.era.debt+delta>=FIN.confirmDebt||risky){
   modal('确认增加负债',row6('借后本金',money6(S.era.debt+delta))+row6('借后月息',fmtCash(interest))+row6('上月息前结余',fmtCash(operating))+
    (risky?'<p class="tip">月息高于经营结余，建议缩短本期或等资金到账。</p>':'')+btn6('confirmDebt','确认贷款 '+money6(delta),true))
   $('exit').onclick=refresh
   $('confirmDebt').onclick=()=>{bank6(delta);refresh()}
  }else{bank6(delta);refresh()}
 }
}
function preview6(e){
 const q=workQuote(e)
 modal('开工预览 · '+q.duration+' 个月',fundingVerdict(q)+'<p>'+names6(route(e.ids).pts)+'</p>'+
 row6('工程造价',money6(q.cost))+row6('可用资金（含到账款）',money6(q.available))+
 (e.project==='gm'?row6('其中深圳段造价',money6(gmBudget(route(e.ids).pts,Object.values(e.newStops)).remote)):'')+
 row6('本项目累计到账',money6(q.c?issued6(q.c):0))+row6('本期开工即拨',money6(q.first))+
 (q.match?row6('开工配套抵扣',money6(q.match)):'')+
 (q.first>q.usable?row6('其中本期可用',money6(q.usable)):'')+
 row6('自筹缺口',money6(q.gap))+row6('全项目预计尾款（暂不可用）',money6(q.tail))+
 '<p>'+(q.part?'核准新增 '+money6(q.part.amount)+'，超支自筹。':'自筹工程，本段无专项补助。')+' 开工即扣造价，完工后自动载客。</p>'+
 bankButtons(q)+'<hr>'+btn6('startWork',q.conflict?'请等待关联区段通车':q.gap?'尚有资金缺口':'确认开工',true))
 bindBank(()=>preview6(e))
 $('startWork').disabled=q.conflict||q.gap>0
 $('startWork').onclick=()=>{
  if(!startWork(e))return
  dlg.close();list();toast('已开工 · 可推进到下一段完工')
 }
}
function ledger6(h=S.last,news=[...new Set([...(h?.news||[]),...(h?.events||[])])]){
 const e=S.era
 modal('月报与运营','<div id="monthSummary">'+(h?
 '<select id="period6">'+S.hist.map((r,i)=>'<option value="'+i+'" '+(h===r?'selected':'')+'>'+date6(r.period)+' · '+(r.opCost?grade7(r):r.opening||r.news?.some(s=>s.includes('已通车'))?'本月通车，下月计收':'尚未运营')+'</option>').reverse().join('')+'</select>'+
 '<div class="dash6"><small>当月经营盈亏</small><h2>'+(h.profit>0?'+':'')+fmtCash(h.profit)+'</h2><b>'+date6(h.period)+'票款覆盖率 '+(h.opCost?ratio6(h.cover):'—')+'</b><small>当月总覆盖率 '+ratio6(h.total)+' · 日均 '+nf(h.board)+' 人次 · 城际接驳 '+nf(h.rail)+'</small></div>'+
 (result7(h)?'<p class="tip">'+result7(h)+'</p>':'')+
 (h.debtRatio!=null?row6('经营评级 · 负债率',grade7(h)+' · '+ratio6(h.debtRatio)):'')+
 row6('高峰最满区段 / 日滞留',ratio6(h.peak)+' / '+nf(h.left)+' 人次')+
 row6('票价收入',fmtCash(h.rev))+row6('站区物业收入',fmtCash(h.property))+(h.mall?row6('商场租金',fmtCash(h.mall)):'')+row6('运营成本',fmtCash(h.opCost))+
 (h.crossTrips?row6('跨市日均 / 其中跨市月票款',nf(h.crossTrips)+' 人次 / '+fmtCash(h.crossRev))+row6('光明城接驳日均（外部票款除外）',nf(h.branch)+' 人次'):'')+
 row6('政府补差',fmtCash(h.sub))+row6('贷款利息',fmtCash(h.interest))+row6('经营现金净额',fmtCash(h.profit))+
 (h.story?row6(esc(h.story.title),h.story.cash?money6(h.story.cash):'城市动态')+'<p>'+esc(h.story.text)+'</p>':'')+
 (h.investment?row6('冠名投资收入',money6(h.investment)):'')+
 (h.reward?row6('接驳改善奖励',money6(h.reward)):'')+
 (h.aid?row6('救助注资',money6(h.aid)):'')+
 row6('建设支出 / 专项到账',money6(h.spent)+' / '+money6(h.received))+
 (h.propertySpent?row6('其中站区物业投资',money6(h.propertySpent)):'')+row6('借还净额',money6(h.borrowed))+
 (h.locked==null?'':row6('月末账面资金',money6(h.balance))+row6('待合规工程抵扣',money6(h.locked))+row6('月末可用资金',money6(h.available)))+
 (h.decisions?.length?'<section class="card6"><b>次月调度 · '+AUTO.modes[h.auto]+'</b>'+h.decisions.map(s=>'<small>'+esc(s)+'</small>').join('')+'</section>':'')+
 news.map(s=>'<p class="result6">'+esc(s)+'</p>').join(''):'<p>首次结算后可查看月报。</p>')+'</div>'+
 '<p>覆盖率 = 票款 ÷ 运营成本。低于 60% 吃紧，85% 起健康，超过 100% 优秀。长期吃紧会降低口碑和新项目补助。补差只补运营缺口的 80%。</p>'+
 '<p>想改善覆盖率，可在线路详情缩短编组、拉长间隔，或在站点建设公交接驳场。滞留超过乘客的 8% 会损失口碑。</p>'+
 '<h3>全网票价</h3><div class="row">'+[.8,1,1.25].map((v,i)=>btn6('fare6-'+i,['八折','标准','加价 25%'][i],S.city.fare===v)).join('')+'</div><p>标准票前 3 公里 2 元，此后每 '+FIN.fareStep+' 公里加 1 元。涨价会减少客流，调整对下一批乘客生效。</p>'+bankButtons())
 const refresh=()=>ledger6(h,news)
 if($('period6'))$('period6').onchange=()=>ledger6(S.hist[+$('period6').value])
 for(const [i,v] of [.8,1,1.25].entries())$('fare6-'+i).onclick=()=>{S.city.fare=v;save();refresh()}
 bindBank(refresh)
}
