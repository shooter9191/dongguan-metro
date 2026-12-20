const span6=(a,b)=>dist(a,b)*UNIT
const agreement=p=>S.era.contracts[p.id]
const issued6=c=>c.paid.reduce((sum,x)=>sum+x.amount,0)
const used6=c=>c.parts.reduce((sum,x)=>sum+x.amount,0)
// 预拨款未被合规工程吸收的部分只能用于本项目，不能当作自由现金。
const eligible6=c=>c.parts.reduce((n,x)=>n+x.amount*(x.rate??c.rate),0)
const locked6=c=>c.done?0:Math.max(0,issued6(c)-eligible6(c))
const cash6=()=>S.money-Object.values(S.era.contracts).reduce((sum,c)=>sum+locked6(c),0)
const live6=()=>offers6.filter(p=>p.date<=S.era.month&&(!p.early||year6()<FIN.baseYear))
const contracts6=()=>live6().concat(legacyContracts())
function edgeExists(a,b){
 return S.lines.some(l=>l.stops.some((id,i)=>i&&
  ((near6(S.stops[id],a)&&near6(S.stops[l.stops[i-1]],b))||
   (near6(S.stops[id],b)&&near6(S.stops[l.stops[i-1]],a)))))
}
function quote6(p){
 const rate=share6(),met=assess6(p).ok,credits=[]
 const remoteRate=GM.share+(S.era.story.until>S.era.month?CITY_NEWS.bonus:0)
 const weights=p.route.slice(1).map((b,i)=>{
  const a=p.route[i]
  if(met||edgeExists(a,b))return 0
  const stations=[...(i?[]:[a]),b].filter(t=>!SID.some(id=>near6(S.stops[id],t)))
  if(p.id==='gm'){
   const q=gmBudget([a,b],stations)
   credits[i]=q.local*rate+q.remote*remoteRate
   return q.cost
  }
  return buildCost(span6(a,b),stations.length)
 })
 const budget=weights.reduce((s,v)=>s+v,0)
 const cap=p.id==='gm'?credits.reduce((s,v)=>s+v,0):budget*rate
 const north=S.era.contracts.north
 const match=p.id==='south'&&north?.done&&!north.refused&&used6(north)>0?FIN.match:0
 return {weights,budget,rate:budget?cap/budget:rate,cap,localRate:rate,remoteRate,credits,match,deadline:S.era.month+p.term-1,parts:[],paid:[]}
}
// 与一键布站取同一首段，签约前只计算首期可抵扣的专项，不预支后续拨款。
function signing7(p,c){
 const start=c.weights.findIndex(Boolean)
 if(start<0)return {blocked:false,html:''}
 const end=start<p.split?p.split:p.route.length-1
 const pts=p.route.slice(start,end+1).map(t=>S.stops[SID.find(id=>near6(t,S.stops[id]))]||t)
 const fresh=pts.filter(t=>p.route.includes(t))
 const km=pts.slice(1).reduce((n,b,i)=>n+span6(pts[i],b),0)
 const cost=p.id==='gm'?gmBudget(pts,fresh).cost:buildCost(km,fresh.length)
 const weight=c.weights.slice(start,end).reduce((a,b)=>a+b,0)
 const approved=Math.min(weight,cost)
 const eligible=p.id==='gm'?c.credits.slice(start,end).reduce((a,b)=>a+b,0)*approved/weight:approved*c.rate
 const net=cost-(c.match?eligible*FIN.advance+approved*c.match:Math.min(c.cap*FIN.first,eligible))
 const gap=Math.max(0,net-cash6()),amount=fundingAmount({gap})
 const blocked=amount+S.era.debt>FIN.credit
 const text=blocked?'资金缺口 '+money6(gap)+'，剩余授信不足，暂不能签约。先积累租金或偿还本金。':
  amount?'需贷款 '+money6(amount)+'，借后月息约 '+fmtCash(loanPreview(amount).interest):'无需贷款，预计剩 '+money6(cash6()-net)
 const html=row6('首期至'+esc(p.route[end].name)+'预计自垫',money6(net))+
  '<p class="'+(gap?'tip':'result6')+'">'+text+'</p>'+
  (p.id==='gm'?'<small>首段通车验收再拨 40%。未用专项款只抵工程款，不能还债。</small>':'')
 return {blocked,net,gap,html}
}
function sign6(p){
 if(agreement(p)||!live6().includes(p)||p.major&&Math.min(S.city.rating,health7().cap)<FIN.majorRating)return
 const c=quote6(p)
 if(signing7(p,c).blocked)return
 S.era.contracts[p.id]=c
 if(p.id==='gm')c.nodes=true
 save()
}
function progress6(c){
 if(!c.budget)return 1
 return c.parts.reduce((s,x)=>s+x.weight*x.progress,0)/c.budget
}
// 每个参考区间仅核准一次。改线可跨越中间参考站，绕行多花的钱不计入核准预算。
function approval6(p,pts,cost){
 const c=agreement(p),indices=new Set()
 if(!c||c.done||c.refused)return null
 let last=-1
 for(const pt of pts){
  const k=p.route.findIndex(a=>near6(pt,a))
  if(k<0)continue
  if(last>=0)for(let j=Math.min(k,last);j<Math.max(k,last);j++){
   if(c.weights[j]&&!c.parts.some(part=>part.indices.includes(j))&&!edgeExists(p.route[j],p.route[j+1]))indices.add(j)
  }
  last=k
 }
 const weight=[...indices].reduce((s,i)=>s+c.weights[i],0)
 if(!weight)return null
 const rate=p.id==='gm'?[...indices].reduce((s,i)=>s+c.credits[i],0)/weight:c.rate
 return {indices:[...indices],weight,rate,amount:Math.min(weight,cost),progress:0}
}
function record6(c,stage,amount){
 if(c.paid.some(x=>x.stage===stage))return
 c.paid.push({stage,amount,month:S.era.month})
 S.money+=amount;S.era.received+=amount
}
const tail6=c=>c.late&&S.era.difficulty==='hard'?0:c.late&&S.era.difficulty==='normal'?FIN.lateCut:1
function grant6(c,news){
 if(!c.budget||!c.parts.length||c.done||!tail6(c))return
 if(c.match){
  const part=c.parts.at(-1)
  record6(c,'第 '+c.parts.length+' 期开工',part.amount*part.rate*FIN.advance)
  return
 }
 if(!c.paid.length)record6(c,'开工',c.cap*FIN.first)
 // 老合同仍按过半拨款，新签跨市合同须有实际完工段。
 const milestone=c.nodes?c.parts.some(x=>x.progress===1):progress6(c)>=FIN.half
 if(milestone&&!c.paid.some(x=>x.stage==='进度')){
  const amount=c.cap*FIN.middle
  record6(c,'进度',amount);news.push((c.nodes?'首段验收拨款 +':'过半拨款 +')+money6(amount))
 }
}
function claim6(p,news=[],persist=true){
 const c=agreement(p)
 if(!c||c.done||c.refused||!assess6(p).ok||c.parts.some(x=>x.progress<1))return false
 grant6(c,news)
 if(locked6(c)>1e-8)record6(c,'收回余额',-locked6(c))
 const tail=Math.max(0,eligible6(c)-issued6(c))*tail6(c)
 if(used6(c))record6(c,'验收',tail)
 c.done=true
 if(tail)sound7('claim')
 news.push(p.name+' 已验收，尾款 '+money6(tail))
 if(persist)save()
 return true
}
function workQuote(e){
 const {len,pts}=route(e.ids)
 const cost=estimate6(e,{len,pts})
 const p=offers6.find(p=>p.id===e.project),c=p&&agreement(p)
 const part=p&&approval6(p,pts,cost)
 const match=part&&tail6(c)?part.amount*(c.match||0):0
 const first=part&&tail6(c)?c.match?part.amount*part.rate*FIN.advance:!c.paid.length?c.cap*FIN.first:0:0
 const available=cash6()+(part?Math.min(locked6(c),part.amount*part.rate):0)
 const usable=part?Math.min(first,part.amount*part.rate):0
 const tail=part?c.cap*(c.match?1-FIN.advance:1-FIN.first-FIN.middle)*tail6(c):0
 const duration=Math.max(1,Math.ceil(len/FIN.buildRate))
 const conflict=S.era.jobs.some(j=>e.extend&&j.line===e.i||e.ids.some(id=>j.stations[id]))
 return {cost,first,usable:usable+match,match,available,tail,duration,part,c,p,conflict,gap:Math.max(0,cost-available-usable-match)}
}
function startWork(e){
 const q=workQuote(e)
 if(q.gap>0||q.conflict||e.ids.length<2)return false
 const job={line:e.extend?e.i:null,color:e.color,prepend:e.prepend,ids:e.ids,stations:e.newStops,left:q.duration,months:q.duration,cost:q.cost}
 if(q.part){
  job.project=e.project;job.part=q.c.parts.push(q.part)-1
  grant6(q.c,[])
 }
 S.money-=q.cost-q.match;S.era.received+=q.match;S.era.spent+=q.cost;S.era.jobs.push(job)
 save()
 return true
}
function settleWorks(period){
 const e=S.era,news=[]
 let opened=false
 for(const j of e.jobs){
  j.left--
  if(j.project)e.contracts[j.project].parts[j.part].progress=1-j.left/j.months
  if(j.left)continue
  Object.assign(S.stops,j.stations)
  if(j.line===null)S.lines.push({color:j.color,stops:j.ids,headway:FIN.service,cars:FIN.cars})
  else joinExtension({i:j.line,prepend:j.prepend,added:j.ids.slice(1)})
  if(j.project==='gm')S.lines[j.line??S.lines.length-1].gm=true
  opened=true
  news.push(S.stops[j.ids[0]].name+' — '+S.stops[j.ids.at(-1)].name+' 已通车')
 }
 e.jobs=e.jobs.filter(j=>j.left)
 if(opened)rebuild(false)
 for(const p of contracts6()){
  const c=agreement(p)
  if(!c||c.done||c.refused)continue
  grant6(c,news)
  if(period<c.deadline||c.late)continue
  if(claim6(p,news,false))continue
  c.late=true
  if(e.difficulty==='normal')S.city.rating=Math.max(0,S.city.rating-FIN.lateRating)
  if(e.difficulty==='hard'&&locked6(c))record6(c,'收回余额',-locked6(c))
  news.push(p.name+' 已延期 · '+lateRules[e.difficulty])
 }
 return news
}
function bank6(delta){
 const e=S.era
 if(!Number.isFinite(delta)||delta+e.debt>FIN.credit||e.debt+delta<0||cash6()+delta<0&&delta<0)return
 e.debt=Math.round((e.debt+delta)*100)/100;e.borrowed+=delta;S.money+=delta
 if(e.restructured)e.restructured=Math.min(e.restructured,e.debt)
 S.city.rating=Math.min(S.city.rating,health7().cap)
 save();update()
}
