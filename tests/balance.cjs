const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage()
  await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.waitForSelector('#era')
  const rows=await p.evaluate(()=>{
   const data=[]
   for(const [cars,seconds,fare] of [[6,300,1],[4,420,1.25],[3,600,1.25]]){
    enter6(2017,null,'normal');S.era.story.left=1000
    Object.assign(S.lines[0],{cars,headway:seconds})
    S.city.fare=fare
    for(let i=0;i<12;i++)advanceMonth()
    const sum=k=>S.hist.reduce((n,h)=>n+h[k],0)
    data.push({cars,seconds,rev:sum('rev'),cost:sum('opCost'),cover:sum('rev')/sum('opCost'),min:Math.min(...S.hist.map(h=>h.cover)),max:Math.max(...S.hist.map(h=>h.cover)),left:sum('left')/sum('board'),dailyLeft:sum('left')/12,rating:Math.min(...S.hist.map(h=>h.rating)),share:share6()})
   }
   return data
  })
  console.table(rows)
  const [normal,good,extreme]=rows
  assert.ok(normal.cover>=.65&&normal.cover<=.75&&normal.rating>=65)
  assert.ok(good.cover>=.85&&good.cover<=1)
  assert.ok(extreme.cover>1&&extreme.dailyLeft>good.dailyLeft+1000)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
