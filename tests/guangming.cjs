const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[],ev=f=>p.evaluate(f),tap=id=>p.tap('#'+id)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await tap('era');await tap('start2017');await tap('skipIntro');await tap('exit')
  const hidden=await ev(()=>{
   S.era.story.left=1000
   while(S.era.month<stamp(2021))advanceMonth()
   const m=S.era.month;S.era.month=stamp(2026)
   const before=rail6().length;S.era.month=m
   list();return [before,S.lines.length,live6().some(q=>q.id==='gm')]
  })
  assert.deepEqual(hidden,[1,1,true])
  await tap('projects6');assert.match(await p.innerText('#dialog'),/预计自垫/);await tap('sign-gm')
  for(let i=0;i<2;i++){
   await tap('plan-gm');await tap('open')
   for(let j=0;j<20&&await p.isDisabled('#startWork');j++){await tap('borrow6');if(await p.isVisible('#confirmDebt'))await tap('confirmDebt')}
   await tap('startWork');await tap('finish6');await p.waitForSelector('#monthSummary')
   if(!i)assert.ok(await ev(()=>{
    const c=agreement(gmProject),locked=locked6(c)
    if(!c.nodes||c.paid.length!==2||locked<=0)return false
    const before=S.money
    bank6(-(cash6()+.01))
    return S.money===before
   }))
   await tap('exit');await tap('projects6')
  }
  await tap('claim-gm');await tap('exit')
  const results=await ev(()=>{
   const c=S.era.contracts.gm,l=S.lines.find(l=>l.gm)
   advanceMonth()
   const first=[S.last.crossTrips,S.last.crossRev,S.last.branch]
   while(S.era.month<stamp(2025,8))advanceMonth()
   advanceMonth()
   const before=[S.last.branch,rail6().at(-1).points.at(-1).name]
   advanceMonth()
   const h=S.last
   return {first,before,after:[h.crossTrips,h.crossRev,h.branch,h.rev],stations:l.stops.map(id=>S.stops[id].name),grants:c.paid,cap:c.cap,eligible:eligible6(c),month:S.era.month,cash:S.money}
  })
  console.log(results)
  assert.ok(results.first[0]>0&&results.first[1]>0&&!results.first[2])
  assert.deepEqual(results.before,[0,'光明城'])
  assert.ok(results.after[2]>0&&results.after[1]>0&&results.after[1]<results.after[3])
  assert.ok(results.grants.length===3&&Math.abs(results.grants.reduce((n,x)=>n+x.amount,0)-results.eligible)<.00001)
  await p.reload();await tap('era');await tap('resume2017')
  assert.deepEqual(await ev(()=>[S.era.month,S.money,S.era.contracts.gm.paid,S.lines.some(l=>l.gm)]),[results.month,results.cash,results.grants,true])
  await tap('refs6');await tap('focusGM')
  if(process.env.SCREENSHOTS)await p.screenshot({path:'gm-mobile.png'})
  const perf=await ev(async()=>{
   const pt=S.stops[S.lines.find(l=>l.gm).stops.at(-1)],y=Y(pt.y)+map.getBoundingClientRect().top
   const top=$('panel').getBoundingClientRect().top
   const samples=[],frames=[]
   let last=performance.now()
   const start=gmProject.route[0]
   z=.085;cx=start.x;cy=start.y;clampView()
   for(let i=0;i<124;i++){
    await new Promise(requestAnimationFrame)
    const t=performance.now()
    if(i>=4)frames.push(t-last)
    last=t;cx=start.x+(pt.x-start.x)*i/123;cy=start.y+(pt.y-start.y)*i/123
    clampView();draw();animate(S.minute*1000)
    if(i>=4)samples.push(performance.now()-t)
   }
   const stats=a=>[a.reduce((s,x)=>s+x,0)/a.length,a.sort((a,b)=>a-b)[Math.ceil(.95*a.length)-1]]
   return {y,top,draw:stats(samples),frame:stats(frames)}
  })
  console.log('390px pan',perf)
  assert.ok(perf.y<perf.top-18&&perf.y>60)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
