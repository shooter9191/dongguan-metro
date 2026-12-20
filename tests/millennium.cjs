const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const tap=id=>p.tap('#'+id),ev=f=>p.evaluate(f)
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  for(const id of ['career','pause'])await tap(id)
  await ev(()=>{save();menu()});await tap('sandbox');await tap('skipIntro');await tap('exit');await tap('pause');await ev(()=>{save();menu()})
  for(const y of [2015,2017]){await tap('era');await tap('start'+y);await ev(()=>{advanceMonth();menu()})}
  const before=await ev(()=>[slot(true),slot(false),eraKey(2015),eraKey(2017)].map(k=>localStorage.getItem(k)))
  await tap('era');await tap('start2000');await tap('skipIntro');await tap('exit')
  const initial=await ev(()=>[S.lines.length,rail6().length,densityFactor(),buildCost(1,0),S.money])
  assert.ok(initial[0]===0&&initial[1]===0&&Math.abs(initial[2]-.615)<.002&&initial[3]>=2.5&&initial[3]<=3)
  for(const id of ['projects6','sign-center00','plan-center00','open','startWork','finish6'])await tap(id)
  await p.waitForSelector('#monthSummary');await tap('exit')
  const first=await ev(()=>{while(S.day<=12)advanceMonth();return [S.hist.length,S.lines.length,S.last.rev,S.era.debt,S.money]})
  assert.ok(first[0]===12&&first[1]===1&&first[2]>0&&first[3]===0)
  const history=await ev(()=>{
   const ids=S.lines[0].stops.join(',')
   const advanceTo=(y,m=1)=>{while(S.era.month<stamp(y,m))advanceMonth()}
   advanceTo(2015)
   const projects=live6().map(p=>p.id)
   advanceTo(2016,2);const a=rail6().length
   advanceTo(2016,3);const c=rail6()[0].points.length
   advanceTo(2017,12);const d=rail6()[0].points.length
   return {projects,a,c,d,retained:S.lines.length===1&&S.lines[0].stops.join(',')===ids,density:densityFactor(),money:S.money}
  })
  console.log({initial,first,history})
  assert.ok(history.retained&&history.a===0&&history.c===3&&history.d===10&&history.density>initial[2])
  assert.deepEqual(history.projects,['north'])
  assert.deepEqual(await ev(()=>[slot(true),slot(false),eraKey(2015),eraKey(2017)].map(k=>localStorage.getItem(k))),before)
  await p.reload()
  for(const y of [2000,2015,2017]){
   await tap('era');await tap('resume'+y);assert.equal(await ev(()=>S.era.start),y)
   if(y===2000)assert.equal(await ev(()=>S.money),history.money)
   await ev(()=>menu())
  }
  console.log('PASS five slots and 2000–2017')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
