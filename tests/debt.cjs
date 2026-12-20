const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844}})
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.waitForSelector('#era')
  const data=await p.evaluate(()=>{
   enter6(2015,null,'normal');S.money=0;S.era.debt=190
   const north=offers6[0],check=signing7(north,quote6(north))
   projects6()
   const blocked=!$('sign-north')&&dlg.innerText.includes('资金缺口 '+money6(check.gap))
   sign6(north)
   if(!blocked||agreement(north))throw Error('资金校验未生效')
   enter6(2017,null,'normal')
   S.era.story.left=1000;S.era.auto='cover';S.city.fare=1.25
   const l=S.lines[0];l.cars=3;l.headway=600
   bank6(190);S.money=.02
   for(let i=0;i<3;i++)advanceMonth()
   const grade=grade7(S.hist[0]),cover=S.hist[0].cover
   if(!applyRelief())throw Error('未触发救助')
   const start=storageGet(SAVEKEY)
   const run=()=>{
    let net=0,cap=0
    for(let i=0;i<12;i++){advanceMonth();net+=S.last.profit;cap=Math.max(cap,S.city.rating)}
    return {net,cap}
   }
   const rescue=run()
   loadState(start);S.era.debt=0;S.era.restructured=0;S.era.aidUntil=0
   const normal=run()
   return {gap:check.gap,grade,cover,rescue,normal}
  })
  console.log(data)
  assert.ok(data.cover>1&&data.grade==='高负债'&&data.rescue.cap<=60&&data.normal.net>data.rescue.net*2)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
