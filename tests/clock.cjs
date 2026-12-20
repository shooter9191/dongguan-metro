const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true})
 await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
 await p.waitForSelector('#era')
 const data=await p.evaluate(()=>{
  enter6(2017,null,'normal');advanceMonth();list()
  const midnight=document.querySelector('header').innerText,coverage=$('content').innerText
  for(let i=0;i<380;i++)tick()
  return {midnight,coverage,live:$('flow').innerText,overflow:document.querySelector('header').scrollWidth-innerWidth}
 })
 assert.match(data.midnight.replaceAll('\n',''),/本月尚未开始运营/)
 assert.match(data.coverage,/上月票款覆盖率/)
 assert.ok(data.live!=='0'&&data.overflow<=1)
 console.log('PASS 00:00 and 06:20')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
