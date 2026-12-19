const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=f=>require('url').pathToFileURL(require('path').resolve(f)).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage(),ev=f=>p.evaluate(f)
  await p.goto(url('DongguanMetro_v610.html'));await p.click('#era');await p.click('#start2017')
  const prior=await ev(()=>{
   bank6(170);S.money=.2
   for(let i=0;i<3;i++)advanceMonth()
   return localStorage.getItem(SAVEKEY)
  })
  await p.goto(url('DongguanMetro_v6.html'));await p.waitForSelector('#era')
  await p.evaluate(s=>localStorage.setItem(eraKey(2017),s),prior)
  await p.click('#era');await p.click('#resume2017');await p.click('#rep')
  assert.ok(await ev(()=>S.money===JSON.parse(localStorage.getItem(SAVEKEY)).money&&S.money<0&&S.last.interest===68e6))
  assert.match(await p.innerText('#dialog'),/7200.00 万/)
  await p.click('#relief6');await p.click('#confirmRelief')
  const results=await ev(()=>{
   const start=cash6(),rating=S.city.rating,rate=share6()
   const again=applyRelief()
   loadState(storageGet(SAVEKEY))
   const same=cash6()===start
   S.city.fare=1.25;S.lines[0].cars=3;S.lines[0].headway=600
   advanceMonth()
   return {start,rating,rate,again,same,profit:S.last.profit,interest:S.last.interest,aid:S.last.aid}
  })
  console.log('债务重组',results)
  assert.ok(results.start>=10&&results.rating<75&&results.rate<.5&&!results.again&&results.same&&results.aid>0&&results.profit>0)
  const ops=await ev(()=>{
   enter6(2017,null,'normal');S.era.auto='cover'
   const l=S.lines[0],wait=[]
   for(let i=0;i<24;i++){advanceMonth();wait.push(l.headway)}
   S.era.auto='riders';l.cars=4;l.headway=240
   const change=()=>{S.city.perLine=[{peak:.44,rides:90000}];manageMonth();return l.cars}
   return {wait,max:Math.max(...wait),cars:[change(),change()]}
  })
  console.log('托管',ops);assert.ok(ops.max<=420&&ops.cars[0]===4&&ops.cars[1]>4)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
