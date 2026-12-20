const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.goto(process.argv[2]||require('url').pathToFileURL(path.resolve('DongguanMetro_v6.html')).href)
 p.setDefaultTimeout(7500)
 const ev=f=>p.evaluate(f)
 const tap=async id=>{
  await p.tap('#'+id)
  const overflow=await ev(()=>[document.documentElement,...document.querySelectorAll('dialog[open],#content .body,.card6,.dash6')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.className,n.scrollWidth,n.clientWidth]))
  assert.deepEqual(overflow,[],id+' '+JSON.stringify(overflow))
 }
 await tap('career');await tap('pause');await ev(()=>{save();menu()})
 await tap('sandbox');await tap('skipIntro');await tap('exit');await tap('pause')
 const saves=await ev(()=>{save();menu();return [localStorage.getItem(slot(true)),localStorage.getItem(slot(false))]})
 await tap('era');await tap('start2015');await tap('skipIntro');await tap('exit');await tap('projects6');await tap('sign-north');await tap('plan-north')
 await tap('open');await tap('startWork');await tap('finish6');await p.waitForSelector('#monthSummary')
 await tap('exit');await tap('rep');await tap('fare6-2');await tap('exit')
 await tap('settings');await tap('mainMenu');await tap('era');await tap('start2017');await tap('skipIntro');await tap('exit')
 await tap('month6');await p.waitForSelector('#monthSummary');await tap('exit')
 assert.deepEqual(await ev(()=>[localStorage.getItem(slot(true)),localStorage.getItem(slot(false))]),saves)
 await p.reload();await tap('resume');assert.ok(await ev(()=>S.v===5&&S.career&&!S.era))
 await ev(()=>menu());await tap('sandbox');assert.ok(await ev(()=>S.v===5&&S.lines.length===2&&!S.era))
 assert.deepEqual(errors,[])
 console.log('PASS 390px, touch, V5 and era isolation')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
