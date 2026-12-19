// 人口取东莞五普与 2023 统计公报的万人数。岗位用同一比例代理，格局沿用离线地图。
const EARLY={year:2000,people:644.57,modern:1048.53,cash:33}
function densityFactor(){
 if(!S?.era||year6()>=FIN.referenceYear)return 1
 const initial=EARLY.people/EARLY.modern
 const curve=year=>(1+FIN.growth)**(year-EARLY.year)-1
 return initial+(1-initial)*curve(year6())/curve(FIN.referenceYear)
}
function scaledArea(pop,job){
 const factor=densityFactor()
 return {pop:pop*factor,job:job*factor}
}
function earlyProjects(points){
 // 游戏虚构的先导项目。进入 2015 后不再发新约，已签工程保留原合同。
 return [
  ['center00','中心区先导线',2000,'天宝 东城 旗峰公园 鸿福路 西平',2,20],
  ['south05','会展接驳线',2005,'寮厦 珊美 展览中心 虎门火车站',2,25],
  ['lake10','大学城通勤线',2010,'大岭山 金桔 广东医大 松山湖',1,18]
 ].map(([id,name,year,path,split,minutes])=>({
  id,name,date:stamp(year),type:'地铁直达',early:true,term:18,route:points(path),split,direct:true,limit:minutes*60
 }))
}
function legacyContracts(){
 return offers6.filter(p=>p.early&&year6()>=FIN.baseYear&&agreement(p)&&!agreement(p).done)
}
