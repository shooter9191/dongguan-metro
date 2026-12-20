const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.goto(process.argv[2]||require('url').pathToFileURL(path.resolve('DongguanMetro_v6.html')).href)
 await p.waitForSelector('#era')
 const out=await p.evaluate(()=>{
  const result={}
  const work=pr=>{
   const span=nextSpan6(pr)
   place6(pr,span.end,false)
   if(workQuote(editing).gap)bank6(Math.ceil(workQuote(editing).gap/FIN.loanStep)*FIN.loanStep)
   if(!startWork(editing))throw Error('无法开工 '+pr.name)
   list()
  }
  const finish=()=>{while(S.era.jobs.length)advanceMonth()}
  const [north,south,east,major,west]=offers6
  enter6(2015,null,'hard')
  sign6(north)
  const short=agreement(north)
  short.deadline=S.era.month
  place6(north,1,false)
  startWork(editing);list()
  const reserve=locked6(short),cash=cash6()
  advanceMonth()
  result.returned=reserve>0&&short.paid.at(-1).amount===-reserve&&Math.abs(cash6()-cash-S.last.mall/FIN.yuan)<1e-6
  for(const level of ['easy','normal','hard','onTime']){
   enter6(2015,null,level==='onTime'?'hard':level)
   sign6(north)
   const c=agreement(north)
   work(north)
   if(level!=='onTime')c.deadline=S.era.month
   finish();work(north)
   if(level==='onTime')c.deadline=S.era.month+S.era.jobs[0].left-1
   finish()
   const a=assess6(north)
   if(!a.ok)throw Error(a.text)
   claim6(north)
   const after=S.money
   claim6(north);grant6(c,[])
   if(S.money!==after)throw Error('重复拨款')
   result[level]={late:!!c.late,done:c.done,tail:c.paid.at(-1).amount}
  }
  while(S.era.month<east.date)advanceMonth()
  sign6(east);work(east);finish()
  result.east=[assess6(east).text,claim6(east)]
  enter6(2017,null,'normal')
  sign6(west);work(west);finish()
  const before=JSON.stringify(agreement(west).paid)
  loadState(storageGet(SAVEKEY))
  if(before!==JSON.stringify(agreement(west).paid))throw Error('拨款记录变化')
  work(west);finish()
  result.west=[assess6(west).text,claim6(west)]
  return result
 })
 console.log(out)
 assert.ok(out.returned)
 assert.ok(out.onTime.done&&!out.onTime.late&&out.onTime.tail>0)
 assert.ok(out.normal.late&&out.hard.late&&out.easy.late)
 assert.equal(out.normal.tail,out.easy.tail/2)
 assert.equal(out.hard.tail,0)
 assert.ok(out.east[1]&&out.east[0].includes('城际')&&out.west[1])
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
