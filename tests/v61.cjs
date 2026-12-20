const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=f=>require('url').pathToFileURL(require('path').resolve(f)).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const ev=f=>p.evaluate(f),tap=id=>p.tap('#'+id)
  await p.goto(url('DongguanMetro_v600.html'));await tap('era');await tap('start2017')
  const old=await ev(()=>{advanceMonth();return localStorage.getItem(SAVEKEY)})
  await p.goto(url('DongguanMetro_v6.html'));await p.waitForSelector('#era')
  await p.evaluate(s=>localStorage.setItem(eraKey(2017),s),old)
  await tap('era');await tap('resume2017')
  // 隔离旧版的到期、竣工和发布日对照，随机来信另在 events.cjs 验证。
  await ev(()=>{S.era.story.left=1000;CITY_NEWS.min=1000})
  assert.ok(await ev(()=>S.hist.length===1&&S.era.auto==='off'&&!Object.keys(S.era.properties).length))
  assert.equal(await ev(()=>S.money),JSON.parse(old).money)
  await tap('auto6');await tap('mode-cover')
  const auto=await ev(()=>{
   const start=S.era.month
   for(let i=0;i<24;i++)advanceMonth()
   const reports=S.hist.slice(-24)
   return [S.era.month-start,reports.every(h=>h.decisions.length>0),reports.some(h=>h.decisions.some(s=>s.includes('→'))),S.era.jobs.length,S.era.debt,Object.keys(S.era.contracts).length,S.era.spent]
  })
  assert.deepEqual(auto,[24,true,true,0,0,0,0])
  const managed=await ev(async()=>{
   enter6(2017,null,'normal')
   const schedules=[]
   for(const mode of ['cover','riders']){
    S.era.auto=mode;advanceMonth()
    schedules.push(S.last.decisions[0])
   }
   const id=S.lines[0].stops[7]
   investProperty(id,1)
   const start=storageGet(SAVEKEY),summary=()=>JSON.stringify([S.money,S.city.rating,S.hist,S.era,S.lines[0].headway,S.lines[0].cars])
   await skip6('event')
   const fast=summary()
   dlg.close();loadState(start)
   for(let i=0;i<6;i++)advanceMonth()
   const equal=fast===summary()
   details(0);$('hw').value='360';$('hw').dispatchEvent(new Event('change'))
   return {equal,schedules,manual:S.era.auto==='off'}
  })
  console.log('调度策略',managed)
  assert.ok(managed.equal&&managed.manual&&managed.schedules[0]!==managed.schedules[1])
  const compare=await ev(async()=>{
   enter6(2015,null,'normal');S.era.auto='riders'
   const p=offers6[0];sign6(p);place6(p,p.split,false);startWork(editing);list()
   const snapshot=storageGet(SAVEKEY)
   const state=()=>JSON.stringify([S.era,S.money,S.city.rating,S.hist,S.lines.map(l=>[l.headway,l.cars])])
   await skip6('event')
   const n=S.day-snapshot.day,fast=state()
   dlg.close();loadState(snapshot)
   for(let i=0;i<n;i++)advanceMonth()
   const result={n,same:fast===state(),paid:agreement(p).paid.length,events:S.last.events}
   const c=agreement(p);c.deadline=S.era.month+4
   await skip6('event');result.warning=S.last.events
   dlg.close();S.money=1;await skip6('event');result.low=S.last.events
   dlg.close();enter6(2017,null,'normal')
   await skip6('event');result.release=S.last.events
   dlg.close();return result
  })
  console.log('快进',compare)
  assert.ok(compare.n>1&&compare.same&&compare.paid===2&&compare.events.some(s=>s.includes('通车')))
  assert.ok(compare.warning.some(s=>s.includes('3 个月'))&&compare.low.some(s=>s.includes('资金'))&&compare.release.some(s=>s.includes('新项目')))
  await ev(()=>{enter6(2017,null,'normal');station(S.lines[0].stops[7])})
  await tap('property6');await tap('tier-1');await tap('invest6')
  assert.ok(await ev(()=>S.era.spent>0&&S.money<FIN.cash))
  await ev(()=>list());await tap('event6');await p.waitForSelector('#monthSummary')
  assert.ok(await ev(()=>S.last.property===0&&S.last.events.some(s=>s.includes('物业'))))
  await tap('exit');await tap('month6');await p.waitForSelector('#monthSummary')
  const property=await ev(()=>{
   const l=S.lines[0],center=propertyQuote(l.stops[7],1),outer=propertyQuote(l.stops[1],1)
   const paid=S.last.property
   const rate=share6();S.era.property=0;const before=share6();S.era.property=paid
   return {center,outer,paid,rate,before,cover:S.last.cover,total:S.last.total,money:S.money,month:S.era.month}
  })
  console.log('站区投资',property)
  assert.ok(property.total>property.cover&&property.paid===property.center.income&&property.rate<property.before)
  assert.ok(property.center.income>property.outer.income*1.2)
  for(const q of [property.center,property.outer])assert.ok(q.payback>=60&&q.payback<=120)
  await p.reload();await tap('era');await tap('resume2017')
  assert.deepEqual(await ev(()=>[S.money,S.era.month,S.last.property]),[property.money,property.month,property.paid])
  const gap=await ev(()=>{
   // 同一月、同一客流，两份测试档只改变租金，验证现金入账并扣除补差变化。
   const p=offers6.find(p=>p.id==='west');sign6(p)
   const start=storageGet(SAVEKEY)
   const test=rent=>{
    loadState(structuredClone(start))
    Object.values(S.era.properties)[0].income=rent
    advanceMonth();place6(p,p.split,false)
    const q=workQuote(editing),result={cash:S.money,need:q.cost-q.usable,sub:S.last.sub}
    list();return result
   }
   const rent=S.last.property,withRent=test(rent),without=test(0)
   const net=withRent.cash-without.cash
   if(Math.abs(net*FIN.yuan-(rent+withRent.sub-without.sub))>.01)throw Error('物业对账失败')
   start.money+=withRent.need-(withRent.cash+without.cash)/2
   const gaps=[]
   for(const income of [0,rent]){
    loadState(structuredClone(start));Object.values(S.era.properties)[0].income=income
    advanceMonth();place6(p,p.split,false)
    gaps.push(workQuote(editing).gap)
    if(income&&!startWork(editing))throw Error('补足缺口后无法开工')
    list()
   }
   return gaps
  })
  assert.ok(gap[0]>0&&gap[1]===0)
  assert.deepEqual(errors,[])
  console.log('PASS V6.0 migration, 24 months, event parity, investment, cash')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
