const http=require('http'),fs=require('fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const name=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^[\w-]+\.(html|js|css|gz|ico)$/.test(name)||!fs.existsSync('publish/'+name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({js:'text/javascript',ico:'image/x-icon',css:'text/css',html:'text/html',gz:'application/octet-stream'})[name.split('.').at(-1)])
 res.end(fs.readFileSync('publish/'+name))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'msedge'})
 try{
  const url='http://127.0.0.1:'+server.address().port+'/'
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true})
  const ev=f=>p.evaluate(f)
  p.setDefaultTimeout(8000)
  await p.route('**/geo.gz',r=>r.abort(),{times:1})
  await p.goto(url);await p.click('#retryLoad')
  await p.click('#era');await p.click('#start2017');await p.click('#skipIntro');await p.click('#exit')
  await p.waitForTimeout(400)
  const geo=await ev(()=>{
   const l=S.lines[0],bottom=$('panel').getBoundingClientRect().top
   const point=()=>map.toDataURL()
   draw()
   const before=point()
   S.era.showPlan=false;draw()
   const changed=before!==point()
   S.era.showPlan=true;draw()
   const y=Y(S.stops[l.stops.at(-1)].y)+map.getBoundingClientRect().top
   return {bottom,y,changed}
  })
  console.log(geo);assert.ok(geo.changed&&geo.bottom>geo.y)
  await p.click('#month6');await p.waitForSelector('#monthSummary')
  await p.reload();await p.click('#era');await p.click('#resume2017')
  assert.ok(await ev(()=>S.last.board>0))
  const q=await b.newPage()
  await q.addInitScript(()=>{window.DecompressionStream=undefined})
  await q.goto(url);await q.waitForSelector('#retryLoad')
  assert.ok((await q.innerText('#dialog')).includes('不支持地图解压'))
  console.log('PASS HTTP gzip, retry, reload, planning, unsupported browser')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
