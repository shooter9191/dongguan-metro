// 开局物业只在创建新公司时发放。基准租金按推荐首段、30 天标准运力核定，金额为元。
const MALL={
 share:.70,days:30,km:2.5,levels:3,raise:.40,link:.07,max:5,
 shops:['东城','鸿福路','西平','虎门火车站','东莞火车站','中心广场','松山湖','旗峰公园','黄江','光明城'],
 tenants:[
  {name:'零售',rent:1,flow:.02,tip:'稳定租金 · 客流 +2%'},
  {name:'餐饮',rent:.88,flow:.09,tip:'租金 −12% · 客流 +9%'},
  {name:'娱乐',rent:1,flow:.05,tip:'旺季租金 +45%，淡季 −35% · 客流 +5%'}
 ]
}
function connectedMarkets(){
 const seen=new Set(),links=new Set()
 const markets=offers6.flatMap(p=>p.route.filter(t=>MALL.shops.includes(t.name)))
 for(const line of S.lines)for(const id of line.stops){
  if(seen.has(id)||markets.some(t=>near6(t,S.stops[id])))links.add(id)
  seen.add(id)
 }
 return links.size
}
function newCompany(){
 const p=liveStarter()
 const pts=p?p.route.slice(0,p.split+1):facilities6[0].points
 const km=pts.slice(1).reduce((sum,b,i)=>sum+span6(pts[i],b),0)
 let daily=runCost6(km,FIN.cars,FIN.service)*OP_MIN+FIN.stationDay*pts.length
 if(!S.era&&S.lines.length){
  const stops=new Set(S.lines.flatMap(l=>l.stops))
  daily=S.lines.reduce((n,l)=>n+120/l.headway*lenOf(l)*l.cars*COST_CARKM*OP_MIN,stops.size*COST_ST_DAY)
 }
 S.mall={v:1,tenant:0,level:0,links:0,initial:connectedMarkets(),base:Math.round(daily*MALL.days*MALL.share),guide:'mall'}
}
function liveStarter(){
 return S.era?.start===2000?offers6.find(p=>p.id==='center00'):S.era?.start===2015?offers6[0]:null
}
function rent7(tenant=S.mall.tenant,level=S.mall.level){
 const m=S.mall,month=S.era?S.era.month:Math.floor((S.day-1)/MALL.days)
 const factor=tenant===2?([0,1,6,9,11].includes(month%12)?1.45:.65):MALL.tenants[tenant].rent
 return Math.round(m.base*factor*(1+m.links*MALL.link)*(1+level*MALL.raise))
}
function mallLinks(){
 const m=S.mall
 if(!m)return ''
 const count=Math.min(MALL.max,connectedMarkets()-m.initial)
 m.guide=null
 if(count<=m.links)return ''
 const before=rent7()
 m.links=count
 return '商圈接通 · 商场月租增加 '+fmtCash(rent7()-before)+'，现为 '+fmtCash(rent7())
}
function mallCost(){
 return S.era?buildCost(MALL.km,0):MALL.km*COST_KM
}
function expandMall(){
 const m=S.mall,cost=mallCost()
 if(!m||m.level>=MALL.levels||!S.free&&spendable()<cost)return false
 if(!S.free)S.money-=cost
 if(S.era){S.era.spent+=cost;S.era.propertySpent=(S.era.propertySpent||0)+cost}
 m.level++;save();return true
}
function mallPanel(){
 const m=S.mall,k=MALL,price=mallCost()
 if(m.guide==='mall'){m.guide='plan';save()}
 const refresh=()=>{list();mallPanel()}
 const max=m.level>=k.levels,lack=!S.free&&spendable()<price
 modal('鸿福里 · 商场经营','<section class="estate"><small>预计月租 · '+k.tenants[m.tenant].name+'</small><h2>'+fmtCash(rent7())+'</h2><span>'+(S.era?'每月自动收租':'按 30 天折算，每天入账 '+fmtCash(rent7()/k.days))+' · 商圈加成 '+ratio6(m.links*k.link)+'</span></section>'+
 '<p>新接通一个换乘站或重点商圈，基础租金增加 7%，最多五站。商场和独立站区物业分别记账。</p>'+
 '<div class="row">'+k.tenants.map((t,i)=>btn6('tenant'+i,t.name,m.tenant===i)).join('')+'</div><p>'+k.tenants[m.tenant].tip+'。切换立即影响客流，结算按当期租户收租。</p>'+
 row6('上盖地块 · '+(m.level?'已建 '+m.level+' 期':'待开发'),max?'已建满':money6(price))+
 (max?'':row6('扩建后预计月租',fmtCash(rent7(m.tenant,m.level+1)))+btn6('expand7',lack?'资金不足':'扩建上盖 · 增加一档租金'))+
 '<hr>'+btn6('next7',S.era?'去选政府项目':'开始规划线路',true))
 k.tenants.forEach((t,i)=>$('tenant'+i).onclick=()=>{m.tenant=i;save();refresh()})
 if(!max){
  $('expand7').disabled=lack
  $('expand7').onclick=()=>{
   modal('开发上盖地块',row6('一次性投入',money6(S.free?0:price))+row6('月租增加',fmtCash(rent7(m.tenant,m.level+1)-rent7()))+btn6('confirm7','确认扩建',true))
   $('exit').onclick=mallPanel
   $('confirm7').onclick=()=>{if(expandMall())refresh()}
  }
 }
 $('next7').onclick=()=>{dlg.close();list();if(S.era)projects6();else build(null)}
}
function prologue(){
 const year=S.era?.start||'新的起点'
 const lines=['上一世，我掌管东莞地铁。','线路修得太慢，债务滚得太快。最后一班车开走时，账本上还是一片红。','再睁眼，我回到了 '+year+(S.era?' 年。':'。'),'这一次，交到我手里的还有一座商场、一块上盖地块。','先用租金稳住账本，再让地铁把人带回来。','这一世，我要让东莞地铁成为广东的骄傲。']
 modal('序章','<section id="prologue"><small>东莞　/　'+year+'</small>'+lines.map((s,i)=>'<p style="--i:'+i+'">'+s+'</p>').join('')+btn6('skipIntro','跳过序章')+'</section>')
 const start=()=>modal('这一世，从收租开始','<section class="estate"><small>鸿福里商场 · 预计月租</small><h2>'+fmtCash(rent7())+'</h2><span>已接管一座商场和一块上盖地块</span></section><p>先查看商场收入，再'+(S.era?'签一个政府项目':'画一条地铁线')+'。接通商圈，让下一笔租金涨起来。</p>'+btn6('visit7','第一步 · 查看商场',true))
 const begin=()=>{start();$('visit7').onclick=mallPanel}
 $('skipIntro').onclick=begin;$('exit').onclick=begin
 $('prologue').lastElementChild.previousElementSibling.onanimationend=()=>{$('skipIntro').textContent='接管公司'}
}
