const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:1366,height:850}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.click('#era');await p.click('#start2017');await p.click('#skipIntro');await p.click('#exit')
  const ev=f=>p.evaluate(f)
  assert.deepEqual(await ev(()=>[lighting,night,localStorage.getItem(LIGHT.key)]),[2,true,null])
  assert.deepEqual(await ev(()=>[359,360,1139,1140].map(m=>{S.minute=m;update();return night})),[true,false,false,true])
  await p.click('#lighting')
  assert.deepEqual(await ev(()=>[lighting,night]),[0,false])
  await p.reload();await p.click('#era');await p.click('#resume2017')
  assert.deepEqual(await ev(()=>[lighting,night]),[0,false])
  await ev(()=>{advanceMonth();list();home();update();draw()})
  const state=()=>ev(()=>[localStorage.getItem(SAVEKEY),getComputedStyle($('panel')).backgroundColor])
  const before=await state()
  for(const mode of ['day','night']){
   if(mode==='night')await p.click('#lighting')
   await ev(()=>draw())
   if(process.env.CAPTURE)await p.screenshot({path:'publish/docs/'+mode+'.png',animations:'disabled'})
  }
  assert.notEqual((await state())[1],before[1])
  await p.click('#lighting')
  assert.deepEqual(await ev(()=>[359,360,1139,1140].map(m=>{syncLight(m);return night})),[true,false,false,true])
  await p.click('#lighting');await ev(()=>draw())
  assert.deepEqual(await state(),before)
  await p.setViewportSize({width:390,height:844})
  const perf=await ev(async()=>{
   home()
   const first=S.stops[S.lines[0].stops[0]],last=S.stops[S.lines[0].stops.at(-1)]
   const rows=[]
   for(const mode of [0,1]){
    lighting=mode;syncLight(0)
    const samples=[],frames=[]
    let prev=performance.now()
    for(let i=0;i<124;i++){
     await new Promise(requestAnimationFrame)
     const t=performance.now()
     if(i>=4)frames.push(t-prev)
     prev=t
     z=[.056,.064,.073,.085][Math.floor(i/31)]
     cx=first.x+(last.x-first.x)*i/123;cy=first.y+(last.y-first.y)*i/123
     clampView();draw();animate(S.minute*1000)
     if(i>=4)samples.push(performance.now()-t)
    }
    const stats=a=>[a.reduce((n,v)=>n+v,0)/a.length,a.sort((a,b)=>a-b)[113]]
    rows.push({night,draw:stats(samples),frame:stats(frames)})
   }
   list();projects6()
   const overflow=dlg.scrollWidth>dlg.clientWidth||$('tools').getBoundingClientRect().left<0||$('panel').scrollWidth>$('panel').clientWidth
   return {overflow,rows}
  })
  console.log(JSON.stringify(perf))
  assert.ok(!perf.overflow&&perf.rows[1].frame[0]<perf.rows[0].frame[0]*2)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
