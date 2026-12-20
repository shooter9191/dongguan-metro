// 每站只建一个项目。租金按签约时站区规模锁定，建设期计入静态回本时间。
const TOD={
 radius:800, dense:17000, fastest:60, slowest:120, shareCut:.05, // 米、人及岗位、月、月、最大补助降幅
 tiers:[
  {name:'小型商铺',cost:1,months:3,gain:.025,extra:5},
  {name:'社区商场',cost:3,months:6,gain:.05,extra:0},
  {name:'综合商业体',cost:6,months:9,gain:.08,extra:9},
  {name:'站内铺位出租',cost:.01,months:1,gain:.01,extra:0,lease:5}
 ] // 亿元、建设月数、本站客流增幅、额外回本月数
}
function propertyQuote(id,tier){
 const {pop,job}=localStats(S.stops[id],TOD.radius)
 const plan=TOD.tiers[tier]
 const density=Math.min(1,(pop+job)/TOD.dense)
 const payback=plan.lease??Math.min(TOD.slowest,Math.round(TOD.slowest-(TOD.slowest-TOD.fastest)*density)+plan.extra)
 const asset=S.era.properties[id]
 const income=asset?.tier===tier?asset.income:Math.ceil(plan.cost*FIN.yuan/(payback-plan.months))
 return {...plan,tier,payback,income,pop:Math.round(pop),job:Math.round(job)}
}
function investProperty(id,tier){
 const e=S.era
 if(!e||!S.stops[id]||e.properties[id]||!TOD.tiers[tier])return false
 const q=propertyQuote(id,tier)
 if(cash6()<q.cost)return false
 S.money-=q.cost;e.spent+=q.cost
 e.propertySpent=(e.propertySpent||0)+q.cost
 e.properties[id]={tier,left:q.months,income:q.income}
 save();return true
}
function propertyGain(id){
 const asset=S.era.properties[id]
 return asset&&asset.left===0?TOD.tiers[asset.tier].gain:0
}
function propertyIncome(){
 return Object.values(S.era.properties).reduce((sum,a)=>sum+(a.left===0?a.income:0),0)
}
function finishProperty(news){
 for(const [id,a] of Object.entries(S.era.properties)){
  if(a.left>0&&--a.left===0)news.push(S.stops[id].name+'站物业竣工，下月起收租')
 }
}
function propertyPanel(id){
 const a=S.era.properties[id],q=propertyQuote(id,a?.tier??1)
 const info=row6('800 米内居民 / 岗位',nf(q.pop)+' / '+nf(q.job))+
  '<p>每站可投资一处物业。建成次月起收租，收入可用于建设。物业占收入越多，新签项目的政府补助比例越低。</p>'
 modal(esc(S.stops[id].name)+' · 站区投资',info+(a?
  '<div class="dash6"><b>'+q.name+' · '+(a.left?'还需 '+a.left+' 个月':'已出租')+'</b><small>月租 '+fmtCash(a.income)+' · 本站客流 +'+ratio6(q.gain)+'</small></div>':
  TOD.tiers.map((t,i)=>{
   const opt=propertyQuote(id,i)
   return '<section class="card6">'+row6(opt.name,money6(opt.cost))+
    row6('建设 '+opt.months+' 个月','月租 '+fmtCash(opt.income))+
    row6('客流 +'+ratio6(opt.gain),'含建设期约 '+opt.payback+' 个月回本')+btn6('tier-'+i,'查看投资方案',i===1)+'</section>'
  }).join('')))
 if(a)return
 TOD.tiers.forEach((t,i)=>$('tier-'+i).onclick=()=>{
  const opt=propertyQuote(id,i),lack=cash6()<opt.cost
  modal('确认投资 · '+esc(S.stops[id].name),row6(opt.name,money6(opt.cost))+
   row6('可用资金',money6(cash6()))+row6('预计月租',fmtCash(opt.income))+
   '<p>确认后立即扣款，不可撤销。'+opt.months+' 个月建成，次月起收租。回本估算未扣贷款利息和运营补差变化。</p>'+
   btn6('invest6',lack?'可用资金不足':'确认投资',true))
  $('exit').onclick=()=>propertyPanel(id)
  $('invest6').disabled=lack
  $('invest6').onclick=()=>{
   if(!investProperty(id,i))return
   dlg.close();station(id);toast(opt.name+' 已开工')
  }
 })
}
