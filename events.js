// 只按已运营的月份抽取，存下下一次抽签状态。奖金用亿，客流变化为比例。
const CITY_NEWS={min:3,range:4,base:1,rangeCash:4,cap:10,scale:30,bonus:.08,months:6,
 shop:.12,show:.55,storm:-.18,repair:.08,rating:3}
function storyState(seed=Math.floor(Math.random()*4294967296)){
 return {seed,left:CITY_NEWS.min+seed%CITY_NEWS.range,queue:[],investment:0}
}
function settleStory(period){
 const e=S.era,s=e.story,k=CITY_NEWS
 s.traffic=0
 if(!S.stat.board||--s.left>0)return
 const random=()=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)
 s.left=k.min+Math.floor(random()*k.range)
 const id=SID[Math.floor(random()*SID.length)],name=S.stops[id].name
 const prize=Math.min(k.cap,Math.round((k.base+random()*k.rangeCash)*Math.max(1,SID.length/k.scale)*100)/100)
 const pool=[
  ['沿线产业基金','厂区愿意出资换取站厅冠名权，街坊担心老地名消失。',0,'choice'],
  ['市级表彰','末班车接住了晚班工人，调度组领到全市服务奖。',prize],
  ['建设追加款','新区提前交地，省里把节约的工期奖励拨给了地铁。',prize],
  ['土地收益分成',name+'附近的旧仓库成交，轨道建设分到一笔收益。',prize],
  ['客流奖励','沿线通勤客比保守预测更多，客流培育奖到账。',prize],
  ['文明出行补助','志愿者带队疏导换乘，市里补贴站务服务。',prize],
  ['新厂投产',name+'附近的电子厂开始轮班，本站需求永久增加 '+ratio6(k.shop)+'。',0,'shop'],
  ['草地音乐节','主办方包下散场接驳，下月全网需求增加 '+ratio6(k.show)+'。',prize,'show'],
  ['会展专场','采购商包车进馆，展会补贴到账，下月需求增加 '+ratio6(k.show)+'。',prize,'show'],
  ['信号检修','夜班发现一批继电器老化，已更换备件。',-k.repair],
  ['暴雨预警','沿线学校停课，下月全网需求减少 '+ratio6(-k.storm)+'。',0,'storm']
 ]
 if(period>=gmProject.date&&!agreement(gmProject)&&!(s.until>period))
  pool.push(['深莞共建窗口','未来 '+k.months+' 个月签光明城项目，深圳侧分担上调 '+k.bonus*100+' 个百分点。',0,'gm'])
 const options=pool.filter(x=>x[0]!==s.last)
 const [title,text,cash,kind]=options[Math.floor(random()*options.length)]
 const item={period,title,text,cash,offer:kind==='choice'?prize:0}
 if(kind==='shop')S.stops[id].factory=(S.stops[id].factory||0)+k.shop
 if(kind==='show'||kind==='storm')s.traffic=k[kind]
 if(kind==='gm')s.until=period+1+k.months
 if(cash>0)sound7('award')
 S.money+=cash;s.last=title;s.queue.push(item)
 return item
}
function storyPopup(done){
 const s=S.era.story,item=s.queue[0]
 if(!item)return done()
 const choice=item.offer>0
 modal('城市来信 · '+s.queue.length+' 件','<section class="dash6"><small>'+date6(item.period)+'</small><h2>'+esc(item.title)+'</h2><p>'+esc(item.text)+'</p>'+
  (choice?row6('接受后立即到账',money6(item.offer))+row6('冠名代价','口碑 −'+CITY_NEWS.rating):item.cash?row6('已结算',money6(item.cash)):'')+
  '</section><div class="row">'+(choice?btn6('declineStory','保留原名'):'')+btn6('readStory',choice?'接受投资':s.queue.length>1?'下一封':'查看结算',true)+'</div>')
 $('exit').onclick=done
 const read=accept=>{
  if(s.queue[0]!==item)return
  if(accept&&choice){
   sound7('award');S.money+=item.offer;s.investment+=item.offer
   S.city.rating=Math.max(FIN.minRating,S.city.rating-CITY_NEWS.rating)
   toast('已到账 '+money6(item.offer)+'，计入本月投资收入')
  }
  s.queue.shift();save();update()
  if($('event6'))$('event6').textContent=s.queue.length?'城市来信 · '+s.queue.length:'推进到下一事件'
  storyPopup(done)
 }
 $('readStory').onclick=()=>read(true)
 if(choice)$('declineStory').onclick=()=>read(false)
}
