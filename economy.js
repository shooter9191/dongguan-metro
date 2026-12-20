// 票款与运营成本用元，建设、贷款和现金用亿元，时间为一个运营日代表一个自然月。
const FIN={
 yuan:1e8, baseYear:2015, cash:55, km:4.6, station:2, inflation:.035, // 亿、亿/km、亿/站、年涨幅
 carKm:6, stationDay:2400*6/16.5, // 基准运力元/车公里、元/站日，站务同比缩放
 fixed:.20, train:.62, // 行车预算中线路维护占比、按列次计的占比，其余随车厢数变化
 riders:124200, referenceYear:2023, growth:.027, referenceKm:37.7, referenceStops:15, // 人次/日、年增长率
 service:300, cars:6, fareStep:7, elasticity:.6, waitLoss:.22, feed:.04, // 秒、节、公里/元、需求弹性、等车敏感度、城际接驳增量
 feederGain:.36, gatesGain:.08, lengthCap:1.5, // 全线公交接驳和闸机潜在增量、站距对客流的贡献上限
 tight:.6, healthy:.85, excellent:1, relief:.8, // 覆盖率分界、运营缺口补差比例
 rating:75, minRating:45, majorRating:66, bad:-2, good:2, crowd:.08, // 口碑分、滞留比例
 share:.60, minShare:.48, decline:.002, scale:.0002, lowPenalty:.005, maxLow:6, // 比例、每年、每公里、每月
 match:.36,advance:.95,confirmDebt:20, // 起步配套比例、分段预拨比例、二次确认本金（亿）
 first:.3, middle:.4, half:.5, lateCut:.5, lateRating:10, // 补助比例、进度、违约扣分
 annual:.048, loanStep:10, credit:200, months:12, // 年息、亿、亿、月
 buildRate:2, radius:.65, railWait:1200, railSpeed:100, walk:4.5, // 公里/月、公里、城际间隔秒、公里/时
}
const stamp=(year,month=1)=>year*FIN.months+month-1
const date6=(m=S.era.month)=>Math.floor(m/FIN.months)+'年'+(m%FIN.months+1)+'月'
const year6=()=>Math.floor(S.era.month/FIN.months)
const eraKey=y=>'dgmetro6-era'+y
const money6=n=>n.toFixed(2)+' 亿'
const ratio6=n=>(n*100).toFixed(1)+'%'
const grade6=n=>n<FIN.tight?'吃紧':n<FIN.healthy?'正常':n<=FIN.excellent?'健康':'优秀'
// 减编仍需司机、调度和整列维护，减班也不能撤掉轨道维护。基准班次等效 6 元/车公里。
function runCost6(km,cars,seconds){
 const units=FIN.fixed*FIN.cars/FIN.service+(FIN.train*FIN.cars+(1-FIN.fixed-FIN.train)*cars)/seconds
 return 120*km*units*FIN.carKm
}
const buildCost=(km,n)=>Math.round((km*FIN.km+n*FIN.station)*(1+FIN.inflation)**(year6()-FIN.baseYear)*100)/100
function share6(){
 const e=S.era,km=S.lines.reduce((n,l)=>n+lenOf(l),0)
 const propertyShare=e.property/Math.max(1,(S.last?.rev||0)+e.property)
 return Math.max(FIN.minShare,FIN.share-e.low*FIN.lowPenalty-propertyShare*TOD.shareCut-(e.aidUntil>e.month?RESCUE.cut:0)-(e.strong?0:Math.max(0,year6()-FIN.baseYear)*FIN.decline+km*FIN.scale))
}
function eraState(start,difficulty){
 return {schema:63,story:storyState(),start,difficulty,month:stamp(start),jobs:[],contracts:{},low:0,strong:false,debt:0,property:0,properties:{},auto:'off',spent:0,received:0,borrowed:0,railTrips:0,showPlan:true}
}
// 高峰曲线归一化，逐分钟投放整批人次，避免低流量线路取整为零。
const demandCache=new WeakMap()
function demand6(l){
 const hubs=rail6().filter(r=>!r.branch).flatMap(r=>r.points)
 const n=l.stops.length,km=lenOf(l)
 const hub=l.stops.findIndex(id=>hubs.some(p=>near6(p,S.stops[id])))
 const base=FIN.riders*(1+FIN.growth)**(year6()-FIN.referenceYear)
 const size=Math.sqrt(Math.min(km/FIN.referenceKm,n/FIN.referenceStops*FIN.lengthCap)*n/FIN.referenceStops)
 let gain=0
 const weights=l.stops.map(id=>{
  const {pop,job}=coverStats(id),p=S.stops[id]
  const extra=(p.feeder?FIN.feederGain:0)+(p.gates?FIN.gatesGain:0)+propertyGain(id)+(p.factory||0)+(p.shuttle?ACCESS.gain:0)
  gain+=extra/n
  return Math.sqrt(1+pop+job)*(1+extra)
 })
 const total=weights.reduce((a,b)=>a+b,0)
 const sums=weights.map((v,i)=>weights.slice(0,i+1).reduce((a,b)=>a+b,0)/total)
 const ds=[0]
 for(const d of l.segKm)ds.push(ds.at(-1)+d)
 const cross=crossMarket(l)
 const data={base:base*size*(1+gain)*(cross?.factor??1),hub,sums,ds,cross}
 demandCache.set(l,data)
 return data
}
function eraMinute(t,slot){
 const c=S.city
 c.stationCost+=SID.length*FIN.stationDay/OP_MIN
 S.lines.forEach((l,i)=>{
  const data=demandCache.get(l)||demand6(l)
  const km=120/l.headway*data.ds.at(-1)*l.cars
  const cost=runCost6(data.ds.at(-1),l.cars,l.headway)
  c.runCost=(c.runCost??c.carKm*FIN.carKm)+cost
  c.carKm+=km
  lineAccount(i).cost+=cost+l.stops.length*FIN.stationDay/OP_MIN
  const daily=data.base*(S.mall?1+MALL.tenants[S.mall.tenant].flow:1)*(1+(S.era.story.traffic||0))*c.fare**(-FIN.elasticity)*(FIN.service/l.headway)**FIN.waitLoss
  const branchFeed=data.cross?.hub>=0?GM.feed:0
  const feed=(data.hub>=0?FIN.feed:0)+branchFeed
  l.carry=(l.carry||0)+daily*(1+feed)*rateAt(t)/eraWeight/TRIP_UNIT
  // 同一时刻采用可复现的抽样，重载不重抽整个当月。
  let seed=(t+1)*(i+1)+S.day*1440
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(;l.carry>=1;l.carry--){
   const source=rand()*(1+feed),rail=source<feed,branch=source<branchFeed,r=rand()
   const from=branch?data.cross.hub:rail?data.hub:data.sums.findIndex(v=>v>=r)
   const to=(from+1+Math.floor(rand()*(l.stops.length-1)))%l.stops.length
   const d=Math.abs(data.ds[from]-data.ds[to])
   const leg={li:i,dir:to-from,from,to,sidFrom:l.stops[from],sidEnd:l.stops[to]}
   const fare=fareOf(d)
   if(!boardTrip({legs:[leg],mins:d/RUN_SPEED*60+DWELL*Math.abs(from-to)+l.headway/120},fare,slot))continue
   if(branch)S.era.branch=(S.era.branch||0)+TRIP_UNIT
   else if(rail)S.era.railTrips+=TRIP_UNIT
   if(data.cross&&data.cross.south[from]!==data.cross.south[to]){
    S.era.crossTrips=(S.era.crossTrips||0)+TRIP_UNIT
    S.era.crossRev=(S.era.crossRev||0)+TRIP_UNIT*fare
   }
  }
 })
}
let eraWeight
function closeMonth(){
 const e=S.era,days=new Date(year6(),e.month%FIN.months+1,0).getDate()
 e.property=propertyIncome()
 const mall=S.mall?rent7():0
 const rev=S.stat.rev*days,opCost=((S.city.runCost??S.city.carKm*FIN.carKm)+S.city.stationCost)*days
 S.city.runCost=0
 const cover=opCost?rev/opCost:0,total=opCost?(rev+e.property+mall)/opCost:0
 const sub=Math.max(0,opCost-rev-e.property-mall)*FIN.relief
 const risk=health7()
 const interest=loanCost(e.debt,rev+e.property+mall+sub-opCost)
 const profit=rev+e.property+mall+sub-opCost-interest
 S.money+=profit/FIN.yuan
 if(opCost){
  const crowded=S.stat.left>FIN.crowd*S.stat.board
  e.low=clamp(e.low+(cover<FIN.tight?1:-1),0,FIN.maxLow)
  e.strong=cover>FIN.excellent
  S.city.rating=clamp(S.city.rating+(cover<FIN.tight?FIN.bad:cover>=FIN.healthy?FIN.good:0)+(crowded?FIN.bad:0),Math.min(FIN.minRating,S.city.rating),risk.cap)
 }
 S.city.rating=Math.min(S.city.rating,risk.cap)
 const period=e.month,opened=e.jobs.filter(j=>j.left===1).map(j=>j.project||null),opening=opened.length>0,news=settleWorks(period)
 if(opening){
  sound7('open')
  const rise=mallLinks()
  if(rise){news.push(rise);setTimeout(()=>sound7('rent'),360)}
 }
 finishProperty(news)
 const reward=settleAccess(news)
 const story=settleStory(period)
 if(story)news.push('城市来信 · '+story.title)
 const decisions=manageMonth()
 e.month++
 if(e.month%FIN.months===0)dirty=baseDirty=true
 for(const p of live6())if(p.date===e.month)news.push('新项目 · '+p.name)
 for(const r of references6())if(r.rail&&r.date===e.month)news.push(r.name+' 开始接驳')
 S.last={period,heavy:risk.heavy,relief:risk.relief,debtRatio:risk.ratio,mall,days,board:S.stat.board,rail:e.railTrips,left:S.stat.left,peak:S.stat.maxLoad,rev,sub,opCost,cover,total,property:e.property,interest,profit,spent:e.spent,received:e.received,borrowed:e.borrowed,news,rating:S.city.rating}
 const events=monthEvents(news)
 Object.assign(S.last,{opening,locked:S.money-cash6(),balance:S.money,available:cash6(),propertySpent:e.propertySpent||0,auto:e.auto,decisions,events})
 S.last.aid=e.aid||0;S.last.reward=reward
 S.last.story=story;S.last.investment=e.story.investment;e.story.investment=0
 S.last.opened=opened
 Object.assign(S.last,{crossTrips:e.crossTrips||0,crossRev:(e.crossRev||0)*days,branch:e.branch||0})
 Object.assign(e,{crossTrips:0,crossRev:0,branch:0})
 Object.assign(e,{spent:0,propertySpent:0,received:0,borrowed:0,railTrips:0,aid:0})
 for(const l of S.lines)demandCache.delete(l)
}
function advanceMonth(){
 const end=S.minute-S.minute%1440+1440
 while(++S.minute<end)simMinute()
 S.day++
 dayEnd()
 save()
}
