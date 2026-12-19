const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 const url=process.argv[2]||require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href
 await p.goto(url)
 const ev=f=>p.evaluate(f),click=s=>p.locator(s).first().click(),shot=async n=>{await p.waitForTimeout(250);if(process.env.SCREENSHOTS)await p.screenshot({path:n+'.png'})}
 await p.waitForSelector('#build',{timeout:20000});p.setDefaultTimeout(4000)
 assert.ok(await p.isVisible('#career'),'应可开始城市挑战')
 await shot('menu5');await click('#career');await click('#pause')
 await ev(()=>$('notice').hidden=true)
 await shot('chapter5');await click('#build')
 await ev(()=>addPoint({x:38000,y:25000}))
 assert.equal(await ev(()=>editing.ids.length),0)
 for(let i=0;i<8;i++){
  assert.equal(await ev(()=>S.stage),i)
  if(i)await click('#build')
  const spots=await ev(()=>chapter().points.map(q=>({x:X(q.x),y:Y(q.y)+map.getBoundingClientRect().top})))
  for(const a of spots)await p.mouse.click(a.x,a.y)
  if(!i)await shot('plan5')
  assert.ok(await p.isEnabled('#open'),'chapter '+i+' '+await ev(()=>JSON.stringify({ids:editing.ids,cost:editing.cost,money:S.money})))
  await click('#open')
  if(i>0&&i<7){
   assert.equal(await ev(()=>progress().extra),false,'应有独立通勤要求')
   await click('#requirement')
   if([1,2,3].includes(i)){
    await click('[data-project="'+['','gates','feeder','transfer'][i]+'"]');await click('#confirmProject')
   }
   if(i===4)await p.selectOption('#hw','180')
   if(i===5){
    await click('#addexit')
    await ev(()=>{const p=S.stops[pick];previewExit({x:p.x+145,y:p.y})})
    await click('#acceptExit')
   }
   if(i===6){await p.selectOption('#cars','8');await p.selectOption('#hw','240')}
   await click('#back')
  }
  await ev(()=>{for(let j=0;j<120&&!progress().done;j++)tick()})
  console.log(i,await ev(()=>[progress(),S.money,S.served]))
  assert.ok(await ev(()=>progress().done))
  if(!i)await shot('complete5')
  await click('#claim')
  await click('#nextChapter')
  if(i===1){
   await p.reload();await p.waitForSelector('#resume');await click('#resume');await click('#pause')
   await click('#settings');await click('#retry');await click('#confirmRetry');await click('#pause')
  }
 }
 assert.equal(await ev(()=>S.stage),8)
 await shot('victory5')
 await ev(()=>{S.minute=1439;tick()})
 assert.ok(await ev(()=>S.day>1&&S.last&&Number.isFinite(S.money)))
 assert.deepEqual(errors,[])
 console.log('PASS: eight missions, locked territory, budget, rewards, reload, daily settlement')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
