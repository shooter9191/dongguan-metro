const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:1320,height:900}})
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.waitForSelector('#era')
  for(const [name,gap,profit] of [['cash',-12,800],['credit',7,800],['risk',23,90]]){
   const r=await p.evaluate(({gap,profit})=>{
    enter6(2015,null,'normal')
    const pr=offers6[0];sign6(pr);place6(pr,3,false)
    const q=workQuote(editing)
    S.money=q.cost-q.usable-gap;S.last={profit:profit*1e4,interest:0}
    preview6(editing)
    return $('fundingVerdict').innerText
   },{gap,profit})
   console.log(name,r)
   assert.ok(gap<0?r.includes('12.00 亿'):r.includes(Math.ceil(gap/10)*10+'.00 亿')&&r.includes(Math.ceil(gap/10)*400+'.00 万'))
   assert.equal(r.includes('高于'),name==='risk')
   if(process.env.CAPTURE)await p.screenshot({path:'publish/docs/'+name+'.png'})
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
