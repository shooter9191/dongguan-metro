const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=name=>require('url').pathToFileURL(require('path').resolve('DongguanMetro_v'+name+'.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844}})
  await p.goto(url('620'));await p.waitForSelector('#era')
  const old=await p.evaluate(()=>{enter6(2017,null,'normal');advanceMonth();return localStorage.getItem(SAVEKEY)})
  await p.goto(url('6'));await p.waitForSelector('#era')
  const out=await p.evaluate(old=>{
   const prior=JSON.parse(old)
   enter6(2017,prior)
   const migrated=S.money===prior.money&&S.era.schema===70&&!S.mall&&!S.era.story.queue.length
   const run=enabled=>{
    enter6(2017,JSON.parse(old))
    S.era.auto='cover';S.era.story=storyState(42)
    if(!enabled)S.era.story.left=1000
    let rev=0,cost=0,rows=[]
    for(let i=0;i<60;i++){
     advanceMonth();const h=S.last
     rev+=h.rev;cost+=h.opCost
     if(h.story)rows.push([date6(h.period),i,h.story.title,h.story.cash,h.story.offer])
    }
    return {rows,cover:rev/cost,rating:S.city.rating,cash:S.money}
   }
   const base=run(false),actual=run(true)
   save();return {migrated,base,actual}
  },old)
  console.log(JSON.stringify(out))
  const {migrated,base,actual}=out
  assert.ok(migrated&&actual.cash>base.cash+5&&Math.abs(actual.cover-base.cover)<.1)
  assert.ok(actual.rows.every((r,i,a)=>!i||r[1]-a[i-1][1]>=3&&r[1]-a[i-1][1]<=6))
  const resume=async()=>{await p.reload();await p.click('#era');await p.click('#resume2017')}
  await resume()
  assert.equal(await p.evaluate(()=>S.money),actual.cash)
  const titles=await p.evaluate(()=>{
   const titles=[]
   while($('readStory')){
    titles.push($('dialog').querySelector('.dash6 h2').textContent)
    const button=$('declineStory')||$('readStory');button.click()
   }
   return titles
  })
  assert.deepEqual(titles,actual.rows.map(r=>r[2]))
  await resume()
  assert.deepEqual(await p.evaluate(()=>[S.money,S.era.story.queue.length]),[actual.cash,0])
  const accepted=await p.evaluate(()=>{
   const s=S.era.story
   for(let i=0;i<100&&!s.queue.at(-1)?.offer;i++){s.left=1;advanceMonth()}
   showSettlement()
   while(!$('declineStory'))$('readStory').click()
   const before=S.money,rating=S.city.rating,offer=s.queue[0].offer,button=$('readStory')
   button.click();button.click()
   const ok=Math.abs(S.money-before-offer)<1e-7&&S.city.rating===rating-CITY_NEWS.rating
   advanceMonth();return ok&&S.last.investment===offer
  })
  assert.ok(accepted)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
