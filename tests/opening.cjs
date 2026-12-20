const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const file=v=>require('url').pathToFileURL(require('path').resolve('DongguanMetro_v'+v+'.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:1366,height:850}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const ev=f=>p.evaluate(f),click=id=>p.click('#'+id)
 const shot=async name=>{if(process.env.CAPTURE)await p.screenshot({path:'publish/docs/'+name+'.png',animations:'disabled'})}
 await p.goto(file('630'));await p.waitForSelector('#era')
 const prior=await ev(()=>{enter6(2017,null,'normal');investProperty(S.lines[0].stops[3],1);advanceMonth();return localStorage.getItem(SAVEKEY)})
 await p.goto(file('6'));await p.waitForSelector('#era')
 const migrated=await p.evaluate(raw=>{
  const old=JSON.parse(raw)
  enter6(2017,old)
  const valid=!S.mall&&old.money===S.money&&Object.keys(S.era.properties).length===1
  advanceMonth();return valid&&!S.last.mall
 },prior)
 assert.ok(migrated)
 const rows=await ev(()=>{
  const result=[]
  for(const y of [2000,2015,2017]){
   enter6(y,null,'normal')
   const pr=liveStarter(),before=S.money,base=rent7()
   if(pr){
    advanceMonth()
    if(Math.abs(S.money-before-base/FIN.yuan)>1e-6)throw Error('租金入账')
    sign6(pr);place6(pr,pr.split,false)
    if(!startWork(editing))throw Error('首段开工')
    list();while(S.era.jobs.length)advanceMonth()
    if(!S.last.news.some(n=>n.includes('商场月租增加')))throw Error('首段未涨租')
   }
   advanceMonth()
   const ratio=S.last.mall/S.last.opCost,amount=rent7(),cash=S.money,cost=mallCost()
   if(!expandMall()||Math.abs(S.money-cash+cost)>1e-7)throw Error('地块扩建')
   result.push([y,ratio,base,amount,rent7()/amount])
   const first=rent7()
   if(!expandMall()||!expandMall()||expandMall()||Math.abs(rent7()/first-1.96)>.001)throw Error('扩建上限或租金错误')
  }
  enter(true);if(S.mall)throw Error('挑战发放资产')
  enter(false);if(!S.mall)throw Error('沙盒缺少资产')
  menu();return result
 })
 console.log(rows)
 assert.ok(rows.every(r=>r[1]>=.6&&r[1]<=.8&&Math.abs(r[4]-1.4)<.001))
 await click('era');await click('start2015');await click('replace6')
 await click('skipIntro');await shot('start7');await click('visit7');await shot('mall7')
 await click('tenant1');await click('next7');await click('sign-north');await click('plan-north')
 await click('open');await click('startWork');await click('finish6');await p.waitForSelector('#continue6')
 assert.match(await p.innerText('#monthSummary'),/月租增加/)
 await shot('opening7')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
