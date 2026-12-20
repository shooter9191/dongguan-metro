// 同时最多一个站，首月与季度按实际进站量分别验收。金额为亿，周期为月。
const ACCESS={cost:.08,trial:.10,final:.36,first:.05,target:.10,gain:.32,months:3}
function accessOptions(){
 return SID.filter(id=>S.stops[id].lastIn>0&&!S.stops[id].shuttle)
  .sort((a,b)=>S.stops[b].lastIn-S.stops[a].lastIn)
}
function startAccess(id){
 const e=S.era
 if(e.access||cash6()<ACCESS.cost||!accessOptions().includes(id))return false
 S.money-=ACCESS.cost;e.spent+=ACCESS.cost
 e.access={id,base:S.stops[id].lastIn,total:0,count:0}
 S.stops[id].shuttle=true
 for(const l of S.lines)if(l.stops.includes(id))demandCache.delete(l)
 save();update();return true
}
function settleAccess(news){
 for(const id of SID)S.stops[id].lastIn=S.stops[id].din||0
 const e=S.era,a=e.access,k=ACCESS
 if(!a)return 0
 const p=S.stops[a.id]
 a.count++;a.total+=p.lastIn
 const end=a.count===k.months
 if(!end&&a.count!==1)return 0
 const avg=a.total/a.count
 const reward=avg>=a.base*(1+(end?k.target:k.first))?(end?k.final:k.trial):0
 news.push(p.name+'接驳'+(end?'季度验收':'首月试跑')+' · 日均 '+nf(a.base)+' → '+nf(Math.round(avg))+' 人次，'+(reward?'奖励 '+money6(reward):'未达奖励线'))
 S.money+=reward
 if(end)e.access=null
 return reward
}
function accessPanel(){
 const a=S.era.access,k=ACCESS,ids=accessOptions()
 modal('社区接驳 · 季度项目','<p>出资 '+money6(k.cost)+' 开行社区巴士，本站需求增加 '+ratio6(k.gain)+'。每站一次，同时试跑一站。避开活动高峰后再立项，客流更稳。</p>'+
  row6('首月进站增长 '+ratio6(k.first),money6(k.trial))+
  row6('三个月平均增长 '+ratio6(k.target),money6(k.final))+
  (a?'<section class="dash6"><b>'+esc(S.stops[a.id].name)+' · '+a.count+' / '+k.months+' 个月</b>'+row6('改造前日均',nf(a.base))+
   row6('试跑日均',a.count?nf(Math.round(a.total/a.count)):'等待首月结算')+'</section>':
   !ids.length?'<p>需有上月进站记录且尚未开通社区巴士的车站。</p>':
   '<label>接驳站 · 上月日均进站<select id="accessStop">'+ids.map((id,i)=>'<option value="'+i+'">'+esc(S.stops[id].name)+' · '+nf(S.stops[id].lastIn)+' 人</option>').join('')+'</select></label>'+
   row6('可用资金',money6(cash6()))+btn6('startAccess',cash6()<k.cost?'资金不足':'开行社区巴士',true)))
 if($('startAccess')){
  $('startAccess').disabled=cash6()<k.cost
  $('startAccess').onclick=()=>{if(startAccess(ids[+$('accessStop').value])){dlg.close();list();toast('社区巴士已开行，月底核对进站量')}}
 }
}
