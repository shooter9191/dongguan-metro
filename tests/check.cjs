const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 const url=process.argv[2]||require('url').pathToFileURL(path.resolve('DongguanMetro_v6.html')).href
 await p.goto(url);await p.waitForSelector('#era')
 const ev=f=>p.evaluate(f)
 const results=await ev(()=>{
  enter6(2017)
  S.era.story.left=1000 // 统一运营基线，事件另测
  const l=S.lines[0],km=lenOf(l)
  const stats={km,cost:buildCost(km,l.stops.length)/(1+FIN.inflation)**2}
  const commute=offers6[2]
  stats.early=assess6(commute)
  S.era.month=stamp(2017,12)
  stats.rail=assess6(commute)
  sign6(commute);stats.free=claim6(commute)&&!issued6(agreement(commute))
  S.era.month=stamp(2023)
  for(const [cars,hw,fare] of [[6,300,1],[4,420,1.25],[3,600,1.25]]){
   if(hw===600)for(const id of l.stops)S.stops[id].feeder=true
   l.cars=cars;l.headway=hw;S.city.fare=fare
   const reports=[]
   for(let i=0;i<12;i++){advanceMonth();reports.push(S.last)}
   const total=k=>reports.reduce((s,h)=>s+h[k],0)
   stats[hw]={day:total('board')/12,avg:total('rev')/reports.reduce((s,h)=>s+h.days*h.board,0),rev:total('rev'),cost:total('opCost'),cover:total('rev')/total('opCost')}
   S.era.month=stamp(2023)
  }
  const major=offers6[3],north=offers6[0]
  const add=pts=>S.lines.push({color:'#099',stops:pts.map(p=>addStation(p.x,p.y,p.name)),headway:300,cars:6})
  add(major.route)
  rebuild()
  stats.cases=[commute,north,major].map(pr=>{
   const pass=assess6(pr),negative=assess6({...pr,limit:pass.seconds-1})
   return [pass.text,pass.ok,negative.text]
  })
  stats.missing=assess6(major,[{points:[major.route[0],major.route.at(-1)],headway:300}]).text
  stats.noDirect=assess6(north,[{points:north.route.slice(0,4),headway:300},{points:north.route.slice(3),headway:300}]).ok
  for(let i=0;i<6;i++)add(major.route.map(p=>({...p,x:p.x+300*i,y:p.y+3500})))
  const t=performance.now();rebuild();const t1=performance.now()
  advanceMonth();const t2=performance.now()
  for(let i=0;i<20;i++)draw()
  stats.perf={stations:SID.length,rebuild:t1-t,month:t2-t1,draw:(performance.now()-t2)/20}
  return stats
 })
 console.log(results)
 assert.ok(!results.early.ok&&results.rail.ok&&results.free)
 assert.ok(results.rail.text.includes('城际'))
 assert.ok(results.cases.every(([,pass,t])=>pass&&t.includes('超时 1 秒')))
 assert.ok(results.missing.includes('大岭山')&&!results.noDirect)
 assert.ok(results[300].day>110000&&results[300].day<140000)
 assert.ok(results[300].rev>1.5e8&&results[300].rev<1.95e8)
 assert.ok(results[600].cover>1)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
