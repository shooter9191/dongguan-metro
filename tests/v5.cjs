// 只使用全新、临时的浏览器上下文，让原 V5 页面自行生成两份旧档。
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const pageURL=name=>require('url').pathToFileURL(require('path').resolve(name)).href
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage()
 await p.goto(pageURL(process.argv[2]||'DongguanMetro_v5.html'))
 await p.click('#career');await p.click('#pause');await p.evaluate(()=>{save();menu()})
 await p.click('#sandbox');await p.click('#pause')
 const prior=await p.evaluate(()=>{
  save()
  return Object.fromEntries(['challenge','sandbox','check'].map(k=>['dgmetro5-'+k,localStorage.getItem('dgmetro5-'+k)]))
 })
 assert.ok(Object.values(prior).every(Boolean))
 await p.goto(pageURL(process.argv[3]||'DongguanMetro_v6.html'))
 await p.waitForSelector('#era')
 await p.evaluate(s=>{for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)},prior)
 await p.reload();await p.click('#resume');await p.click('#pause')
 assert.ok(await p.evaluate(()=>S.v===5&&S.career&&!S.era&&S.stage===0))
 await p.evaluate(()=>menu());await p.click('#sandbox');await p.click('#pause')
 assert.deepEqual(await p.evaluate(()=>S.lines.map(l=>l.stops)),JSON.parse(prior['dgmetro5-sandbox']).lines.map(l=>l.stops))
 assert.equal(await p.evaluate(()=>localStorage.getItem('dgmetro5-check')),prior['dgmetro5-check'])
 console.log('PASS V5 → V6 · challenge, sandbox, checkpoint')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
