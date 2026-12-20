const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.waitForSelector('#era')
  await p.evaluate(()=>enter6(2017,null,'normal'))
  await p.waitForFunction(()=>S.minute>329)
  await p.tap('#pause')
  for(const id of ['mall7','projects6','auto6']){
   await p.tap('#'+id)
   await p.evaluate(()=>dlg.scrollTop=dlg.scrollHeight)
   assert.ok(await p.evaluate(()=>$('exit').getBoundingClientRect().top>=0))
   await p.touchscreen.tap(3,5)
   assert.equal(await p.isVisible('#dialog'),false)
  }
  const plan=await p.evaluate(()=>{
   S.era.story=storyState(42);S.era.auto='cover';save()
   const snapshot=localStorage.getItem(SAVEKEY)
   for(let i=0;i<12;i++)advanceMonth()
   const monthly=S.hist.map(h=>[h.period,h.rev,h.profit,h.story?.title||''])
   loadState(JSON.parse(snapshot));list()
   return monthly
  })
  await p.selectOption('#fast7','120')
  const letters=[]
  for(;;){
   await p.waitForFunction(()=>!!$('readStory')||S.hist.length>=12,null,{timeout:150000})
   if(await p.isVisible('#readStory')){
    letters.push(await p.innerText('#dialog .dash6 h2'))
    await p.tap(await p.isVisible('#declineStory')?'#declineStory':'#readStory')
    if(await p.isVisible('#exit'))await p.tap('#exit')
   }
   if(await p.evaluate(()=>S.hist.length>=12))break
  }
  const actual=await p.evaluate(()=>S.hist.map(h=>[h.period,h.rev,h.profit,h.story?.title||'']))
  assert.deepEqual(actual,plan)
  assert.deepEqual(letters,plan.map(h=>h[3]).filter(Boolean))
  assert.deepEqual(errors,[])
  console.log('120x PASS',actual.length,letters)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
