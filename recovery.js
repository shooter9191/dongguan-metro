// 应急重组只保护已经发生的债务，新借款仍按原利率。账本统一用元，现金用亿元。
const RESCUE={lossMonths:3,cash:10,interestCap:.65,legacy:.4,rating:25,months:36,cut:.1,lock:60}
// 负债率用已建轨道资产估值和非专项现金。授信使用率另设上限，避免借款留在账上冲高评级。
const RISK={debt:.65,credit:.9,cap:65}
function health7(){
 const e=S.era,ratio=e.debt/Math.max(1,assets()+Math.max(0,cash6()))
 const heavy=ratio>=RISK.debt||e.debt>=FIN.credit*RISK.credit
 const relief=e.aidUntil>e.month
 return {ratio,heavy,relief,cap:relief?RESCUE.lock:heavy?RISK.cap:100}
}
function grade7(h){
 if(h.relief)return '重组期'
 if(h.heavy)return '高负债'
 return grade6(h.cover)
}
function loanCost(debt,operating){
 const protectedDebt=Math.min(S.era.restructured||0,debt)
 const unit=FIN.yuan*FIN.annual/FIN.months
 return (debt-protectedDebt)*unit+Math.min(protectedDebt*unit,Math.max(0,operating)*(S.era.interestCap??RESCUE.legacy))
}
function canRescue(){
 const e=S.era
 return e.debt>0&&cash6()<0&&!(e.aidUntil>e.month)&&S.hist.length>=RESCUE.lossMonths&&
  S.hist.slice(-RESCUE.lossMonths).every(h=>h.profit<0)
}
function applyRelief(){
 if(!canRescue())return false
 const e=S.era
 e.aid=RESCUE.cash-cash6();S.money+=e.aid
 e.aidUntil=e.month+RESCUE.months;e.restructured=e.debt;e.interestCap=RESCUE.interestCap
 S.city.rating=clamp(S.city.rating-RESCUE.rating,0,RESCUE.lock)
 save();update();return true
}
function loanPreview(amount){
 const h=S.last,operating=h?h.profit+h.interest:0
 const interest=loanCost(S.era.debt+amount,operating)
 return {operating,interest,risky:interest>Math.max(0,operating)}
}
const fundingAmount=q=>Math.ceil(Math.max(0,q.gap-1e-8)/FIN.loanStep)*FIN.loanStep
function fundingVerdict(q){
 const amount=fundingAmount(q),{interest,operating,risky}=loanPreview(amount)
 const headline=amount?'需贷款 '+money6(amount)+'，借后月息 '+fmtCash(interest):'无需贷款，开工后预计剩 '+money6(q.available+q.usable-q.cost)
 const excess=S.era.debt+amount>FIN.credit
 return '<div id="fundingVerdict" class="'+(excess||risky?'tip':'dash6')+'"><b>'+headline+'</b>'+
 (amount||interest?'<div>'+(S.last?'上月息前经营结余 '+fmtCash(operating):'暂无上月数据，按零结余估算')+(risky?'，月息高于结余。':'')+'</div>':'')+
 (excess?'<b>超出授信额度，请缩短本期线路。</b>':'')+'</div>'
}
function pressurePanel(q){
 const e=S.era,h=S.last,operating=h?h.profit+h.interest:0
 const current=loanCost(e.debt,operating),next=loanCost(e.debt+FIN.loanStep,operating)
 const risk=health7()
 return row6('负债率 · 轨道资产与可用现金',ratio6(risk.ratio))+
 (risk.cap<100?'<p class="tip">'+(risk.relief?'重组期':'高负债')+' · 口碑上限 '+risk.cap+'，暂停重大项目签约。</p>':'')+
 (q?row6('现有月息估算',fmtCash(current)):row6('上月息前经营净额',h?fmtCash(operating):'暂无月报')+
 row6('现有月息估算',fmtCash(current))+
 (e.debt<FIN.credit?row6('再借 10 亿后月息',fmtCash(next)):'')+
 (current>Math.max(0,operating)||e.debt<FIN.credit&&next>Math.max(0,operating)?'<p class="tip">利息压力较大，按上月收入估算，经营结余不足以支付'+(current>Math.max(0,operating)?'现有':'新增贷款后的')+'月息。</p>':''))+
 (e.restructured?'<p>重组本金 '+money6(e.restructured)+'，利息最多收取息前经营结余的 '+ratio6(e.interestCap??RESCUE.legacy)+'。新借款按原利率计息。</p>':'')+
 (canRescue()?btn6('relief6','申请政府救助与债务重组',true):e.aidUntil>e.month?'<p>救助期至 '+date6(e.aidUntil-1)+'，新项目补助下调 10 个百分点。</p>':e.debt?'<small>可用资金为负且连续亏损 3 个月可申请政府救助。</small>':'')
}
function repayment(refresh){
 const limit=Math.floor(Math.max(0,Math.min(S.era.debt,cash6()))*100+1e-7)/100
 modal('灵活还款',row6('可还本金',money6(limit))+
  '<label>还款金额（亿）<input id="amount6" type="number" inputmode="decimal" min="0.01" step="0.01" max="'+limit+'" value="'+Math.min(1,limit)+'"></label>'+
  '<p id="savings6"></p>'+btn6('pay6','确认还款',true))
 const input=$('amount6')
 $('exit').onclick=refresh
 input.oninput=()=>{
  const amount=input.valueAsNumber
  const valid=input.checkValidity()&&amount>0&&amount<=cash6()
  $('pay6').disabled=!valid
  const saved=valid?loanPreview(0).interest-loanPreview(-amount).interest:0
  $('savings6').textContent=!valid?'请按 0.01 亿输入，不可超过可还本金。':
   '按上月经营情况估算，本月可省利息 '+fmtCash(saved)+'。'+(saved===0?'重组利息已封顶，少量还本暂不降月息，保留现金可能更划算。':'')
 }
 input.oninput()
 $('pay6').onclick=()=>{bank6(-input.valueAsNumber);refresh()}
}
function confirmRelief(refresh){
 modal('政府救助与债务重组','<p>补入 '+money6(RESCUE.cash-cash6())+'，可用资金恢复至 10 亿。原本金保留，旧债月息不超过当月息前经营结余的 65%，亏损时免息，不递延。</p><p>口碑扣 25 分，36 个月内口碑最高 60 分，新项目补助下调 10 个百分点，期间不能再次申请。新贷款照常计息。</p>'+btn6('confirmRelief','确认接受救助',true))
 $('exit').onclick=refresh
 $('confirmRelief').onclick=()=>{applyRelief();refresh()}
}
