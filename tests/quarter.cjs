const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844}})
  await p.goto(require('url').pathToFileURL(require('path').resolve('DongguanMetro_v6.html')).href)
  await p.waitForSelector('#era')
  const result=await p.evaluate(()=>{
   enter6(2017,null,'normal')
   S.era.story.left=1000;S.era.auto='cover'
   bank6(170);S.money=.2
   for(let i=0;i<3;i++)advanceMonth()
   if(!applyRelief())throw Error('重组失败')
   const snapshot=localStorage.getItem(SAVEKEY)
   const simulate=active=>{
    loadState(JSON.parse(snapshot))
    const rows=[]
    for(let i=0;i<8;i++){
     const id=accessOptions()[0]
     if(active){
      if(!startAccess(id)||startAccess(id))throw Error('重复签约')
      if(!i&&!investProperty(id,3))throw Error('铺位出租失败')
     }
     let reward=0
     for(let m=0;m<3;m++){advanceMonth();reward+=S.last.reward}
     rows.push([S.stops[id].name,reward,cash6()])
    }
    return rows
   }
   const base=simulate(false),active=simulate(true)
   ledger6();$('repay6').click()
   const input=$('amount6');input.value='0.35';input.oninput()
   const tip=$('savings6').textContent
   $('pay6').click()
   const debt=S.era.debt
   bank6(10);$('repay6').click()
   const saved=$('savings6').textContent
   return {base:base.at(-1)[2],active,tip,debt,saved,rent:S.last.property,overflow:dlg.scrollWidth>dlg.clientWidth}
  })
  console.log(JSON.stringify(result))
  assert.ok(result.active[7][2]>result.base+1&&result.rent>0&&!result.overflow)
  assert.equal(result.debt,169.65)
  assert.match(result.tip,/暂不降月息/);assert.match(result.saved,/40.00 万/)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
