// 游戏走廊，梅塘与深理工之间按地图坐标近似分界，不代表法定行政界或批复线路。
const GM={border:25000,premium:1.25,share:.68,interval:360,radius:800,dense:15000,min:.8,range:.4,feed:.06}
let gmProject,gmBranch
function setupGM(points){
 gmProject={id:'gm',name:'黄江 · 光明城',type:'跨市重大项目',date:stamp(2021),term:36,
  route:points('黄江 黄牛埔 梅塘 深理工 光明 光明城'),split:2,major:true,direct:true,limit:39*60}
 gmBranch=[
  {name:'深圳 6 号线支线一期',date:stamp(2022,11),points:points('深理工 中大 圳美 光明'),rail:true,branch:true},
  {name:'深圳 6 号线支线二期',date:stamp(2025,9),points:points('光明 碧眼 虹桥公园 光明城'),rail:true,branch:true}
 ]
}
function gmSigned(){
 const c=S?.era?.contracts.gm
 return !!c&&!c.refused
}
function references6(){
 return gmSigned()?[...facilities6,...gmBranch]:facilities6
}
function gmService(){
 if(!gmSigned()||S.era.month<gmBranch[0].date)return []
 const [first,next]=gmBranch
 const points=S.era.month<next.date?first.points:first.points.concat(next.points.slice(1))
 return [{name:'深圳 6 号线支线',points,headway:GM.interval,branch:true,rail:true}]
}
// 跨界区间按实际两侧长度分摊，车站按站址计价。
function szFraction(a,b){
 if(a.y>=GM.border&&b.y>=GM.border)return 1
 if(a.y<GM.border&&b.y<GM.border)return 0
 return (Math.max(a.y,b.y)-GM.border)/Math.abs(a.y-b.y)
}
function gmBudget(pts,newStations){
 let dg=0,sz=0
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],len=span6(a,b),frac=szFraction(a,b)
  dg+=len*(1-frac);sz+=len*frac
 }
 const south=newStations.filter(s=>s.y>=GM.border).length
 const local=buildCost(dg,newStations.length-south)
 const remote=Math.round(buildCost(sz,south)*GM.premium*100)/100
 return {local,remote,cost:local+remote}
}
function estimate6(e,r){
 const stops=Object.values(e.newStops)
 return e.project==='gm'?gmBudget(r.pts,stops).cost:buildCost(r.len,stops.length)
}
function crossMarket(l){
 if(!l.gm||!gmSigned())return null
 const points=l.stops.map(id=>S.stops[id]),south=points.map(p=>p.y>=GM.border)
 const area=points.filter((p,i)=>south[i])
 if(!area.length||area.length===points.length)return null
 const density=area.reduce((n,p)=>{
  const a=localStats(p,GM.radius)
  return n+a.pop+a.job
 },0)/area.length
 const hub=S.era.month>=gmBranch[1].date?points.findIndex(p=>near6(p,gmProject.route.at(-1))):-1
 return {hub,south,factor:GM.min+GM.range*Math.min(1,density/GM.dense)}
}
function gmAdvance(p,c){
 const start=c.weights.findIndex(Boolean)
 if(start<0)return ''
 const end=start<p.split?p.split:p.route.length-1
 const pts=p.route.slice(start,end+1).map(t=>S.stops[SID.find(id=>near6(t,S.stops[id]))]||t)
 const cost=gmBudget(pts,pts.filter(t=>p.route.includes(t))).cost
 const weight=c.weights.slice(start,end).reduce((a,b)=>a+b,0)
 const eligible=c.credits.slice(start,end).reduce((a,b)=>a+b,0)*Math.min(1,cost/weight)
 return row6('首期至'+esc(p.route[end].name)+'预计自垫',money6(cost-Math.min(c.cap*FIN.first,eligible)))+
  '<small>开工预拨 30%，首段通车验收再拨 40%，余款按核准支出结清。未使用的专项款只能抵扣本项目工程，不能还债。</small>'
}
function gmInfo(c){
 return '<p class="result6">游戏设定 · 深圳侧造价 × '+GM.premium+'，深圳分担该侧核准价的 '+ratio6(c.remoteRate??GM.share)+'。东莞侧补助 '+ratio6(c.localRate)+'。2025 年 9 月起可在光明城接驳深圳 6 号线支线。</p>'
}
function focusGuangming(){
 dlg.close();list();fit(gmProject.route);dirty=true
}
