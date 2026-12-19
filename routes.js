// 走向取自现有离线地图。历史时间只影响外部服务与参考图，玩家地铁另算。
let facilities6,offers6
const near6=(a,b)=>dist(a,b)*UNIT<=FIN.radius
function corridors6(){
 const station=name=>{
  const p=PLACES.find(q=>q.name===(name==='鸿福路'?'市民中心':name)&&['subway','station'].includes(q.type)&&q.x>14000&&q.x<41000&&q.y>10000&&q.y<30500)
  if(!p)throw Error('参考站点缺失 '+name)
  return {...p,name}
 }
 const points=str=>str.split(' ').map(station)
 const two=points('东莞火车站 茶山 榴花公园 下桥 天宝 东城 旗峰公园 鸿福路 西平 蛤地 陈屋 寮厦 珊美 展览中心 虎门火车站')
 const one=points('东莞西站 厚德 昌平 人民医院 曲海 坝头 元美 中心广场 鸿福路 立新 东城南站 同沙公园 牛山 连平 大岭山 金桔 广东医大 松山湖 松佛 大朗 荔香公园 凤山 黄江 黄牛埔')
 const east=points('常平东 樟木头东 银瓶')
 const west=points('道滘 西平西 东城南站 寮步 松山湖北 大朗镇 常平南')
 facilities6=[
  {name:'2 号线',date:stamp(2016,5),points:two},
  {name:'1 号线',date:stamp(2025,11),points:one},
  {name:'莞惠城际东段',date:stamp(2016,3),points:east,rail:true},
  {name:'莞惠城际西段',date:stamp(2017,12),points:[...west,east[0]],rail:true}
 ]
 // 限时单位秒，工期单位月。通勤只约束两端，重大项目按顺序验收。
 offers6=[
  {id:'north',name:'北部进城',type:'地铁直达',date:stamp(2015),term:18,route:two.slice(0,8),split:3,direct:true,limit:30*60},
  {id:'south',name:'虎门枢纽',type:'地铁直达',date:stamp(2016,5),term:24,route:two.slice(7),split:3,direct:true,limit:42*60},
  {id:'east',name:'松山湖通勤',type:'改善通勤',date:stamp(2017,12),term:18,route:two.slice(5,9),via:west.slice(1,5),split:2,direct:false,limit:45*60},
  {id:'major',name:'滨湖科创走廊',type:'重大项目',date:stamp(2018),term:36,route:one.slice(8,18),split:6,direct:true,major:true,limit:41*60},
  {id:'west',name:'水乡进城',type:'重大项目',date:stamp(2017),term:24,route:one.slice(0,9),split:4,direct:false,major:true,limit:35*60}
 ]
 setupGM(points)
 offers6.push(...earlyProjects(points),gmProject)
 for(const p of offers6)p.targets=p.major?[p.route[0],p.route[p.split],p.route.at(-1)]:[p.route[0],(p.via||p.route).at(-1)]
}
function rail6(){
 const [east,west]=facilities6.filter(r=>r.rail&&r.date<=S.era.month)
 return east?[{name:'莞惠城际',points:west?[...west.points.slice(0,-1),...east.points]:east.points,rail:true,headway:FIN.railWait},...gmService()]:[]
}
function services6(){
 return S.lines.map((l,i)=>({name:lineTitle(i),headway:l.headway,points:l.stops.map(id=>S.stops[id])})).concat(rail6())
}
// 每个状态同时记录所在列车、站序和已按顺序经过的必经站。只在实际换乘时增加步行及下一班的候车时间。
function assess6(p,services=services6()){
 const lines=services.filter(l=>!p.direct||!l.rail)
 const nodes=lines.flatMap(l=>l.points.map((pt,i)=>({pt,i,l,edges:[]})))
 const met=p.targets.map(t=>nodes.some(n=>near6(n.pt,t)))
 const missing=p.targets.filter((t,i)=>!met[i]).map(t=>t.name)
 if(missing.length)return {ok:false,met,text:'还差 '+missing.join('、')+' 站点覆盖'}
 const queue=[],best=new Map()
 function visit(n,k,time,path){
  if(near6(n.pt,p.targets[k]))k++
  const key=n.id+'-'+k
  if((best.get(key)??Infinity)<=time)return
  best.set(key,time);queue.push({n,k,time,path,key})
 }
 nodes.forEach((n,id)=>{
  n.id=id
  if(near6(n.pt,p.targets[0]))visit(n,0,n.l.headway/2,[n.l.name])
  for(const m of nodes){
   const d=dist(n.pt,m.pt)*UNIT
   if(n.l===m.l){
    if(Math.abs(n.i-m.i)===1)n.edges.push([m,d/(n.l.rail?FIN.railSpeed:RUN_SPEED)*3600+DWELL*60])
   }else if(!p.direct&&d<=FIN.radius){
    const transfer=n.pt===m.pt&&n.pt.transfer?1.8:TRANSFER
    n.edges.push([m,transfer*60+d/FIN.walk*3600+m.l.headway/2])
   }
  }
 })
 while(queue.length){
  queue.sort((a,b)=>b.time-a.time)
  const {n,k,time,path,key}=queue.pop()
  if(time>best.get(key))continue
  if(k===p.targets.length){
   const seconds=Math.ceil(time),gap=seconds-p.limit
   return {ok:gap<=0,met,seconds,text:path.join(' → ')+' · '+seconds+' 秒，'+(gap>0?'超时 '+gap+' 秒':'余量 '+(-gap)+' 秒')}
  }
  for(const [m,t] of n.edges)visit(m,k,time+t,n.l===m.l?path:path.concat(m.l.name))
 }
 return {ok:false,met,text:p.direct?'没有同一班地铁按顺序到达':'各站之间尚未连通'}
}
