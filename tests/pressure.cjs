const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
 await p.waitForSelector('#era')
 const result=await p.evaluate(()=>{
  enter6(2015,null,'normal');S.era.auto='cover';S.era.story.left=1000
  const rows=[]
  for(const pr of offers6.slice(0,2)){
   while(S.era.month<pr.date)advanceMonth()
   sign6(pr)
   for(let i=0;i<2;i++){
    const span=nextSpan6(pr)
    place6(pr,span.end,false)
    const q=workQuote(editing),need=fundingAmount(q)
    const {interest,operating}=loanPreview(need)
    rows.push({month:date6(),funds:cash6(),rate:q.c.rate,cost:q.cost,gap:q.gap,need,interest:interest/1e4,operating:operating/1e4})
    if(need)bank6(need)
    if(!startWork(editing))throw Error('开工失败')
    list();while(S.era.jobs.length)advanceMonth()
    if(!i&&pr.id==='north')investProperty(S.lines[0].stops[1],1)
   }
   if(!claim6(pr))throw Error(pr.name+'未达标')
  }
  const id=S.lines[0].stops[1],rent=S.era.properties[id].income
  station(id);const label=$('property6').innerText;propertyPanel(id)
  return {rows,consistent:label.includes(fmtCash(rent))&&dlg.innerText.includes(fmtCash(rent))&&S.last.property===rent}
 })
 console.table(result.rows)
 assert.ok(result.consistent&&result.rows.slice(2).every(r=>r.interest<=Math.max(0,3*r.operating)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
