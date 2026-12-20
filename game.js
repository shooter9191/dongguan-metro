'use strict'
const icons={
train:'M5 16V6Q5 3 12 3T19 6V16Q19 18 17 18H7Q5 18 5 16ZM5 12H19M9 18L6 21M15 18L18 21M8 15H9M15 15H16M10 6H14',
wallet:'M20 9V6H5Q2 6 3 4L16 2V6M3 5V18Q3 20 5 20H20V15M21 10H16A2.5 2.5 0 1 0 16 15H21Z',
people:'M14 8A4 4 0 1 1 6 8A4 4 0 0 1 14 8M2 20Q2 14 10 14T18 20M17 5Q22 8 17 11M19 15Q22 16 22 20',
route:'M7 18A2.5 2.5 0 1 1 2 18A2.5 2.5 0 0 1 7 18H17A3 3 0 0 0 17 12H7A3 3 0 0 1 7 6H17M22 6A2.5 2.5 0 1 1 17 6A2.5 2.5 0 1 1 22 6',
gear:'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 0 1 16 12',
help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 6 12 6T15 9C15 12 12 11 12 14M12 17V17.3',
layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
heat:'M3 20V13H7V20ZM10 20V4H14V20ZM17 20V9H21V20Z',
center:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V5M12 19V23M1 12H5M19 12H23M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
plus:'M5 12H19M12 5V19',minus:'M5 12H19',close:'M6 6L18 18M18 6L6 18',next:'M9 6L15 12L9 18',back:'M15 6L9 12L15 18',pause:'M8 6V18M16 6V18',play:'M7 5L18 12L7 19Z',list:'M4 5H20M4 12H20M4 19H20',
cup:'M6 3H18V9Q18 15 12 15T6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',undo:'M9 5L3 11L9 17M4 11H15Q21 11 21 19',edit:'M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10'
}
const icon=k=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'" '+(k==='pause'?'style="stroke-width:4"':'')+'/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))

const $=s=>document.getElementById(s)
const map=$('map'),ctx=map.getContext('2d')
const front=$('moving'),fx=front.getContext('2d')
const dlg=$('dialog')
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const nf=x=>Math.floor(x).toLocaleString('en-US')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const pct=x=>Math.round(x*100)
const COLORS=['#1575da','#ee443c','#059875','#eb9021','#b74483','#2c4c94','#9b612f','#34a5c0']
const clamp=(v,a,b)=>v<a?a:v>b?b:v

/* ================= 世界常量 ================= */
const UNIT=.002199
const XEXT=53248,YEXT=36864
const CELL=40
const GW=Math.ceil(XEXT/CELL),GH=Math.ceil(YEXT/CELL)
const ZC=800
const ZW=Math.ceil(XEXT/ZC),ZH=Math.ceil(YEXT/ZC)
const AREA=(CELL*UNIT)*(CELL*UNIT)
const CELLM=CELL*UNIT*1000
const WALKSPD=75
const EXIT_M=700
const zx=k=>(k%ZW+.5)*ZC
const zy=k=>(Math.floor(k/ZW)+.5)*ZC

/* ================= 造价 / 运营参数 ================= */
const COST_KM=6,COST_ST=2,COST_EXIT=.8
const FARE_BASE=2,FARE_FREE=3,FARE_STEP=3,FARE_MAX=9
const COST_CARKM=16.5,COST_ST_DAY=2400,SUBSIDY=.8 // 挑战和沙盒继续用原日结费用
const GRANT=0
const RUN_SPEED=45,DWELL=.6,TRANSFER=3.5
const CARS_CAP=240
const OP_MIN=1080
const TRIP_UNIT=45
const START_MONEY=400

/* ================= 用地分类 ================= */
const RURAL=0,RES=1,COM=2,IND=3,EDU=4,GREEN=5,WATER=6
const CLS_NAME=['郊野','居住','商业办公','工业物流','教育科研','生态绿地','水域']
const CLS_TIP=['低密度村落与农田','居民住宅、城中村、小区','写字楼、商圈、政务、零售','厂房、仓库、物流园','学校、科研、医院园区','公园、山林、绿地','河流、水库、海岸']
const CLS_RGB=[[226,226,214],[246,198,106],[226,87,76],[111,127,168],[74,163,216],[111,174,106],[168,210,232]]
const DPOP=[420,11500,2800,900,600,0,0]
const DJOB=[80,1600,14000,9000,16000,0,0]

/* ================= 全局数据 ================= */
let TILES=[],PLACES=[],S=null
let cls=null,popC=null,jobC=null,blocked=null,wet=null,landCv=null
let ORG=[],DST=[],ACC=new Map(),covByCell=new Map()
let SID=[],SIDX=new Map(),STT=null,DSTART=null,DEND=null,FROMALL=[],NODES=[],NS=0
let WAITBY=[]
let TOWNS=[]

/* ================= 读取内联地理数据 ================= */
async function loadGeo(){
  const data=await mapData('geo')
  TILES=data.tiles
  for(const t of TILES){
    const p=t[2]
    for(const k in p) if(typeof p[k]==='string') p[k]=new Path2D(p[k])
  }
  const weight={city:1.5,town:1.3,suburb:1,subway:.78,station:.8,village:.22,hamlet:.16}
  PLACES=data.places.map(([name,x,y,type])=>({name,x,y,type,weight:weight[type]||0}))
}

/* ================= 栅格化 ================= */
function mask(layer,stroke){
  const cv=document.createElement('canvas');cv.width=GW;cv.height=GH
  const k=cv.getContext('2d')
  k.setTransform(1/CELL,0,0,1/CELL,0,0)
  k.fillStyle='#fff';k.strokeStyle='#fff'
  k.lineCap=k.lineJoin='round';k.lineWidth=CELL
  for(const t of TILES){
    const p=t[2][layer];if(!p)continue
    k.save();k.translate(t[0],t[1])
    try{stroke?k.stroke(p):k.fill(p)}catch(e){}
    k.restore()
  }
  const d=k.getImageData(0,0,GW,GH).data
  const m=new Uint8Array(GW*GH)
  for(let i=0,j=3;i<m.length;i++,j+=4) if(d[j]>36) m[i]=1
  return m
}
function dens(m){
  const o=new Float32Array(GW*GH)
  for(let y=0;y<GH;y++){
    const y0=y>0?y-1:0,y1=y<GH-1?y+1:GH-1
    for(let x=0;x<GW;x++){
      const x0=x>0?x-1:0,x1=x<GW-1?x+1:GW-1
      const s=m[y0*GW+x0]+m[y0*GW+x]+m[y0*GW+x1]+m[y*GW+x0]+m[y*GW+x]+m[y*GW+x1]+m[y1*GW+x0]+m[y1*GW+x]+m[y1*GW+x1]
      o[y*GW+x]=s/9
    }
  }
  return o
}

/* ================= 建立土地利用与人口/就业 ================= */
function buildLand(){
  const city=mask('city'),edu=mask('edu'),woods=mask('woods'),grass=mask('grass')
  const mapped=landMasks()
  const water=mask('water'),river=mask('river',true)
  const hw=mask('hw',true),main=mask('main',true),street=mask('street',true),road=mask('road',true)
  const green=new Uint8Array(GW*GH)
  for(let i=0;i<green.length;i++) green[i]=(woods[i]|grass[i])?1:0
  const n=GW*GH
  blocked=new Uint8Array(n)
  wet=new Uint8Array(n)
  for(let i=0;i<n;i++){
    const bar=(hw[i]|water[i]|river[i])===1
    const brid=(road[i]|main[i]|street[i])===1
    blocked[i]=bar&&!brid?1:0
    wet[i]=((water[i]|river[i])===1&&!brid)?1:0
  }
  const cityD=dens(city),streetD=dens(street),mainD=dens(main),hwD=dens(hw),eduD=dens(edu),greenD=dens(green)
  cls=new Uint8Array(n);popC=new Float32Array(n);jobC=new Float32Array(n)
  let tp=0,tj=0
  for(let i=0;i<n;i++){
    let c
    if((water[i]|river[i])===1) c=WATER
    else if(mapped.campus[i]||mapped.care[i])c=EDU
    else if(mapped.park[i])c=GREEN
    else if(mapped.factory[i])c=IND
    else if(mapped.biz[i])c=COM
    else if(mapped.blocks[i]&&cityD[i]<.1)c=RES
    else if(cityD[i]<.10) c=green[i]?GREEN:RURAL
    else if(eduD[i]>.22) c=EDU
    else if(greenD[i]>.5&&cityD[i]<.34) c=GREEN
    else if(hwD[i]>.22&&streetD[i]<.62) c=IND
    else if(streetD[i]>.55&&mainD[i]>.12) c=COM
    else if(cityD[i]>.82&&streetD[i]>.42&&mainD[i]>.08) c=COM
    else c=RES
    cls[i]=c
    const g=c>=RES&&c<=EDU?Math.max(.55,cityD[i]):0
    popC[i]=g*DPOP[c]*AREA
    jobC[i]=g*DJOB[c]*AREA
    tp+=popC[i];tj+=jobC[i]
  }
  const kp=1.04e7/Math.max(1,tp),kj=4.2e6/Math.max(1,tj)
  for(let i=0;i<n;i++){popC[i]*=kp;jobC[i]*=kj}

  landCv=document.createElement('canvas');landCv.width=GW;landCv.height=GH
  const lk=landCv.getContext('2d')
  const img=lk.createImageData(GW,GH)
  for(let i=0;i<n;i++){
    const c=CLS_RGB[cls[i]],o=i*4
    img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=cls[i]===WATER?0:255
  }
  lk.putImageData(img,0,0)
}

/* ================= 需求分区 + OD ================= */
function buildZones(){
  const zp=new Float32Array(ZW*ZH),zj=new Float32Array(ZW*ZH)
  for(let y=0;y<GH;y++){
    const zy=(y*CELL/ZC)|0
    for(let x=0;x<GW;x++){
      const zx=(x*CELL/ZC)|0
      const i=y*GW+x,k=zy*ZW+zx
      zp[k]+=popC[i];zj[k]+=jobC[i]
    }
  }
  ORG=[];DST=[]
  for(let k=0;k<zp.length;k++) if(zp[k]>120) ORG.push({x:zx(k),y:zy(k),pop:zp[k],k:k})
  for(let k=0;k<zj.length;k++) if(zj[k]>400) DST.push({x:zx(k),y:zy(k),job:zj[k],k:k})
  // 目的地按距离衰减取前 8
  const SIG=9000
  ORG.forEach((o,i)=>{
    const arr=[]
    for(let j=0;j<DST.length;j++){
      const d=dist(o,DST[j])*UNIT*1000
      if(d>42000) continue
      arr.push([j,DST[j].job*Math.exp(-(d*d)/(2*SIG*SIG))])
    }
    arr.sort((a,b)=>b[1]-a[1])
    const top=arr.slice(0,8)
    let s=0;const cw=[]
    for(const [j,w] of top){s+=w;cw.push(s)}
    o.cands=top.map(a=>a[0])
    o.cw=cw
    o.tw=s||1
    o.zi=i
  })
  // 出发地累计分布
  let s=0;ORG.forEach(o=>{s+=o.pop;o.cum=s});ORG.total=s
}

/* ================= 镇街画像（地图上"这里是干嘛的"） ================= */
function buildTowns(){
  TOWNS=[]
  const R=Math.round(2600/CELLM)
  for(const p of PLACES){
    if(p.type!=='town'&&p.type!=='suburb'&&p.type!=='city') continue
    const c0=Math.floor(p.x/CELL),r0=Math.floor(p.y/CELL)
    let pop=0,job=0
    const a=new Float64Array(7)
    for(let r=r0-R;r<=r0+R;r++){
      if(r<0||r>=GH)continue
      for(let c=c0-R;c<=c0+R;c++){
        if(c<0||c>=GW)continue
        if((c-c0)*(c-c0)+(r-r0)*(r-r0)>R*R)continue
        const i=r*GW+c
        pop+=popC[i];job+=jobC[i];a[cls[i]]+=popC[i]+jobC[i]*.6
      }
    }
    if(pop<18000) continue
    let mi=1
    for(let i=1;i<5;i++) if(a[i]>a[mi]) mi=i
    TOWNS.push({name:p.name,x:p.x,y:p.y,pop,job,cls:mi,type:p.type,ratio:a[mi]/Math.max(1,pop+job*.6)})
  }
  TOWNS.sort((x,y)=>y.pop-x.pop)
}

/* ================= 步行覆盖 ================= */
function buildCover(stations=S.stops){
  const coverage=new Map()
  const R=EXIT_M/CELLM
  const put=(cell,sid,m)=>{
    let a=coverage.get(cell)
    if(!a){a=new Map();coverage.set(cell,a)}
    const old=a.get(sid)
    if(old===undefined||old>m) a.set(sid,m)
  }
  for(const [sid,p] of Object.entries(stations)){
    for(const e of p.exits){
      const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL)
      if(cx<0||cy<0||cx>=GW||cy>=GH)continue
      const seen=new Map([[cy*GW+cx,0]])
      const q=[[cx,cy,0]]
      for(let h=0;h<q.length;h++){
        const [x,y,d]=q[h]
        const cell=y*GW+x
        if(d>0&&blocked[cell]) continue
        put(cell,sid,d*CELLM)
        if(d>=R) continue
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          const nx=x+dx,ny=y+dy
          if((!dx&&!dy)||nx<0||ny<0||nx>=GW||ny>=GH) continue
          const nk=ny*GW+nx
          const nd=d+(dx&&dy?Math.SQRT2:1)
          if(nd>R||(seen.get(nk)??Infinity)<=nd+1e-6) continue
          seen.set(nk,nd);q.push([nx,ny,nd])
        }
      }
    }
  }
  return coverage
}

/* 接驳时间（分钟）：步行 vs 公交/骑行，取小者 */
function accessMin(m){
  const walk=m*1.14/WALKSPD
  const bus=4.0+m*1.14/340
  return Math.min(walk,bus)
}
function waterCross(a,b){
  let c=0
  for(let t=.18;t<.95;t+=.22){
    const x=Math.floor((a.x+(b.x-a.x)*t)/CELL),y=Math.floor((a.y+(b.y-a.y)*t)/CELL)
    if(x<0||y<0||x>=GW||y>=GH)continue
    if(wet[y*GW+x])c++
  }
  return c
}
function buildAccess(){
  ACC=new Map()
  const keys=new Set()
  for(const o of ORG) keys.add(o.k)
  for(const d of DST) keys.add(d.k)
  const samples=[[0,0],[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]]
  const stArr=Object.entries(S.stops)
  for(const k of keys){
    const bx=zx(k),by=zy(k)
    const best=new Map()
    // ① 出入口步行吸引（精确：700 m BFS 覆盖 + 到出入口的距离）
    for(const [dx,dy] of samples){
      const px=bx+dx*ZC,py=by+dy*ZC
      const c0=Math.floor(px/CELL),r0=Math.floor(py/CELL)
      for(let r=r0-3;r<=r0+3;r++)for(let c=c0-3;c<=c0+3;c++){
        const e=covByCell.get(r*GW+c)
        if(!e) continue
        const off=Math.hypot(c*CELL+CELL/2-px,r*CELL+CELL/2-py)*UNIT*1000
        if(off>1900) continue
        for(const [sid,m] of e){
          const t=m+off
          if(t>1900) continue
          const v=accessMin(t)
          const old=best.get(sid)
          if(old===undefined||old>v) best.set(sid,v)
        }
      }
    }
    // ② 公交 / 骑行接驳：直达站点 5.2 km 内（跨江需有桥）
    const self={x:bx,y:by}
    for(const [sid,p] of stArr){
      const m=dist(p,self)*UNIT*1000
      if(m<1500||m>(p.feeder?6800:5200)) continue
      if(best.has(sid)) continue
      if(waterCross(self,p)>0) continue
      best.set(sid,accessMin(m)-(p.feeder?1.5:0))
    }
    ACC.set(k,[...best].map(([sid,t])=>({sid,walk:t+(S.stops[sid].gates?.35:1.25)})).sort((a,b)=>a.walk-b.walk).slice(0,3))
  }
}
/* ================= 线网 / 路径 ================= */
function lenOf(l){
  let s=0
  for(let i=0;i<l.stops.length-1;i++) s+=dist(S.stops[l.stops[i]],S.stops[l.stops[i+1]])*UNIT
  return s
}
function trainCap(li){return S.lines[li].cars*CARS_CAP*(boosted(li)?1.5:1)}

function buildNet(){
  const lines=S.lines
  NODES=[];const key=new Map()
  lines.forEach((l,li)=>l.stops.forEach((sid,i)=>{key.set(li+':'+i,NODES.length);NODES.push({li,i,sid})}))
  const N=NODES.length
  const adj=Array.from({length:N},()=>[])
  lines.forEach((l,li)=>{
    l.segKm=[]
    for(let i=0;i<l.stops.length-1;i++){
      const a=key.get(li+':'+i),b=key.get(li+':'+(i+1))
      const km=dist(S.stops[l.stops[i]],S.stops[l.stops[i+1]])*UNIT
      l.segKm[i]=km
      const t=km/RUN_SPEED*60+DWELL
      adj[a].push([b,t]);adj[b].push([a,t])
    }
  })
  const bySt=new Map()
  NODES.forEach((n,k)=>{const a=bySt.get(n.sid);if(a)a.push(k);else bySt.set(n.sid,[k])})
  for(const list of bySt.values()) if(list.length>1)
    for(const a of list)for(const b of list) if(a!==b) adj[a].push([b,transferTime(NODES[a].sid)])

  const D=[],F=[]
  for(let s=0;s<N;s++){
    const d=new Float32Array(N).fill(Infinity),fr=new Int16Array(N).fill(-1),done=new Uint8Array(N)
    d[s]=0
    for(let it=0;it<N;it++){
      let u=-1,best=Infinity
      for(let k=0;k<N;k++) if(!done[k]&&d[k]<best){best=d[k];u=k}
      if(u<0)break
      done[u]=1
      const au=adj[u]
      for(let e=0;e<au.length;e++){
        const v=au[e][0],w=au[e][1]
        if(d[v]>d[u]+w){d[v]=d[u]+w;fr[v]=u}
      }
    }
    D.push(d);F.push(fr)
  }
  FROMALL=F
  SID=Object.keys(S.stops)
  SIDX=new Map();SID.forEach((s,i)=>SIDX.set(s,i))
  NS=SID.length
  STT=new Float32Array(NS*NS).fill(Infinity)
  DSTART=new Int32Array(NS*NS).fill(-1)
  DEND=new Int32Array(NS*NS).fill(-1)
  const of=SID.map(()=>[])
  NODES.forEach((n,k)=>of[SIDX.get(n.sid)].push(k))
  for(let a=0;a<NS;a++)for(let b=0;b<NS;b++){
    let best=Infinity,bu=-1,bv=-1
    for(const u of of[a])for(const v of of[b]){
      const t=D[u][v]
      if(t<best){best=t;bu=u;bv=v}
    }
    STT[a*NS+b]=best;DSTART[a*NS+b]=bu;DEND[a*NS+b]=bv
  }
  refreshWait()
  for(const l of S.lines){
    const n=Math.max(0,l.stops.length-1)
    l.ring=l.ring||[]
    for(let s=l.ring.length;s<n;s++)l.ring.push([new Float32Array(60),new Float32Array(60)])
  }
  computeSegLoad()
}
function refreshWait(){
  WAITBY=new Array(NS).fill(6)
  for(let a=0;a<NS;a++){
    const sid=SID[a]
    let sum=0,c=0
    for(const l of S.lines) if(l.stops.includes(sid)){sum+=l.headway/60;c++}
    if(c) WAITBY[a]=clamp(sum/c/2,1,8)
  }
}

function pathOf(ia,ib){
  const s=DSTART[ia*NS+ib],e=DEND[ia*NS+ib]
  if(s<0||e<0||s===e) return null
  const fr=FROMALL[s]
  const seq=[]
  let u=e,guard=0
  while(u!==-1&&guard++<400){seq.push(u);if(u===s)break;u=fr[u]}
  if(seq[seq.length-1]!==s) return null
  seq.reverse()
  const legs=[]
  let km=0,mins=0
  for(let i=0;i<seq.length-1;i++){
    const A=NODES[seq[i]],B=NODES[seq[i+1]]
    if(A.li===B.li&&Math.abs(A.i-B.i)===1){
      const d=dist(S.stops[A.sid],S.stops[B.sid])*UNIT
      km+=d;mins+=d/RUN_SPEED*60+DWELL
      const last=legs[legs.length-1]
      const dir=B.i>A.i?1:-1
      if(last&&last.li===A.li&&last.dir===dir&&last.to===A.i){
        last.to=B.i;last.sidEnd=B.sid
      }else legs.push({li:A.li,sidFrom:A.sid,sidEnd:B.sid,from:A.i,to:B.i,dir})
    }else{
      mins+=transferTime(A.sid)
    }
  }
  if(!legs.length) return null
  return {km,mins,legs}
}

function fareOf(km){
  const base=Math.min(FARE_MAX,FARE_BASE+Math.max(0,Math.ceil((km-FARE_FREE)/(S.era?FIN.fareStep:FARE_STEP))))
  return Math.round(base*S.city.fare*10)/10
}

/* ================= 断面客流 ================= */
function computeSegLoad(){
  S.lines.forEach(l=>{
    l.load=[]
    if(!l.ring) return
    for(let s=0;s<l.ring.length;s++){
      const cap=trainCap(S.lines.indexOf(l))*(3600/l.headway)
      const a=l.ring[s][0].reduce((x,y)=>x+y,0),b=l.ring[s][1].reduce((x,y)=>x+y,0)
      l.load.push([a/Math.max(1,cap),b/Math.max(1,cap)])
    }
  })
}
function maxLoad(){
  let m=0
  for(const l of S.lines) for(const p of l.load||[]) m=Math.max(m,p[0],p[1])
  return m
}
function totalLeft(){
  let s=0
  for(const sid in S.stops) s+=(S.stops[sid].wait||0)
  return s
}

/* ================= 出行生成 ================= */
const BASE_RATE=300
function rateAt(t){
  if(t<330||t>=1410) return 0
  if(t>=405&&t<450) return 1.55
  if(t>=450&&t<480) return 1.95
  if(t>=480&&t<540) return 2.0
  if(t>=540&&t<585) return 1.2
  if(t>=585&&t<1020) return .60
  if(t>=1020&&t<1080) return .68
  if(t>=1080&&t<1140) return 1.85
  if(t>=1140&&t<1200) return 1.5
  if(t>=1200&&t<1290) return .8
  if(t>=1290&&t<1350) return .45
  return .22
}
function pickOrg(){
  const r=Math.random()*ORG.total
  let lo=0,hi=ORG.length-1
  while(lo<hi){const m=(lo+hi)>>1;if(ORG[m].cum<r)lo=m+1;else hi=m}
  return ORG[lo]
}
function pickDst(o){
  if(!o||!o.cands||!o.cands.length) return null
  const r=Math.random()*o.tw
  const cw=o.cw
  let lo=0,hi=cw.length-1
  while(lo<hi){const m=(lo+hi)>>1;if(cw[m]<r)lo=m+1;else hi=m}
  return DST[o.cands[lo]]||null
}

function simMinute(){
  const t=S.minute%1440
  const n=Math.round(rateAt(t)*BASE_RATE*(!S.era&&S.mall?1+MALL.tenants[S.mall.tenant].flow:1))
  const slot=S.minute%60
  for(const l of S.lines)for(const pair of l.ring)for(const dir of pair)dir[slot]=0
  if(!S.lines.length||!n){computeSegLoad();return}
  if(S.era){
    eraMinute(t,slot);computeSegLoad()
    S.lines.forEach((l,i)=>{
      const a=lineAccount(i)
      for(const load of l.load)a.peak=Math.max(a.peak||0,load[0],load[1])
    })
    S.stat.maxLoad=Math.max(S.stat.maxLoad,maxLoad())
    return
  }
  cityMinute(t,slot)
  specialDemand(slot)
  for(let k=0;k<n;k++){
    const o=pickOrg()
    const d=pickDst(o)
    if(o===d) continue
    tripOf(o,d,slot)
  }
  computeSegLoad()
  S.stat.maxLoad=Math.max(S.stat.maxLoad,maxLoad())
}

function tripOf(o,d,slot){
  if(!o||!d) return
  const a=ACC.get(o.k)||[],b=ACC.get(d.k)||[]
  if(!a.length||!b.length) return
  const kmAir=dist(o,d)*UNIT
  const tCar=kmAir*1.30/33*60+6
  let best=null
  for(const x of a)for(const y of b){
    const ia=SIDX.get(x.sid),ib=SIDX.get(y.sid)
    if(ia===undefined||ib===undefined)continue
    const tt=STT[ia*NS+ib]
    if(!isFinite(tt))continue
    const tot=x.walk+WAITBY[ia]+tt+y.walk
    if(!best||tot<best.t) best={t:tot,a:x,b:y,ia,ib}
  }
  if(!best||best.t>tCar+30) return
  const path=pathOf(best.ia,best.ib)
  if(!path) return
  const fare=fareOf(path.km)
  const gMetro=best.t+fare*1.3+(75-S.city.rating)*.09
  const gCar=tCar+4
  const gap=gCar-gMetro
  // 20% 无车人群（学生/老人/通勤包月）几乎必乘，80% 有车人群按时间做 logit 选择
  const p=.22/(1+Math.exp(-(gap+10)/13))+.78/(1+Math.exp(-gap/4.8))
  if(Math.random()>Math.min(.995,p*.95*(1+(1-S.city.fare)*.58))) return
  boardTrip(path,fare,slot)
}

function boardTrip(path,fare,slot){
  const lg0=path.legs[0]
  // 按分钟分摊班次，余量累计到下一批；换乘行程受最拥挤的区间限制。
  for(const lg of path.legs){
    const line=S.lines[lg.li],dir=lg.dir>0?0:1
    const batches=trainCap(lg.li)*60/line.headway/TRIP_UNIT
    const seats=(Math.floor((S.minute+1)*batches)-Math.floor(S.minute*batches))*TRIP_UNIT
    for(let s=Math.min(lg.from,lg.to);s<Math.max(lg.from,lg.to);s++){
      if(line.ring[s][dir][slot]+TRIP_UNIT<=seats)continue
      S.stat.left+=TRIP_UNIT
      if(S.era){
        const a=lineAccount(lg.li)
        a.left=(a.left||0)+TRIP_UNIT
      }
      S.stops[lg0.sidFrom].wait=(S.stops[lg0.sidFrom].wait||0)+TRIP_UNIT
      return
    }
  }
  for(const lg of path.legs){
    const a=lineAccount(lg.li)
    a.rev+=TRIP_UNIT*fare/path.legs.length
    a.rides+=TRIP_UNIT
    const lo=Math.min(lg.from,lg.to)
    const dir=lg.from<lg.to?0:1
    const r=S.lines[lg.li].ring
    for(let s=lo;s<Math.max(lg.from,lg.to);s++) if(r[s]) r[s][dir][slot]+=TRIP_UNIT
  }
  S.stat.board+=TRIP_UNIT
  S.stat.rev+=TRIP_UNIT*fare
  S.stat.ride+=TRIP_UNIT*path.mins
  S.stat.fare+=TRIP_UNIT*fare
  const tr=path.legs.length-1
  if(tr>0){
    S.stat.transfer+=TRIP_UNIT*tr
    let prev=null
    for(const lg of path.legs){
      if(prev) bump(prev.sidEnd,'tr')
      prev=lg
    }
  }
  bump(lg0.sidFrom,'in')
  const destination=path.legs.at(-1).sidEnd
  bump(destination,'out')
  const dest=S.stops[lg0.sidFrom].dest??={}
  dest[destination]=(dest[destination]||0)+TRIP_UNIT
  S.stops[lg0.sidFrom].wait=Math.max(0,(S.stops[lg0.sidFrom].wait||0)-TRIP_UNIT)
  return true
}
function bump(sid,f){
  const p=S.stops[sid]
  if(!p)return
  if(f==='in')p.din=(p.din||0)+TRIP_UNIT
  else if(f==='out')p.dout=(p.dout||0)+TRIP_UNIT
  else p.dtr=(p.dtr||0)+TRIP_UNIT
}

/* ================= 财政 ================= */
function assets(){
  let a=0
  for(const l of S.lines){
    a+=lenOf(l)*COST_KM+l.stops.length*COST_ST
    for(const sid of l.stops) a+=(S.stops[sid].exits.length||0)*0
  }
  for(const sid in S.stops) a+=(S.stops[sid].exits.length||0)*COST_EXIT+projects.reduce((cost,x)=>cost+(S.stops[sid][x.key]?x.cost:0),0)
  return a
}
function dayEnd(){
  if(S.era)closeMonth()
  else{
  const {carKm,opCost,grant}=accounts()
  const stn=SID.length
  const rev=S.stat.rev
  const sub=S.stat.board*SUBSIDY
  const dep=assets()*1e8*0.035/365
  const mall=S.mall?rent7()/MALL.days:0
  const profit=rev+sub+mall-opCost-dep
  S.money+=(rev+sub+mall-opCost)/1e8+grant
  S.last={mall,board:S.stat.board,rev,sub,opCost,dep,profit,carKm,stn,left:S.stat.left,maxLoad:S.stat.maxLoad,transfer:S.stat.transfer,ride:S.stat.ride}
  Object.assign(S.last,{grant,rating:S.city.rating,dispatch:S.city.dispatch})
  }
  Object.assign(S.city,{carKm:0,stationCost:0,dispatch:0,incident:null,request:null})
  S.city.perLine=[]
  S.hist.push(S.last)
  if(S.hist.length>30) S.hist.shift()
  S.stat={board:0,rev:0,sub:0,fare:0,ride:0,transfer:0,left:0,maxLoad:0}
  for(const p of Object.values(S.stops))Object.assign(p,{din:0,dout:0,dtr:0,wait:0,dest:{}})
  for(const l of S.lines) for(const r of l.ring||[]) for(const d of r) d.fill(0)
}
/* ================= 状态 ================= */
let SAVEKEY=null
let editing=null,pick=null,active=null,heat=false,showLand=false,paused=false,speed=1,timer,saving=true
let w,h,dpr,z,cx,cy,drag,mouse,dirty=true,small,stopHits=[],baseDirty=true,covList={}
let cachedX,cachedY,cachedZ,cachedHeat,cachedLand,cachedDensity
const pad=144
const base=document.createElement('canvas'),g=base.getContext('2d')

function blankState(){
  return {v:5,city:cityState(),lines:[],stops:{},money:START_MONEY,minute:330,day:1,free:false,
    stat:{board:0,rev:0,sub:0,fare:0,ride:0,transfer:0,left:0,maxLoad:0},hist:[],last:null}
}
function toast(t){
  clearTimeout(timer)
  $('notice').textContent=t;$('notice').hidden=false
  timer=setTimeout(()=>$('notice').hidden=true,2900)
}
function save(){
  if(!SAVEKEY||!saving||!S)return
  try{
    const slim={v:S.era?6:5,era:S.era,mall:S.mall,city:S.city,career:!!S.career,stage:S.stage,served:S.served,stat:S.stat,money:S.money,minute:S.minute,day:S.day,free:S.free,hist:S.hist,last:S.last,
      stops:S.stops,lines:S.lines.map(l=>({name:l.name,color:l.color,stops:l.stops,headway:l.headway,cars:l.cars,carry:l.carry,gm:l.gm,ring:l.ring?.map(pair=>pair.map(dir=>Array.from(dir)))}))}
    localStorage.setItem(SAVEKEY,JSON.stringify(slim));saved7()
  }catch(e){saving=false;$('saved7').textContent='';$('unsaved').hidden=false;toast('浏览器禁用了存档，本次进度仅在当前页面保留')}
}

function addStation(x,y,name){
  const id=Math.round(x)+'_'+Math.round(y)
  if(S.stops[id]) return id
  S.stops[id]={x:Math.round(x),y:Math.round(y),name:name||'新站',exits:[],din:0,dout:0,dtr:0,wait:0}
  S.stops[id].exits=defaultExits(S.stops[id])
  return id
}
function defaultExits(p){
  const a=[],baseA=Math.random()*6.283
  for(let i=0;i<2;i++){
    const t=baseA+i*Math.PI
    a.push({x:p.x+Math.cos(t)*70,y:p.y+Math.sin(t)*70})
  }
  return a
}

function rebuild(persist=true){
  if(S.era)for(const l of S.lines)demandCache.delete(l)
  buildNet()
  link=routeCheck()
  if(link)link.extra=requirement()
  covByCell=buildCover()
  buildCovList()
  buildAccess()
  if(persist)save()
  dirty=baseDirty=true
}

function fresh(preset){
  const keepFree=S&&S.free
  S=blankState()
  if(keepFree)S.free=true
  if(preset){
    const sets=[
      ['东莞西站','厚德','人民医院','曲海','坝头','中心广场','市民中心','东城南站','牛山','连平','大岭山','松山湖','大朗','荔香公园','黄江'],
      ['东莞火车站','茶山','榴花公园','下桥','天宝','东城','市民中心','西平','蛤地','陈屋','寮厦','珊美','展览中心','虎门火车站']
    ]
    sets.forEach((arr,i)=>{
      const ids=[]
      for(const n of arr){
        const p=PLACES.find(q=>q.name===n&&q.type==='subway'&&q.x>14000&&q.x<34000&&q.y>10000&&q.y<24000)
        if(p) ids.push(addStation(p.x,p.y,n))
        else toast('示例站点缺失：'+n)
      }
      if(ids.length>1) S.lines.push({color:COLORS[i],stops:ids,headway:300,cars:6})
    })
  }
  newCompany()
  S.stat.maxLoad=0
  rebuild()
  if(preset){
    warming=true
    for(let t=330;t<480;t++){S.minute=t;simMinute()}
    warming=false
    S.minute=480;S.day=1
    rebuild()
  }
}

/* ================= 覆盖索引 ================= */
function buildCovList(){
  covList={}
  for(const [cell,mp] of covByCell){
    for(const sid of mp.keys()){
      if(!covList[sid])covList[sid]=[]
      covList[sid].push(cell)
    }
  }
}
function coverStats(sid){
  let pop=0,job=0
  for(const c of covList[sid]||[]){pop+=popC[c];job+=jobC[c]}
  return scaledArea(pop,job)
}

/* ================= 面板基件 ================= */
const lineNumber=i=>S.era?.start===2017&&i<2?2-i:i+1
const badge=(i,c)=>'<span class="badge" style="--c:'+(c||S.lines[i].color)+'">'+lineNumber(i)+'</span>'
const button=(id,txt,cls)=>'<button id="'+id+'" class="'+(cls||'secondary')+'">'+txt+'</button>'
const stat=(label,value)=>'<div><small class="dim">'+label+'</small><b>'+value+'</b></div>'
const money=x=>x>=100?x.toFixed(0):x.toFixed(1)

function content(title,body,back){
  if(back===undefined) back=true
  $('scene').hidden=back
  $('content').innerHTML='<div class="boxHead"><div class="row">'+(back?button('back',icon('back'),'icon'):'')+
    '<h2>'+title+'</h2></div>'+button('fold',icon('close'),'icon')+'</div><div class="body">'+body+'</div>'
  $('fold').onclick=()=>fold(true)
  if(back)$('back').onclick=()=>list()
  $('panel').hidden=false;$('show').hidden=true
  fold(false)
  update();guide7();dirty=true
  map.style.cursor=editing?'crosshair':'grab'
}
function fold(v){
  $('show').hidden=!v;$('panel').hidden=v
  if(!v){$('panel').hidden=false;$('show').hidden=true}
  $('mission').hidden=true
}

/* ================= 线路列表 ================= */
function list(){
  pick=active=editing=area=exitMode=null;cancelExitPreview()
  const rows=S.lines.map((l,i)=>{
    const km=lenOf(l)
    const ml=(l.load||[]).reduce((m,p)=>Math.max(m,p[0],p[1]),0)
    const col=ml>1?'#c8342c':ml>.85?'#c08121':'#13826f'
    return '<button class="line">'+badge(i)+
      '<span class="grow"><b>'+esc(lineTitle(i))+'</b><small>'+esc(S.stops[l.stops[0]].name)+' — '+esc(S.stops[l.stops[l.stops.length-1]].name)+'</small>'+
      '<small class="dim">'+km.toFixed(1)+' km · '+l.stops.length+' 站 · '+l.cars+' 节 · '+Math.round(l.headway/60)+' 分间隔</small></span>'+
      '<span class="tag" id="ld'+i+'" style="color:'+col+'">'+pct(ml)+'%</span></button>'
  }).join('')
  content('运营线路 <span class="dim">　'+S.lines.length+' 条</span>',
    (S.mall?button('mall7','鸿福里商场　月租 '+fmtCash(rent7()),'mall7'):'')+(S.era?panel6():taskPanel())+(rows?'<div class="scroll">'+rows+'</div>':chapter()||S.era?'':'<p>依次点选两座车站即可通车。</p>')+
    '<div class="row">'+button('build',icon('plus')+' 新建线路','primary grow')+button('rep',S.era?'月报':icon('cup')+' 日报','secondary')+'</div>',false)
  document.querySelectorAll('.line').forEach((e,i)=>e.onclick=()=>details(i))
  taskEvents()
  $('build').onclick=()=>build(null)
  $('rep').onclick=()=>operations('ledger')
  if($('mall7'))$('mall7').onclick=mallPanel
  if(S.era)bind6()
  $('mission').hidden=true
}

/* ================= 线路详情 ================= */
function details(i){
  editing=pick=null;active=i
  const l=S.lines[i],km=lenOf(l)
  const cap=trainCap(i)*(3600/l.headway)
  const bars=(l.load||[]).map((p,k)=>{
    const v=Math.max(p[0],p[1])
    const col=v>1?'#c8342c':v>.85?'#e0a03a':'#3aa07d'
    return '<i style="height:'+clamp(v*100,4,100)+'%;background:'+col+'" title="'+(k+1)+'→'+(k+2)+' 断面 满载 '+pct(v)+'%"></i>'
  }).join('')
  const stopsHtml=l.stops.map((sid,k)=>{
    const p=S.stops[sid]
    return '<button class="line stop"><b style="width:20px;text-align:center;color:#8a9aa0">'+(k+1)+'</b><span class="grow"><b>'+esc(p.name)+'</b><small class="dim">进站 '+nf(p.din||0)+' · 出站 '+nf(p.dout||0)+' · 覆盖 '+shortNum(coverStats(sid).pop)+' 人</small></span></button>'
  }).join('')
  content(esc(lineTitle(i))+button('editLine',icon('edit'),'icon'),
    '<div class="summary">'+stat('里程 km',km.toFixed(1))+stat('车站',l.stops.length)+stat('单向运力','<span id="capv">'+nf(cap)+'</span>')+'</div>'+
    '<div class="boxHead" style="padding:0"><h3>断面客流</h3><small class="dim">左站→右站</small></div>'+
    '<div class="sect">'+(bars||'<small class="dim">尚未通车</small>')+'</div>'+
    '<div class="row"><label class="grow"><small class="dim">发车间隔</small><select id="hw">'+
      AUTO.seconds.map(v=>'<option value="'+v+'"'+(v===l.headway?' selected':'')+'>'+(v/60)+' 分钟</option>').join('')+
    '</select></label><label class="grow"><small class="dim">编组</small><select id="cars">'+
      (S.era?AUTO.cars:[4,6,8]).map(v=>'<option value="'+v+'"'+(v===l.cars?' selected':'')+'>'+v+' 节</option>').join('')+
    '</select></label></div>'+
    '<div class="scroll">'+stopsHtml+'</div>'+
    '<div class="row">'+button('ext',icon('plus')+' 延伸','secondary grow')+button('line2rep',icon('cup')+' 本线日报','secondary grow')+'</div>')
  function retime(){
    if(S.era&&S.era.auto!=='off'){S.era.auto='off';toast('已接管全网运营')}
    refreshWait();computeSegLoad();link=routeCheck()
    if(link)link.extra=requirement()
    save();dirty=true;details(i)
  }
  $('hw').onchange=e=>{l.headway=+e.target.value;retime()}
  $('cars').onchange=e=>{l.cars=+e.target.value;retime()}
  $('editLine').title='修改线路名称和颜色'
  $('editLine').onclick=()=>editLine(i)
  $('ext').onclick=()=>build(i)
  $('line2rep').textContent='本线收支'
  $('line2rep').onclick=()=>lineReport(i)
  document.querySelectorAll('.stop').forEach((e,k)=>e.onclick=()=>{pick=l.stops[k];active=null;station(l.stops[k])})
  fit(l.stops.map(id=>S.stops[id]))
  $('mission').hidden=true
}
function shortNum(x){return x>=1e4?(x/1e4).toFixed(1)+' 万':nf(x)}

/* ================= 车站详情 ================= */
let detail=[],spots=[],mapLabels=[],area=null,radius=800,stationTab='ops'
let exitMode=null,exitPoint=null,extraCells=[]
const meter=UNIT*1000
const measure=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
const tint=t=>({公交:'#347bab',医疗:'#da5951',学校:'#b87a27',高校:'#b87a27',公园:'#418555',景点:'#338362',购物:'#bf6383',餐饮:'#b77747',轨道:'#247f84',办公:'#697bb1'})[t]||'#687b82'
const nearest=(p,set,limit=Infinity)=>{
 let best=null
 for(const a of set){const d=dist(a,p)*meter;if(d<limit){best=a;limit=d}}
 return best
}
async function loadDetail(){
 const data=await mapData('fine')
 detail=data.detail
 spots=data.spots.map(([name,x,y,tag,a])=>({name,x,y,tag:tag==='古迹'?'宗教场所':tag,angle:a/100}))
 spots.sort((a,b)=>rank(a)-rank(b))
 function rank(a){return ['公交','银行','餐饮'].includes(a.tag)?2:a.tag==='道路'?1:0}
}
function finePath(paths,key){
 if(typeof paths[key]==='string')paths[key]=new Path2D(paths[key])
 return paths[key]
}
function landMasks(){
 const result={}
 for(const key of ['campus','care','factory','biz','blocks','park']){
  const cv=document.createElement('canvas');cv.width=GW;cv.height=GH
  const c=cv.getContext('2d')
  for(const [x,y,paths] of detail){
   const path=finePath(paths,key);if(!path)continue
   c.setTransform(1/(4*CELL),0,0,1/(4*CELL),x/CELL,y/CELL)
   c.fill(path)
  }
  const pix=c.getImageData(0,0,GW,GH).data
  result[key]=Uint8Array.from({length:GW*GH},(_,i)=>pix[i*4+3]>36?1:0)
 }
 return result
}
function fineMap(){
 const fills=night?LIGHT.blocks:{factory:'#dddfe7',biz:'#f3dfd6',care:'#f4d7d4',campus:'#e2e0cd',park:'#c5e2be',blocks:'#d5d5cf'}
 for(const [x,y,paths] of detail){
  if(X(x)>w+pad||X(x+1024)<-pad||Y(y)>h+pad||Y(y+1024)<-pad)continue
  g.save();g.translate(X(x),Y(y));g.scale(z/4,z/4)
  g.beginPath();g.rect(-1,-1,4098,4098);g.clip()
  g.globalAlpha=showLand?.46:1
  for(const key in fills){
   const path=finePath(paths,key);if(!path)continue
   g.fillStyle=fills[key];g.fill(path)
   if(key==='blocks'&&z>.45){g.lineWidth=2/z;g.strokeStyle=night?'#182c41':'#bcbfb8';g.stroke(path)}
  }
  g.globalAlpha=1
  for(const [key,size] of [['trail',1.2],['alley',1.8],['lane',3]]){
   const path=finePath(paths,key);if(!path)continue
   g.lineWidth=size*4/z;g.strokeStyle=night?'#354d62':key==='trail'?'#d9c7af':'#fff';g.stroke(path)
  }
  g.restore()
 }
}
function fineLabels(avail,label,names,roadBoxes){
 if(z<.16)return
 for(const p of spots){
  const x=X(p.x),y=Y(p.y)
  if(x<0||y<0||x>w||y>h||names.has(p.name))continue
  if(p.tag==='道路'){
   if(z<.23)continue
   const a=p.name.length*5.7
   const b=Math.abs(Math.cos(p.angle))*a+6,d=Math.abs(Math.sin(p.angle))*a+6
   if(!avail(x,y,b,d,7))continue
   ctx.save();ctx.translate(x,y);ctx.rotate(p.angle)
   ctx.font='11px "Microsoft YaHei"';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.lineWidth=3;ctx.strokeStyle=night?'#0c192c':'#fffefa';ctx.strokeText(p.name,0,0)
   ctx.fillStyle=night?'#c5d5de':'#68726d';ctx.fillText(p.name,0,0);ctx.restore()
   roadBoxes.push([x,y,b,d])
  }else{
   if(p.tag==='公交'&&z<.44||['餐饮','银行','酒店'].includes(p.tag)&&z<.56)continue
   const n=p.name.length>13?p.name.slice(0,12)+'…':p.name
   const a=n.length*6
   if(!avail(x+a+10,y,a+16,10,6))continue
   const c=tint(p.tag)
   circle(ctx,x,y,5.3,c,'white',1.8)
   label(n,x+11+a,y,12,c,600)
   mapLabels.push({p,x:x+a+5,y,w:a+12})
  }
  names.add(p.name)
 }
}
function drawStudy(){
 if(area){
  const x=X(area.x),y=Y(area.y),r=radius/meter*z
  ctx.save();ctx.setLineDash([7,5])
  circle(ctx,x,y,r,'#04877310','#097c67',1.8);ctx.setLineDash([])
  circle(ctx,x,y,11,'#08786330','#087863',1.4);circle(ctx,x,y,5,'#087863','white',2);ctx.restore()
 }
 if(exitMode){
  const p=S.stops[exitMode]
  ctx.save();ctx.setLineDash([5,5])
  circle(ctx,X(p.x),Y(p.y),400/meter*z,'#f8b83e10','#be8021',2)
  ctx.restore()
  ctx.fillStyle='#f1ae3b75'
  for(const k of extraCells)ctx.fillRect(X(k%GW*CELL),Y(Math.floor(k/GW)*CELL),CELL*z+.4,CELL*z+.4)
 }
}
function addSearch(){
 const find=document.createElement('button');find.className='box';find.id='find';find.title='搜索地点与车站'
 find.innerHTML='<svg class="i" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><span>搜索地点</span>'
 $('tools').prepend(find)
 find.onclick=()=>{
  modal('搜索地点','<input class="full" id="query" autocomplete="off" placeholder="站名、镇街、道路或设施" aria-label="搜索地点"><div id="results"></div>')
  const options=[...Object.entries(S.stops).map(([sid,p])=>({...p,sid,tag:'运营站'})),...PLACES.map(p=>({...p,tag:({town:'镇街',city:'城市',suburb:'片区',village:'村落',hamlet:'村落',lake:'水域',station:'铁路',subway:'轨道'})[p.type]||'地名'})),...spots]
  function refresh(){
   const q=$('query').value.trim(),rows=[],seen=new Set()
   const candidates=q?options.filter(p=>p.name.includes(q)).sort((a,b)=>(a.name!==q)-(b.name!==q)):options.filter(p=>['市民中心','松山湖','虎门火车站','东莞市妇幼保健院','东莞大道','常平镇','东莞市民服务中心'].includes(p.name))
   for(const p of candidates){
    const id=p.name+Math.round(p.x/1500)+'/'+Math.round(p.y/1500)
    if(seen.has(id))continue
    seen.add(id);rows.push(p);if(rows.length>=16)break
   }
   $('results').innerHTML=rows.map(p=>'<button class="result full"><b class="grow">'+esc(p.name)+'</b><span class="tag">'+esc(p.tag)+'</span>'+icon('next')+'</button>').join('')||'<p>没有匹配的地点，试试更短的名称。</p>'
   document.querySelectorAll('.result').forEach((b,i)=>b.onclick=()=>{
    const p=rows[i];dlg.close();cancelExitPreview()
    if(editing){z=.46;focusPoint(p);toast('已定位到 '+p.name+'，点击地图继续设站');return}
    if(p.sid)station(p.sid);else explore(p)
   })
  }
  $('query').oninput=refresh;$('query').onkeydown=e=>{if(e.key==='Enter')document.querySelector('.result')?.click()}
  refresh();$('query').focus()
 }
}
function around(p,r){
 const seen=new Set(),near=[]
 for(const q of spots){
  if(q.tag==='道路'||q.name===p.name)continue
  const d=dist(p,q)*meter
  if(d<=r)near.push({...q,d})
 }
 return near.sort((a,b)=>a.d-b.d).filter(q=>{
  if(seen.has(q.name))return false
  seen.add(q.name);return true
 })
}
function localStats(p,r){
 const land=CLS_NAME.map(()=>0)
 let pop=0,job=0,served=0,total=0
 const m=Math.ceil(r/CELLM),x=Math.floor(p.x/CELL),y=Math.floor(p.y/CELL)
 for(let i=Math.max(0,y-m);i<=Math.min(GH-1,y+m);i++){
  for(let j=Math.max(0,x-m);j<=Math.min(GW-1,x+m);j++){
   if(Math.hypot((j+.5)*CELL-p.x,(i+.5)*CELL-p.y)*meter>r)continue
   const k=i*GW+j
   pop+=popC[k];job+=jobC[k];total++;land[cls[k]]++
   if(covByCell.has(k))served+=popC[k]+jobC[k]
  }
 }
 return {...scaledArea(pop,job),land,total,served:served*densityFactor()}
}
function nearbyRows(arr){
 return arr.map(p=>'<button class="near"><span style="color:'+tint(p.tag)+'">'+esc(p.tag)+'</span><b class="grow">'+esc(p.name)+'</b><small>'+measure(p.d)+'</small></button>').join('')
}
function bindRows(arr){document.querySelectorAll('.near').forEach((b,i)=>b.onclick=()=>explore(arr[i]))}
function explore(point){
 const p={...point}
 if(!landAt(p.x,p.y))return
 const street=nearest(p,spots.filter(a=>a.tag==='道路'),450)
 const town=nearest(p,PLACES.filter(t=>t.type==='suburb'||t.type==='town'),8000)
 const name=p.name||street?.name||nearest(p,PLACES)?.name||'选中位置'
 area=p;active=pick=editing=null
 const {pop,job,land,total,served}=localStats(p,radius)
 const mix=land.map((v,i)=>({i,v:v/total})).filter(t=>t.v>0).sort((a,b)=>b.v-a.v)
 const coverage=pop+job>0?pct(served/(pop+job)):null
 const facilities=around(p,radius),bus=facilities.filter(q=>q.tag==='公交')
 const top=facilities.filter(q=>q.tag!=='公交').slice(0,4)
 if(bus.length)top.push(bus[0])
 const st=nearest(p,Object.values(S.stops)),meters=st?dist(st,p)*meter:Infinity
 const type=pop+job<400?'低密度片区':job>pop*1.2?'就业集中区':pop>job*2?'居住集中区':'职住混合区'
 const interpretation=pop+job<400?'周边模拟出行需求较少，优先沿线经过。':job>pop*1.2?'早高峰以到站为主，出口宜靠近办公或园区入口。':pop>job*2?'早高峰以进站为主，优先衔接住宅与公交站。':'居住和就业并存，适合双向通勤。'
 const advice=meters<400?'可从附近车站接入新线。':coverage>65?'现有站点覆盖较广，可先改善接驳。':coverage!==null?'片区内约 '+(100-coverage)+'% 的居民和岗位在现有步行范围外。':''
 const focus=p.tag||top[0]?.tag
 const note=({学校:'上下学时段要留出校门排队空间。',高校:'晚课结束后可加开接驳班次。',医疗:'优先在医院一侧设出口，减少患者过街。',公园:'周末游客较集中，出口宜朝向园门。',购物:'商业区晚间回程需求值得关注。',公交:'尽量把站口设在公交停靠点同侧。',轨道:'接入铁路枢纽时，优先缩短站间步行距离。',办公:'可在办公楼集中一侧增设出口。'})[focus]||''
 content(esc(name),'<div class="row between"><span class="tag">'+type+'</span><small class="dim">'+(town?'邻近 '+esc(town.name):'周边分析')+'</small></div>'+
 '<div class="switch">'+[500,800,1200].map(r=>'<button class="'+(radius===r?'chosen':'')+'" data-radius="'+r+'">'+r+' 米</button>').join('')+'</div>'+
 '<div class="summary">'+stat('模拟居民',shortNum(pop))+stat('模拟岗位',shortNum(job))+stat('步行覆盖',coverage===null?'—':coverage+'%')+'</div>'+
 '<div><div class="mix">'+mix.map(t=>'<i style="width:'+pct(t.v)+'%;background:rgb('+CLS_RGB[t.i]+')"></i>').join('')+'</div><div class="keys">'+mix.slice(0,3).map(t=>'<span><i style="background:rgb('+CLS_RGB[t.i]+')"></i>'+CLS_NAME[t.i]+' '+pct(t.v)+'%</span>').join('')+'</div></div>'+
 '<p class="advice">'+interpretation+note+advice+'</p>'+
 (st?'<button id="nearest" class="near"><span>最近站</span><b class="grow">'+esc(st.name)+'</b><small>'+measure(meters)+'</small></button>':'')+
 button('startHere',icon('plus')+(meters<400?'从最近站新建线路':'从这里新建线路'),'primary')+
 '<div><div class="boxHead"><h3>周边设施</h3><span class="dim">公交站名 '+bus.length+' 个</span></div>'+ (nearbyRows(top)||'<p>范围内暂无设施标注。</p>')+'</div><p class="dim">设施显示直线距离。覆盖率按圈内模拟居民与岗位之和计算，步行范围由现有出入口估算。</p>')
 document.querySelectorAll('[data-radius]').forEach(b=>b.onclick=()=>{radius=+b.dataset.radius;explore(p)})
 const id=SID.find(i=>S.stops[i]===st)
 if(st)$('nearest').onclick=()=>station(id)
 $('startHere').onclick=()=>{build(null);addPoint(p,meters<400?id:null)}
 bindRows(top)
 z=clamp(Math.min(small?w*.39:(w-390)*.43,h*(small?.2:.38))*meter/radius,.21,1.5);focusPoint(p)
}
const projects=[
 {key:'gates',title:'增设快速闸机',cost:1.2,desc:'进出站耗时从 75 秒降至 21 秒。'},
 {key:'feeder',title:'建设公交接驳场',cost:2.4,desc:'接驳半径从 5.2 km 扩至 6.8 km，接驳耗时减少 1.5 分钟。'},
 {key:'transfer',title:'增建换乘通道',cost:3.6,desc:'站内换乘从 3.5 分钟缩短至 1.8 分钟。'}
]
function transferTime(id){return S.stops[id].transfer?1.8:TRANSFER}
function projectedCoverage(p){
 let pop=0,job=0
 for(const k of buildCover({p}).keys()){pop+=popC[k];job+=jobC[k]}
 return scaledArea(pop,job)
}
function livePanel(){
 if(!pick||!S.stops[pick])return
 const p=S.stops[pick]
 for(const key of ['din','dout','dtr','wait'])if($(key))$(key).textContent=nf(p[key]||0)
 if($('popular')){
  const top=Object.entries(p.dest||{}).sort((a,b)=>b[1]-a[1]).slice(0,3)
  $('popular').innerHTML=top.map(([sid,n])=>'<div class="trip"><span>'+esc(S.stops[sid].name)+'</span><i style="--share:'+pct(n/Math.max(1,p.din))+'%"></i><b>'+nf(n)+'</b></div>').join('')||'<p>今天尚无乘车记录。</p>'
 }
}
function station(id,tab='ops'){
 area=active=editing=null;pick=id;stationTab=tab
 const p=S.stops[id],cs=coverStats(id)
 const via=S.lines.map((l,i)=>l.stops.includes(id)?i:-1).filter(i=>i>=0)
 const rows=around(p,800)
 const nearby=rows.filter(t=>t.tag!=='公交').slice(0,3)
 const bus=rows.find(t=>t.tag==='公交');if(bus)nearby.push(bus)
 const heading='<div class="row between"><div class="row">'+via.map(i=>'<button class="via" data-line="'+i+'">'+badge(i)+'</button>').join('')+'</div><span class="dim">'+(via.length>1?'换乘站':'普通站')+' · '+p.exits.length+' 个出入口</span>'+button('rename',icon('edit'),'icon')+'</div>'+
 '<div class="switch">'+[['ops','站况'],['entrances','出入口'],['improve','车站改造']].map(([key,text])=>button(key,text,tab===key?'chosen':'plain')).join('')+'</div>'
 let body=''
 if(tab==='ops'){
  body='<div class="summary">'+stat('今日进站','<span id="din"></span>')+stat('出站','<span id="dout"></span>')+stat('换乘','<span id="dtr"></span>')+'</div>'+
   '<div class="summary">'+stat('覆盖居民',shortNum(cs.pop))+stat('覆盖岗位',shortNum(cs.job))+stat('滞留人数','<span id="wait"></span>')+'</div>'+
   '<div><h3>今日热门目的站 <small class="dim">· 人次</small></h3><div id="popular"></div></div>'+
   '<div><h3>站区设施 · 800 米</h3>'+(nearbyRows(nearby)||'<p>附近暂无设施标注。</p>')+'</div>'+
   '<div class="row">'+button('study','站区分析')+button('branch','从本站新建','primary grow')+'</div>'+
   '<p class="dim">绿色区域为出入口步行约 700 米可达范围，人口和岗位为模拟值。</p>'
 }else if(tab==='entrances'){
  const landmarks=spots.filter(t=>t.tag!=='道路'&&t.tag!=='轨道')
  body='<p>绿色为现有覆盖。先在站点周边 400 米内试放，再确认建设。</p><div>'+
   p.exits.map((e,k)=>{
    const closest=nearest(e,landmarks,550)
    return '<div class="exitrow row"><b>'+String.fromCharCode(65+k)+'</b><div class="grow"><strong>'+esc(closest?.name||'周边街区')+'</strong><p class="dim">距站心 '+measure(dist(p,e)*meter)+'</p></div><button class="icon exdel" data-k="'+k+'" title="拆除出入口">'+icon('close')+'</button></div>'
   }).join('')+'</div>'+button('addexit',icon('plus')+' 增设出入口 · 0.8 亿','primary')
 }else{
  body=projects.map(q=>{
   const done=p[q.key],locked=q.key==='transfer'&&via.length<2,lack=!S.free&&spendable()<q.cost
   const level=facilityLevel[q.key],future=S.career&&S.stage<level
   return '<div class="project"><div class="row between"><h3>'+q.title+'</h3><span class="dim">'+q.cost+' 亿</span></div><p>'+q.desc+'</p><button data-project="'+q.key+'" '+(done||future||locked||lack?'disabled':'')+' class="full secondary">'+(done?'已建成':future?'完成第 '+level+' 章解锁':locked?'换乘站可建':lack?'资金不足':'查看改造方案')+'</button></div>'
  }).join('')
 }
 if(S.era){
  const asset=S.era.properties[id]
  const headingProperty=asset?(asset.left?'物业施工 · 剩 '+asset.left+' 个月':'物业月租 · '+fmtCash(asset.income)):'投资站区物业'
  body=button('property6',headingProperty,'secondary full')+body
 }
 content(esc(p.name),heading+body)
 if(S.era)$('property6').onclick=()=>propertyPanel(id)
 document.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>details(+b.dataset.line))
 for(const t of ['ops','entrances','improve'])$(t).onclick=()=>station(id,t)
 $('rename').title='车站改名'
 $('rename').onclick=()=>{
  modal('车站改名','<div class="row"><input class="grow" id="name" maxlength="14" aria-label="车站名称" value="'+esc(p.name)+'"></div>'+button('ok','保存站名','primary'))
  $('name').select();$('name').onkeydown=e=>{if(e.key==='Enter')$('ok').click()}
  $('ok').onclick=()=>{const n=$('name').value.trim();if(!n)return;p.name=n;dlg.close();save();station(id,tab)}
 }
 if(tab==='ops'){
  bindRows(nearby)
  $('study').onclick=()=>explore(p)
  $('branch').onclick=()=>{build(null);addPoint(p,id)}
 }
 if(tab==='entrances'){
  $('addexit').onclick=()=>startExit(id)
  document.querySelectorAll('.exdel').forEach(b=>b.onclick=()=>{
   if(p.exits.length<=1)return toast('至少保留一个出入口')
   modal('拆除 '+String.fromCharCode(65+Number(b.dataset.k))+' 口？','<p>拆除后会重新计算覆盖范围，不返还建设费。</p>'+button('removeExit','确认拆除','secondary full danger'))
   $('removeExit').onclick=()=>{p.exits.splice(+b.dataset.k,1);dlg.close();rebuild();station(id,tab)}
  })
 }
 document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{
  const q=projects.find(t=>t.key===b.dataset.project)
  modal(q.title,'<p>'+esc(p.name)+' · '+q.desc+'</p><p>建设费用 '+q.cost+' 亿元'+(S.free?'，无限资金模式免扣款。':'，建成后剩余 '+(S.money-q.cost).toFixed(1)+' 亿元。')+'</p>'+button('confirmProject','确认改造','primary'))
  $('confirmProject').onclick=()=>{
   if(p[q.key]||!S.free&&spendable()<q.cost)return
   p[q.key]=true;if(!S.free)S.money-=q.cost
   if(S.era)S.era.spent+=q.cost
   dlg.close();rebuild();station(id,tab);toast(q.title+'已完成')
  }
 })
 if(z<.4||z>1.35)z=small?.45:.78
 focusPoint(p)
}
function cancelExitPreview(){
 exitMode=exitPoint=null;extraCells=[];dirty=true
}
function startExit(id){
 const p=S.stops[id]
 if(p.exits.length>=26)return toast('每站最多设置 26 个出入口')
 if(!S.free&&spendable()<COST_EXIT)return toast('资金不足')
 exitMode=id;exitPoint=null;extraCells=[]
 content('试放出入口','<p>点击橙圈内的位置，可反复调整。橙色区域表示新增步行覆盖。</p><div id="gain" class="summary">选择位置后计算新增覆盖</div>'+button('acceptExit','确认建设 · 0.8 亿','primary'))
 $('back').onclick=()=>{cancelExitPreview();station(id,'entrances')}
 $('acceptExit').disabled=true
 $('acceptExit').onclick=()=>{
  if(!exitPoint)return
  if(!S.free&&spendable()<COST_EXIT)return toast('资金不足')
  p.exits.push(exitPoint);if(!S.free)S.money-=COST_EXIT
  if(S.era)S.era.spent+=COST_EXIT
  cancelExitPreview();rebuild();station(id,'entrances');toast('出入口已开通')
 }
 z=small?.65:1.04;focusPoint(p)
}
function previewExit(p){
 const st=S.stops[exitMode]
 if(dist(p,st)*meter>400)return toast('出入口须在橙圈内')
 if(st.exits.some(q=>dist(q,p)*meter<30))return toast('距其他出口至少 30 米')
 exitPoint=p;extraCells=[]
 let pop=0,job=0
 for(const k of buildCover({candidate:{exits:[p]}}).keys()){
  if(covByCell.get(k)?.has(exitMode))continue
  extraCells.push(k);pop+=popC[k];job+=jobC[k]
 }
 $('gain').innerHTML=stat('本站新增居民','+'+nf(pop*densityFactor()))+stat('新增岗位','+'+nf(job*densityFactor()))
 $('acceptExit').disabled=false;fold(false);dirty=true
}

COLORS.push('#ec645a','#2e8b43','#006e87','#bc651f','#cf2877','#283b63','#759f16','#b53731',
 '#36a694','#4265a3','#edaa10','#823f65','#3d6a33','#c94a16','#578596','#5d564e')
function nextColor(){
 const used=new Set(S.lines.map(l=>l.color.toLowerCase()))
 const preset=COLORS.find(c=>!used.has(c))
 if(preset)return preset
 // 同一条线保留用户选色，新线自动避开所有精确重复色。
 for(let i=1;i<=0xffffff;i++){
  const c='#'+((i*0x9e3779)&0xffffff).toString(16).padStart(6,'0')
  if(!used.has(c))return c
 }
 return COLORS[0]
}
function lineTitle(i){return S.lines[i]?.name||lineNumber(i)+' 号线'}
function palette(color){
 return '<div class="palette">'+COLORS.map(c=>'<button class="dot" title="'+c+'" aria-label="选择 '+c+'" style="--c:'+c+'"></button>').join('')+'</div>'+
 '<label class="row colorRow"><input type="color" id="customColor" value="'+color+'"><b>自定义颜色</b><small class="grow" id="colorInfo"></small></label>'
}
function bindColors(i,change){
 const input=$('customColor')
 function sync(){
  const c=input.value,dup=S.lines.findIndex((l,k)=>k!==i&&l.color.toLowerCase()===c)
  document.querySelectorAll('.dot').forEach((b,j)=>b.classList.toggle('selected',COLORS[j]===c))
  $('colorInfo').textContent=dup<0?c.toUpperCase():'同 '+(dup+1)+' 号线'
  change(c)
 }
 document.querySelectorAll('.dot').forEach((b,j)=>b.onclick=()=>{input.value=COLORS[j];sync()})
 input.oninput=sync;sync()
}
function editLine(i){
 const l=S.lines[i]
 modal('线路名称与颜色','<label>线路名称<input id="lineName" class="full" maxlength="14" value="'+esc(lineTitle(i))+'"></label>'+palette(l.color)+button('applyLine','保存修改','primary'))
 bindColors(i,()=>{})
 $('applyLine').onclick=()=>{
  l.name=$('lineName').value.trim()||i+1+' 号线';l.color=$('customColor').value
  dlg.close();save();dirty=true;details(i)
 }
}
function endpoint(e,p){
 const ids=S.lines[e.i].stops,first=ids[0],last=ids.at(-1)
 if(e.side==='first'||e.side==='last')return e.side==='first'?first:last
 if(!p)return null
 return dist(S.stops[first],p)<=dist(S.stops[last],p)?first:last
}
function selectEnd(e){
 const l=S.lines[e.i],p=e.added.length?e.newStops[e.added[0]]||S.stops[e.added[0]]:null
 const start=endpoint(e,p)
 e.ids=start?[start,...e.added]:[]
 e.prepend=start===l.stops[0]
}
function endSwitch(e){
 const l=S.lines[e.i],name=k=>esc(S.stops[l.stops.at(k)].name)
 return '<div class="switch">'+[['auto','就近'],['first','首站'],['last','末站']].map(([side,label])=>'<button data-end="'+side+'" class="'+(side===e.side?'chosen':'')+'">'+label+'</button>').join('')+'</div>'+
 '<p class="advice">'+(e.ids.length?'从 <b>'+esc(S.stops[e.ids[0]].name)+'</b> 向外延伸':'首站 '+name(0)+'　·　末站 '+name(-1)+'<br>点击新站，自动从较近的一端接入。')+'</p>'
}
function joinExtension(e){
 const l=S.lines[e.i]
 if(e.prepend){
  l.stops.unshift(...e.added.slice().reverse())
  l.ring.unshift(...e.added.map(()=>[new Float32Array(60),new Float32Array(60)]))
 }else l.stops.push(...e.added)
}
function previewExtension(){
 const e=editing
 if(!e?.extend)return
 const l=S.lines[e.i],candidate=e.ids[0]||mouse&&endpoint(e,position(mouse.x,mouse.y))
 for(const [id,title] of [[l.stops[0],'首'],[l.stops.at(-1),'末']]){
  const p=S.stops[id],x=X(p.x),y=Y(p.y)
  circle(fx,x,y,14,'#ffffffbb',id===candidate?'#087863':'#466574',2)
  fx.fillStyle='#123c3a';fx.font='bold 13px Microsoft YaHei';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(title,x,y)
 }
 if(!e.ids.length&&mouse&&!drag){
  const a=S.stops[candidate]
  fx.beginPath();fx.moveTo(X(a.x),Y(a.y));fx.lineTo(mouse.x,mouse.y)
  fx.setLineDash([6,5]);fx.strokeStyle=e.color;fx.lineWidth=3;fx.stroke();fx.setLineDash([])
 }
}

// 开放的是游戏建设走廊，范围不代表行政边界。
const stages=[
 ['上班第一程','南城与东城','把市民中心的早班通勤客送往东城。首条线按三个标记依次设站。', [['市民中心',21621,15599],['旗峰公园',21984,15172],['东城',22386,14520]],180,12,78,'快速闸机'],
 ['末班车之前','石龙与茶山','从东城向东北延伸，给茶山居民一条赶往火车站的线路。',[['东城',22386,14520],['茶山',25645,12124],['东莞火车站',26317,11695]],270,24,132,'公交接驳场'],
 ['园区早高峰','寮步与松山湖','从市中心接人，经寮步到松山湖。试着与第一条线共用一座车站。',[['市民中心',21621,15599],['寮步',27091,16417],['松山湖',26935,19769]],450,36,135,'换乘通道'],
 ['赶上高铁','厚街与虎门','这次向南。把厚街的通勤客和中心城区一起接到虎门火车站。',[['市民中心',21621,15599],['厚街',17418,19433],['虎门火车站',17500,23297]],540,35,110,'东部产业走廊'],
 ['换班时刻','大朗与常平','让松山湖与大朗的职工赶上常平的交接班。试试缩短发车间隔。',[['松山湖',26935,19769],['大朗',29404,19827],['常平',33059,16975]],720,28,135,'水乡片区'],
 ['跨越水乡','道滘与麻涌','从麻涌向东跨越河网，经东莞西站接回中心城区。',[['麻涌',13304,13584],['东莞西站',15448,15695],['市民中心',21621,15599]],900,35,172,'滨海片区'],
 ['滨海快线','长安与大岭山','为长安和虎门的夜班职工开出一条到大岭山的通道。',[['虎门火车站',17500,23297],['长安',23607,25646],['大岭山',25004,20541]],1080,44,220,'东南临深片区'],
 ['全城相连','塘厦与凤岗','从常平向南，连接塘厦与凤岗。把东南片区接入已有的线网。',[['常平',33059,16975],['塘厦',36179,25957],['凤岗',39184,28972]],1350,50,450,'全图自由建设']
].map(([title,district,story,pts,target,limit,prize,reward])=>({title,district,story,points:pts.map(([name,x,y])=>({name,x,y})),target,limit,prize,reward}))
const chapter=()=>S?.career?stages[S.stage]:null
const facilityLevel={gates:1,feeder:2,transfer:3}
const targetRadius=650
function inZone(p){
 if(!chapter())return true
 for(let i=0;i<=S.stage;i++){
  const pts=stages[i].points
  for(let k=1;k<pts.length;k++){
   const a=pts[k-1],b=pts[k],dx=b.x-a.x,dy=b.y-a.y
   const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy),0,1)
   if(Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)*UNIT<=3.6)return true
  }
 }
 return false
}
function routeCheck(){
 const c=chapter()
 if(!c)return null
 const groups=c.points.map(p=>SID.filter(id=>dist(p,S.stops[id])*meter<=targetRadius))
 const ids=groups.map(a=>a[0])
 let best=Infinity,route=null
 for(const a of groups[0])for(const b of groups[1])for(const d of groups[2]){
  const i=SIDX.get(a),j=SIDX.get(b),k=SIDX.get(d)
  const m=STT[i*NS+j]+STT[j*NS+k]+WAITBY[i]
  if(m<best){best=m;route=[a,b,d]}
 }
 return {ids:route||ids,mins:best}
}
let link=null
function requirement(){
 const [a,b,c]=link.ids
 const li=S.lines.findIndex(l=>l.stops.includes(b)&&l.stops.includes(c))
 const service=li>=0?li:S.lines.findIndex(l=>l.stops.includes(b))
 const l=S.lines[service]
 const capacity=l?trainCap(service)*3600/l.headway:0
 const hub=SID.find(id=>S.lines.filter(l=>l.stops.includes(id)).length>=2&&isFinite(STT[SIDX.get(id)*NS+SIDX.get(a)]))
 const first=nearest(stages[0].points[0],Object.values(S.stops),targetRadius+1)
 const centre=SID.find(id=>S.stops[id]===first)
 const t=STT[SIDX.get(c)*NS+SIDX.get(centre)]
 const upgrade=(id,tab='improve')=>()=>id?station(id,tab):toast('请先连通对应站点')
 const dispatch=()=>l?details(service):toast('先在 B 区设置车站')
 return [
  {ok:true},
  {text:'C 站增设快速闸机',ok:S.stops[c]?.gates,go:upgrade(c)},
  {text:'B 站建设公交接驳场',ok:S.stops[b]?.feeder,go:upgrade(b)},
  {text:'在线内枢纽增建换乘通道',ok:SID.some(id=>S.stops[id].transfer&&isFinite(STT[SIDX.get(id)*NS+SIDX.get(a)])),go:hub?upgrade(hub):()=>toast('将本章线路接入已有车站，形成换乘')},
  {text:'B 站发车间隔不超过 3 分钟',ok:l&&l.headway<=180,go:dispatch},
  {text:'B 站至少开通 3 个出入口',ok:S.stops[b]?.exits.length>=3,go:upgrade(b,'entrances')},
  {text:'B 站单线每小时运力达 2.5 万',ok:capacity>=25000,go:dispatch},
  {text:'凤岗到首章市民中心全程 ≤ 110 分钟',ok:t<=110,go:()=>{home();toast(isFinite(t)?'当前用时 '+t.toFixed(1)+' 分钟，可通过新建快线缩短行程':'尚未连通，请接入前几章的线网')}}
 ][S.stage]
}
function progress(){
 const c=chapter()
 const reached=link.ids.filter(Boolean).length
 const extra=!!link.extra.ok
 return {reached,valid:link.mins<=c.limit,extra,done:extra&&link.mins<=c.limit&&S.served>=c.target}
}
function specialDemand(slot){
 const c=chapter()
 if(!c||!link||link.mins>c.limit||S.served>=c.target)return
 // 任务通勤分成两段，计入常规客流、收入和区间运力。
 const k=S.served/TRIP_UNIT%2
 const a=link.ids[k],b=link.ids[k+1],ia=SIDX.get(a),ib=SIDX.get(b)
 const path=pathOf(ia,ib)
 if(!path)return
 if(boardTrip(path,fareOf(path.km),slot))S.served+=TRIP_UNIT
}
function finishButton(){
 if(!$('claim')||!chapter())return
 const c=chapter(),v=progress(),night=rateAt(S.minute%1440)===0
 $('claim').disabled=!v.done
 $('claim').textContent=v.done?'领取 '+c.prize+' 亿奖励':v.reached<3?'已设站 '+v.reached+' / 3':!isFinite(link.mins)?'线路未连通 · 请共用换乘站':!v.valid?'超时 '+Math.ceil((link.mins-c.limit)*60)+' 秒 · 缩短发车间隔或改线':!v.extra&&S.served>=c.target?'待完成上方专项要求':night?'休班中 · 05:30 恢复':(paused?'已暂停 · ':'')+'运送通勤客 '+S.served+' / '+c.target
 $('meterFill').style.width=(v.reached*15+(v.valid?10+30*S.served/c.target:0)+(v.extra?15:0))+'%'
}
function taskPanel(){
 if(!S.career)return ''
 const c=chapter()
 if(!c)return '<div class="quest"><h3>全城贯通 · 8 / 8</h3><p>已解锁全图和全部改造，继续扩建你的线网。</p></div>'
 const m=link.mins
 return '<div class="quest"><div class="row between"><small>城市挑战　0'+(S.stage+1)+' / 08</small>'+button('locate','定位目标','icon')+'</div><h2>'+c.title+'</h2><p>'+c.story+'</p><div class="steps">'+c.points.map((p,i)=>'<button class="target '+(link.ids[i]?'met':'')+'"><i>'+('ABC'[i])+'</i>'+p.name+'</button>').join('')+'</div><div class="row between"><small>区间合计含首候车</small><b>'+(isFinite(m)?m.toFixed(1):'—')+' / '+c.limit+' 分钟</b></div><div class="bar"><div id="meterFill"></div></div>'+button('claim','任务进度','primary')+'</div>'
}
function taskEvents(){
 if(!$('claim'))return
 if(link.extra.text){
  const b=document.createElement('button')
  b.id='requirement';b.className='full'
  b.textContent=(link.extra.ok?'已完成 · ':'专项 · ')+link.extra.text+' ›'
  b.onclick=link.extra.go
  $('claim').before(b)
 }
 $('locate').onclick=focusMission
 $('claim').onclick=complete
 document.querySelectorAll('.target').forEach((b,i)=>b.onclick=()=>{z=.48;focusPoint(chapter().points[i])})
 finishButton()
}
function focusMission(){
 if(!chapter())return home()
 const pts=chapter().points
 if(small)return fitPhone(pts,true)
 const left=w<1101?340:400
 const dx=Math.max(...pts.map(p=>p.x))-Math.min(...pts.map(p=>p.x))
 const dy=Math.max(...pts.map(p=>p.y))-Math.min(...pts.map(p=>p.y))
 z=Math.min(.34,(w-left-148)/(dx+700),(h-205)/(dy+700))
 cx=(Math.min(...pts.map(p=>p.x))+Math.max(...pts.map(p=>p.x)))/2-(left-148)/2/z
 cy=(Math.min(...pts.map(p=>p.y))+Math.max(...pts.map(p=>p.y)))/2-40/z
 clampView()
}
function drawZones(){
 if(!chapter())return
 // 先画各关已开放的走廊，再用剩余部分遮罩地图。
 const path=new Path2D()
 for(let i=0;i<=S.stage;i++){
  const pts=stages[i].points
  pts.forEach((p,j)=>{if(j)path.lineTo(X(p.x),Y(p.y));else path.moveTo(X(p.x),Y(p.y))})
 }
 const c=baseMask.getContext('2d')
 if(baseMask.width!==map.width||baseMask.height!==map.height){baseMask.width=map.width;baseMask.height=map.height}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 c.fillStyle='#16344358';c.fillRect(0,0,w,h)
 c.globalCompositeOperation='destination-out';c.lineCap=c.lineJoin='round'
 c.lineWidth=2*3.6/UNIT*z;c.stroke(path);c.globalCompositeOperation='source-over'
 ctx.drawImage(baseMask,0,0,w,h)
}
const baseMask=document.createElement('canvas')
function drawTargets(occupied){
 const c=chapter()
 if(!c)return
 c.points.forEach((p,i)=>{
  const x=X(p.x),y=Y(p.y),r=targetRadius/meter*z
  if(x<-r||y<-r||x>w+r||y>h+r)return
  const met=link.ids[i]||editing?.ids.some(id=>dist(S.stops[id]||editing.newStops[id],p)*meter<=targetRadius)
  const ink=met?'#057762':'#b75a13'
  ctx.save();ctx.setLineDash([5,4]);circle(ctx,x,y,r,met?'#00a48614':'#ffae211a',ink,1.8);ctx.setLineDash([])
  circle(ctx,x,y,5,'white',ink,2)
  const len=p.name.length*13+34
  let u=x,v=y-33
  for(const [dx,dy] of [[0,-33],[0,34],[len/2+17,0],[-len/2-17,0]]){
   u=x+dx;v=y+dy
   if(!occupied.some(([ox,oy,a,b])=>Math.abs(u-ox)<a+len/2&&Math.abs(v-oy)<b+13))break
  }
  ctx.beginPath();ctx.roundRect(u-len/2,v-13,len,26,7);ctx.fillStyle=ink;ctx.fill()
  ctx.fillStyle='white';ctx.font='bold 12px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText('ABC'[i]+'  '+p.name,u,v)
  occupied.push([u,v,len/2+3,15]);ctx.restore()
 })
}
function snapTask(p,x,y){
 if(!chapter())return null
 return chapter().points.find(t=>dist(t,p)*z<Math.min(19,targetRadius/meter*z+5)||Math.abs(x-X(t.x))<t.name.length*6+13&&Math.abs(y-Y(t.y)+33)<13)
}
function complete(){
 if(!chapter()||!progress().done)return
 const c=chapter(),served=S.served
 S.money+=c.prize;S.stage++;S.served=0
 link=routeCheck();if(link)link.extra=requirement()
 save();checkpoint();list()
 modal(chapter()?'任务完成 · '+c.title:'全城贯通','<div class="award">'+icon('cup')+'<h2>+'+c.prize+' 亿元</h2><p>完成 '+served+' 人次通勤 · 已解锁'+c.reward+'</p></div><p>'+(chapter()?'下一站 · '+chapter().district+'<br>'+chapter().story:'八项挑战全部完成。你的线网、资金和客流都会保留。')+'</p>'+button('nextChapter',chapter()?'进入下一章':'继续自由建设','primary'))
 $('exit').hidden=true
 $('nextChapter').onclick=()=>{dlg.close();focusMission()}
}
function storageGet(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
const slot=career=>career?'dgmetro5-challenge':'dgmetro5-sandbox'
function migrate(){
 for(const suffix of ['challenge','sandbox','check']){
  const prior=storageGet('dgmetro4-'+suffix)
  if(prior&&!storageGet('dgmetro5-'+suffix))try{localStorage.setItem('dgmetro5-'+suffix,JSON.stringify(prior))}catch{}
 }
}
function checkpoint(){
 try{localStorage.setItem('dgmetro5-check',localStorage.getItem(SAVEKEY))}catch{toast('无法保存本章起点')}
}
function loadState(data){
 S={...blankState(),...data}
 if(S.era)restoreEra(S.era)
 for(const l of S.lines)if(l.ring)l.ring=l.ring.map(pair=>pair.map(dir=>Float32Array.from(dir)))
 rebuild()
}
function enter(career,data){
 dlg.close()
 SAVEKEY=slot(career);saving=true;$('unsaved').hidden=true
 if(data)loadState(data)
 else if(career){
  S={...blankState(),career:true,stage:0,served:0,money:55,minute:450}
  rebuild();checkpoint()
 }else{S=blankState();fresh(true)}
 list();pace(1);focusMission()
 $('notice').hidden=true
}
function menu(){
 if(SAVEKEY)save()
 const campaign=storageGet(slot(true)),sandbox=storageGet(slot(false))
 const svg=$('scene').querySelector('svg').outerHTML.replaceAll('id="','id="hero').replaceAll('url(#','url(#hero').replaceAll('href="#','href="#hero')
 dlg.innerHTML='<div class="poster">'+svg+'<div><small>DONGGUAN　/　V7.0</small><h1>轨道都市</h1><b>东莞 · 年代经营</b></div></div>'+
 '<div class="modes"><button class="mode eraStart" id="era"><b>07</b><span class="grow"><b>年代经营</b><small>2000 千禧起步　/　2015 从零建设　/　2017 接手 2 号线</small></span>'+icon('next')+'</button>'+(campaign?button('resume','继续挑战　·　'+(stages[campaign.stage]?.title||'全城贯通'),'primary'):'')+
 '<button class="mode" id="career">'+icon('cup')+'<span class="grow"><b>新建城市挑战</b><small>从南城出发，完成 8 章通勤任务，解锁镇街与设施</small></span>'+icon('next')+'</button>'+
 '<button class="mode" id="sandbox">'+icon('route')+'<span class="grow"><b>'+(sandbox?'继续':'进入')+'自由沙盒</b><small>全图开放，可用示范线、空白开局及无限资金</small></span>'+icon('next')+'</button>'+
 '<p>各模式与年代分别自动存档　·　'+(small?'双指缩放，单指拖动':'空格暂停，滚轮缩放')+'</p></div>'
 if(!dlg.open)dlg.showModal()
 $('era').onclick=chooseEra
 $('career').onclick=()=>{
  if(!campaign)return enter(true)
  modal('重新开始挑战？','<p>现有挑战存档会被替换，自由沙盒不受影响。</p>'+button('restart','确认重新开始','primary'))
  $('restart').onclick=()=>enter(true);$('exit').onclick=menu
 }
 if(campaign)$('resume').onclick=()=>enter(true,campaign)
 $('sandbox').onclick=()=>{enter(false,sandbox);if(!sandbox)prologue()}
}
function gameSettings(){
 const ck=S.career&&chapter()&&storageGet('dgmetro5-check')
 if(S.career||S.era){
  $('free').parentNode.remove()
  $('blank').parentNode.remove()
 }
 dlg.insertAdjacentHTML('beforeend','<div class="row">'+(ck?button('retry','重试本章','secondary grow'):'')+button('mainMenu','保存并返回主菜单','primary grow')+'</div>')
 $('mainMenu').onclick=menu
 if(ck)$('retry').onclick=()=>{
  modal('回到本章起点？','<p>本章内的建设将撤销，之前完成的任务会保留。</p>'+button('confirmRetry','重新挑战','primary'))
  $('confirmRetry').onclick=()=>enter(true,ck)
 }
}

async function mapData(name){
 let bytes
 if($(name))bytes=Uint8Array.from(atob($(name).textContent),ch=>ch.charCodeAt(0))
 else{
  const r=await fetch(name+'.gz')
  if(!r.ok)throw Error('地图下载失败，请刷新重试')
  bytes=new Uint8Array(await r.arrayBuffer())
 }
 $('notice').textContent='正在解压地图与用地…'
 const blob=new Blob([bytes])
 return bytes[0]===31?new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(await blob.text())
}
function cityState(){
 return {fare:1,rating:75,age:0,seq:0,incident:null,request:null,log:[],carKm:0,stationCost:0,dispatch:0,perLine:[]}
}
const fmtCash=v=>(v/1e4).toFixed(2)+' 万'
const timeOf=m=>[Math.floor(m/60)%24,m%60].map(x=>String(x).padStart(2,'0')).join(':')
function accounts(){
 const c=S.city,opCost=c.carKm*COST_CARKM+c.stationCost+c.dispatch
 const subsidy=S.stat.board*SUBSIDY
 const grant=SID.length?GRANT*clamp((c.rating-35)/40,.25,1.5):0
 return {opCost,carKm:c.carKm,subsidy,grant,net:S.stat.rev+subsidy-opCost}
}
function boosted(i){
 const e=S.city.incident
 return e&&e.li===i&&e.boost&&S.minute<e.end
}
function lineAccount(i){return S.city.perLine[i]??={rides:0,rev:0,cost:0}}
function cityLog(text,points){
 const c=S.city
 c.rating=clamp(c.rating+points,0,100)
 c.log.unshift({text,points,day:S.day,when:timeOf(S.minute)})
 c.log.length=Math.min(12,c.log.length)
 toast(text+(points?' · 口碑 '+(points>0?'+':'')+points:''))
}
function cityMinute(t,slot){
 const c=S.city
 c.age++
 const stations=new Map()
 for(const l of S.lines)for(const id of l.stops)stations.set(id,(stations.get(id)||0)+1)
 c.stationCost+=SID.length*COST_ST_DAY/OP_MIN
 S.lines.forEach((l,i)=>{
  const km=120/l.headway*lenOf(l)*l.cars
  c.carKm+=km
  lineAccount(i).cost+=km*COST_CARKM+l.stops.reduce((s,id)=>s+COST_ST_DAY/OP_MIN/stations.get(id),0)
 })
 if(!c.incident&&c.age%225===12&&t<1350){
  const li=c.seq%S.lines.length,l=S.lines[li],kind=c.seq%4
  const from=l.stops[kind%2?l.stops.length-1:0],to=l.stops[kind%2?0:l.stops.length-1]
  const name=['园区集中换班','露天音乐节散场','暴雨通勤','展会闭馆'][kind]
  c.incident={name,li,from,to,end:S.minute+60,boost:false,total:0,carried:0,batches:[8,10,7,9][kind]}
  c.seq++
  if(!warming)cityLog(S.stops[from].name+' · '+name,0)
 }
 const e=c.incident
 if(e){
  if(S.minute>=e.end){
   const ok=e.carried>=e.total*.94
   c.incident=null
   cityLog(e.name+'结束，运走 '+nf(e.carried)+' 人次',ok?5:-6)
   dirty=true
  }else{
   const a=SIDX.get(e.from),b=SIDX.get(e.to),path=pathOf(a,b)
   if(path){
    for(let i=0;i<e.batches;i++){
     e.total+=TRIP_UNIT
     if(boardTrip(path,fareOf(path.km),slot))e.carried+=TRIP_UNIT
    }
   }
  }
 }
 if(!c.request&&c.age%160===3&&t<1320){
  const choice=Math.floor(c.age/160),li=choice%S.lines.length
  const l=S.lines[li],sid=l.stops[Math.floor(l.stops.length/2)]
  let kind=choice%4
  if(kind===2&&S.stops[sid].exits.length>=3)kind=1
  c.request={li,sid,kind,end:S.minute+90,held:0}
  if(!warming)cityLog('收到来自'+S.stops[sid].name+'的乘客留言',0)
 }
 const r=c.request
 if(r){
  const l=S.lines[r.li]
  const ok=[l.headway<=240,c.fare<=.8,S.stops[r.sid].exits.length>=3,l.cars>=8][r.kind]
  r.held=ok?r.held+1:0
  if(r.held>=15||S.minute>=r.end){
   const done=r.held>=15
   c.request=null
   cityLog(S.stops[r.sid].name+(done?' · 乘客诉求已解决':' · 乘客诉求已过期'),done?4:-3)
  }
 }
 if(c.age%60===0){
  if(c.fare>1)c.rating=Math.max(0,c.rating-2)
  if(c.fare<1)c.rating=Math.min(100,c.rating+1)
  if(maxLoad()>1)c.rating=Math.max(0,c.rating-1)
 }
}
let warming=false
function dispatchExtra(){
 const e=S.city.incident
 if(!e||e.boost)return
 e.boost=true;S.city.dispatch+=120000;lineAccount(e.li).cost+=120000
 computeSegLoad();save();update();operations()
}
function updateCity(){
 const btn=$('opsCenter')
 if(!btn)return
 const c=S.city
 const n=Number(!!c.request)+Number(!!c.incident)
 btn.classList.toggle('busy',!!n)
 $('opsCount').textContent=n||c.rating
 $('opsText').textContent=n?'城市消息':'经营'
}
function cityFeed(){
 const c=S.city,r=c.request,e=c.incident
 let html=''
 if(e){
  const capacity=Math.round(trainCap(e.li)*60/S.lines[e.li].headway)
  html+='<section class="cityEvent"><div class="row between"><b>'+e.name+'</b><small>至 '+timeOf(e.end)+'</small></div><p>'+esc(S.stops[e.from].name)+' → '+esc(S.stops[e.to].name)+' · 每分钟新增 '+e.batches*TRIP_UNIT+' 人次</p><p>'+esc(lineTitle(e.li))+' 每分钟可运送约 '+capacity+' 人，和日常通勤共用。</p>'+
  '<p>已送达 '+nf(e.carried)+' / '+nf(e.total)+' 人次。结束时运走 94% 可获得 5 点口碑，否则扣 6 点。</p>'+
  (e.boost?'<b>加班车运行中 · 运力提升 50%</b>':button('boost','加开班车 · 12 万元','primary'))+'</section>'
 }
 if(r){
  const say=['“上班等车太久了，能不能四分钟一班？”','“每天来回坐车，能给通勤族打八折吗？”','“出站绕路很远，希望再开一个站口。”','“高峰太挤了，能换成八节车厢吗？”'][r.kind]
  html+='<section class="mail"><div class="row between"><b>'+esc(S.stops[r.sid].name)+' · 乘客来信</b><small>至 '+timeOf(r.end)+'</small></div><p>'+say+'</p><p>连续满足 '+r.held+' / 15 分钟 · 口碑 +4，过期 −3</p>'+button('reply',['调整发车间隔','查看票价','增设出入口','调整列车编组'][r.kind],'secondary full')+'</section>'
 }
 return html||'<p class="advice">暂时没有待办。运营后会收到沿线居民的来信，活动散场或天气变化也会带来额外客流。</p>'
}
function operations(tab='news'){
 if(S.era)return ledger6()
 const c=S.city,a=accounts()
 let body='<div class="summary">'+stat('城市口碑',c.rating+' / 100')+stat('今日票款',fmtCash(S.stat.rev))+stat('运营净额',fmtCash(a.net))+'</div>'+
 '<div class="switch">'+[['news','城市动态'],['fares','票价'],['ledger','收支']].map(([id,t])=>'<button class="'+(tab===id?'chosen':'')+'" data-tab="'+id+'">'+t+'</button>').join('')+'</div>'
 if(tab==='news')body+=cityFeed()+'<h3>近期反馈</h3>'+c.log.slice(0,5).map(v=>'<p class="record">第 '+v.day+' 天 '+v.when+'　'+esc(v.text)+(v.points?'　'+(v.points>0?'+':'')+v.points:'')+'</p>').join('')
 if(tab==='fares')body+='<p>全网票价按里程计算，调整后对下一批乘客生效。</p>'+
 [[.8,'通勤优惠','吸引更多乘客，每运营一小时口碑 +1'],[1,'标准票价','按距离计价，3 公里内 2 元'],[1.25,'高价运营','单次收入增加，每运营一小时口碑 −2']].map(([f,n,t])=>'<button class="tariff '+(c.fare===f?'selected':'')+'" data-fare="'+f+'"><span class="grow"><b>'+n+'</b><small>'+t+'</small></span><strong>'+Math.round(f*100)+'%</strong></button>').join('')+
 '<div class="summary">'+[3,10,24].map(d=>stat(d+' 公里',fareOf(d).toFixed(2)+' 元')).join('')+'</div><p>乘客会比较票价、行程耗时和城市口碑，决定是否乘车。高峰折扣也可能加剧拥挤。</p>'
 if(tab==='ledger')body+='<h3>今日累计 · 万元</h3>'+[['票款',S.stat.rev],['客运补贴',a.subsidy],['列车运行',-a.carKm*COST_CARKM],['车站维护',-c.stationCost],['临时加班车',-c.dispatch],['运营净额',a.net]].map(([n,v])=>'<div class="ledger"><span>'+n+'</span><b class="'+(v<0?'danger':'')+'">'+(v>0?'+':'')+(v/1e4).toFixed(2)+'</b></div>').join('')+
 '<p>午夜按运营净额结算，不发放固定日拨款。建设支出在施工时直接扣除。</p>'+button('history','查看昨日结算与 30 天走势','secondary full')
 modal('运营中心',body+'<p class="dim">查看期间时间暂停。关闭后按原速度继续。</p>')
 for(const b of dlg.querySelectorAll('[data-tab]'))b.onclick=()=>operations(b.dataset.tab)
 for(const b of dlg.querySelectorAll('[data-fare]'))b.onclick=()=>{c.fare=+b.dataset.fare;save();operations('fares')}
 if($('boost'))$('boost').onclick=dispatchExtra
 if($('history'))$('history').onclick=()=>{dlg.close();report()}
 if($('reply'))$('reply').onclick=()=>{
  const r=c.request
  if(r.kind===1)return operations('fares')
  if(editing||exitMode){dlg.close();toast('请先完成或取消当前建设，再处理来信');return}
  dlg.close();list()
  if(r.kind===2)station(r.sid,'entrances');else details(r.li)
 }
}
function lineReport(i){
 const a=lineAccount(i)
 modal(esc(lineTitle(i))+' · 今日经营','<div class="summary">'+stat('上车人次',nf(a.rides))+stat('分摊票款',fmtCash(a.rev))+stat('运行成本',fmtCash(a.cost))+'</div><p>换乘行程的票款按乘车区段数均分，共用车站的维护费由停靠线路平摊。</p><p>不计客运补贴，票款减成本为 '+fmtCash(a.rev-a.cost)+'元。</p>')
}
function bindCity(){
 $('tools').insertAdjacentHTML('afterbegin','<button id="opsCenter" class="box" title="运营中心"><span id="opsText">经营</span><b id="opsCount"></b></button>')
 $('opsCenter').onclick=()=>operations()
}
function fitPhone(pts,isTask){
 const minX=Math.min(...pts.map(p=>p.x)),minY=Math.min(...pts.map(p=>p.y))
 const dx=Math.max(...pts.map(p=>p.x))-minX,dy=Math.max(...pts.map(p=>p.y))-minY
 // 年代面板多一排调度按钮，留足终点站与底栏的距离。
 const left=45,right=74,top=S.era?68:105,bottom=S.era?Math.min(h*.44,345)+(gmSigned()?46:15):Math.min(h*.45,358)+36
 z=Math.min(isTask?.32:.2,(w-left-right)/(dx+500),Math.max(80,h-top-bottom)/(dy+500))
 cx=minX+dx/2+(right-left)/2/z;cy=minY+dy/2+(bottom-top)/2/z
 clampView()
}

/* ================= 建设 ================= */
function build(i){
  area=active=pick=null
  const l=i==null?null:S.lines[i]
  editing={i:i==null?S.lines.length:i,extend:!!l,
    color:l?l.color:nextColor(),side:'auto',added:[],
    ids:[],newStops:{},headway:300,cars:6}
  planner()
  map.style.cursor='crosshair'
}
function planner(){
  const e=editing
  if(!e)return
  if(e.extend)selectEnd(e)
  const r=route(e.ids),n=e.ids.length
  e.cost=S.era?estimate6(e,r):Math.round((r.len*COST_KM+Object.keys(e.newStops).length*COST_ST)*10)/10
  const last=r.pts[r.pts.length-1]
  const lack=!S.era&&!S.free&&e.cost>S.money
  const tips=!n?'点击地图放置起点，点已有车站可直接换乘。':n===1?'再点一处添加下一站，两站即可通车。':'继续加站，或确认开通。'
  content((e.extend?'延伸 ':'新建 ')+lineNumber(e.i)+' 号线',
    (e.extend?endSwitch(e):palette(e.color))+
    '<p>'+(S.era?'选站后预览预算，开工后按月施工。':e.extend?(n>1?'继续加站，或确认延伸。':'在地图上点选第一座新站。'):tips)+'</p>'+
    '<div class="summary">'+stat('站点',n)+stat('长度 km',r.len.toFixed(1))+stat('造价 亿',e.cost.toFixed(1))+'</div>'+
    (last?'<div class="row between"><b>'+esc(last.name)+'</b><span class="dim">人口覆盖 '+shortNum(projectedCoverage(last).pop)+'</span></div>':'')+
    '<div class="row">'+button('undo',icon('undo')+' 撤销','secondary')+button('open',S.era?'预览开工':lack?'资金不足':'开通运营','primary grow')+'</div>')
  $('undo').disabled=e.extend?!e.added.length:!n
  $('undo').onclick=undo
  $('open').disabled=n<2||lack
  $('open').onclick=()=>{
    if(n<2)return
    if(S.era)return preview6(e)
    if(!S.free&&e.cost>S.money)return
    Object.assign(S.stops,e.newStops)
    if(e.extend)joinExtension(e)
    else S.lines.push({color:e.color,stops:e.ids,headway:e.headway,cars:e.cars})
    if(!S.free)S.money-=e.cost
    editing=null
    const rise=mallLinks()
    rebuild();save();list();focusMission()
    if(S.mall){sound7('open');modal('新段通车','<p data-hold>'+ (rise||'新线路开始载客。')+'</p>')}
    toast((e.i+1)+' 号线已'+(e.extend?'延伸':'开通')+' · '+r.len.toFixed(1)+' km')
  }
  if(!e.extend)bindColors(e.i,c=>{e.color=c;dirty=true})
  else document.querySelectorAll('[data-end]').forEach(b=>b.onclick=()=>{e.side=b.dataset.end;planner()})
  $('mission').hidden=true
}
function undo(){
  if(!editing||$('undo').disabled)return
  const id=(editing.extend?editing.added:editing.ids).pop()
  delete editing.newStops[id]
  planner();dirty=true
}
function addPoint(p,id){
  const e=editing
  if(!e)return
  if(!inZone(id?S.stops[id]||e.newStops[id]:p))return toast('该区域尚未开放，请在亮色走廊内设站')
  if(id&&(e.ids.includes(id)||(S.lines[e.i]&&S.lines[e.i].stops.includes(id))))return toast('这条线已设有该站')
  if(!id){
    const all=[...Object.values(S.stops),...Object.values(e.newStops)]
    if(all.some(a=>dist(a,p)*UNIT<.4))return toast('站距过近，请放大地图')
    let best=Infinity,name='新站'
    for(const a of PLACES){
      if(a.type==='lake'||a.type==='bay'||a.type==='strait')continue
      const d=dist(p,a)
      if(d<best){best=d;name=a.name.replace(/(街道|社区)$/,'')}
    }
    if(chapter())name=nearest(p,chapter().points,targetRadius)?.name||name
    let base=name,k=2
    const used=new Set([...Object.values(S.stops),...Object.values(e.newStops)].map(a=>a.name))
    while(used.has(name))name=base+(k++)
    id=Math.round(p.x)+'_'+Math.round(p.y)
    e.newStops[id]={x:Math.round(p.x),y:Math.round(p.y),name,exits:defaultExits(p),din:0,dout:0,dtr:0,wait:0}
  }
  if(e.extend)e.added.push(id);else e.ids.push(id)
  planner();dirty=true
}
function route(ids){
  const pts=ids.map(i=>S.stops[i]||editing.newStops[i])
  const ds=[0]
  for(let i=1;i<pts.length;i++)ds.push(ds[i-1]+dist(pts[i-1],pts[i])*UNIT)
  return {pts,ds,len:ds[ds.length-1]||0}
}

/* ================= 日报 ================= */
function report(only){
  const h=S.last||{board:0,rev:0,sub:0,opCost:0,dep:0,profit:0,carKm:0,stn:0,left:0,maxLoad:0,transfer:0,ride:0}
  const profitOp=h.rev+h.sub+(h.mall||0)-h.opCost
  let body=h.mall?row6('商场租金',fmtCash(h.mall)):''
  if(only!=null){
    const l=S.lines[only]
    body+='<div class="summary">'+stat('线路',(only+1)+' 号')+stat('里程',lenOf(l).toFixed(1))+'</div>'
  }
  body+='<div class="summary">'+stat('客运量',shortNum(h.board))+stat('票款 万元',(h.rev/1e4).toFixed(1))+stat('补贴 万元',(h.sub/1e4).toFixed(1))+'</div>'+
    '<div class="summary">'+stat('车公里',shortNum(h.carKm))+stat('运营成本 万元',(h.opCost/1e4).toFixed(1))+stat('运营盈亏 万元',((profitOp/1e4)).toFixed(1))+'</div>'+
    '<div class="summary">'+stat('折旧 万元/日',(h.dep/1e4).toFixed(1))+stat('账面净利 万元',(h.profit/1e4).toFixed(1))+stat('最高断面',pct(h.maxLoad)+'%')+'</div>'+
    '<div class="summary">'+stat('换乘量',shortNum(h.transfer))+stat('平均乘车 min',h.board?(h.ride/h.board).toFixed(1):'0')+stat('滞留人次',shortNum(h.left))+'</div>'+
    '<div class="boxHead" style="padding:0"><h3>近 30 天客运量</h3></div>'+
    spark(S.hist.map(d=>d.board))
  content('昨日结算 <span class="dim">'+(S.last?'第 '+(S.day-1)+' 天':'尚未结算')+'</span>',body)
  $('mission').hidden=true
}
function spark(arr){
  if(!arr.length) return '<p>还没有完整一天的数据。</p>'
  const mx=Math.max(1,...arr)
  const bars=arr.map(v=>'<i style="height:'+clamp(v/mx*100,3,100)+'%"></i>').join('')
  return '<div class="sect">'+bars+'</div><div class="row between"><small class="dim">30 天前</small><small class="dim">今天</small></div>'
}

/* ================= 图例 ================= */
function legend(){
  const rows=CLS_NAME.map((n,i)=>{
    if(i===RURAL) return ''
    const c=CLS_RGB[i]
    return '<div class="row"><span style="width:18px;height:18px;border-radius:5px;background:rgb('+c.join(',')+')"></span><b>'+n+'</b><small class="dim grow" style="text-align:right">'+CLS_TIP[i]+'</small></div>'
  }).join('')
  const total=[0,0,0,0,0,0,0],n=cls.length
  for(let i=0;i<n;i++) total[cls[i]]++
  const shares=CLS_NAME.map((_,i)=>total[i]/n)
  modal('土地利用图例',
    '<p>功能区按建成区形态、路网密度与设施分布估算，不是官方规划图。人口与岗位按此推算，所以整张客流图都建立在这层判断上。</p>'+
    rows+
    '<hr>'+
    '<div class="row between"><small class="dim">居住 '+pct(shares[1])+'%</small><small class="dim">商业 '+pct(shares[2])+'%</small><small class="dim">工业 '+pct(shares[3])+'%</small><small class="dim">教育 '+pct(shares[4])+'%</small></div>')
}

/* ================= 设置 / 帮助 ================= */
function modal(title,html){
  dlg.innerHTML='<div class="boxHead"><h2>'+title+'</h2>'+button('exit',icon('close'),'icon')+'</div>'+html
  $('exit').onclick=()=>dlg.close()
  dlg.scrollTop=0
  $('exit').setAttribute('aria-label','关闭')
  if(!dlg.open)dlg.showModal()
  guide7();$('pausedLabel').hidden=!paused&&!blocked7()
}
function settings(){
  modal('游戏设置',
    '<label class="row between">无限建设资金<input type="checkbox" id="free" '+(S.free?'checked':'')+'></label>'+
    '<label class="row between">显示土地利用<input type="checkbox" id="landv" '+(showLand?'checked':'')+'></label>'+button('landkey','查看用地图例','secondary full')+
    '<p>'+(saving?'进度自动保存在当前浏览器。':'当前浏览器禁用了本地存储，进度不会保留。')+'</p>'+
    '<hr><div class="row">'+button('blank','空白开局','secondary grow')+button('preset','示例线路','secondary grow')+'</div>')
  dlg.insertAdjacentHTML('beforeend','<label class="row between">音效和震动<input type="checkbox" id="sound7" '+(feedback7?'checked':'')+'></label>')
  $('sound7').onchange=()=>{feedback7=$('sound7').checked;try{localStorage.setItem('dgmetro-feedback',JSON.stringify(feedback7))}catch{}}
  $('free').onchange=()=>{S.free=$('free').checked;save();update();if(editing)planner();else if(pick&&!exitMode)station(pick,stationTab)}
  $('landv').onchange=()=>$('legendBtn').click()
  $('landkey').onclick=legend
  gameSettings()
  if(S.career||S.era)return
  for(const id of ['blank','preset'])$(id).onclick=()=>{
    modal('确认重新开局？','<p>当前进度会被覆盖。</p>'+button('yes','确认重新开局','primary'))
    $('yes').onclick=()=>{const f=S.free;dlg.close();fresh(id==='preset');S.free=f;pace(1);list();home();prologue()}
  }
}
function help(){
  if(S.era)return modal('年代经营怎么玩',
    '<p><b>先签约，再建设</b><br>打开政府项目。选本期终点，按推荐布站或自选走向，预览并确认开工。自行新建的线路可用于验收，无法追领补助。</p>'+
    '<p><b>按月推进</b><br>开局暂停，点击播放或直接推进至下一段完工。分段通车后回到原项目继续施工。施工中的橙色虚线暂不载客。</p>'+
    '<p><b>看收支和客流</b><br>在月报调整票价或贷款。点击线路调整车厢数和发车间隔。点击车站加建接驳场或快速闸机，吸引更多乘客。</p>'+
    '<p><b>托管和物业</b><br>主面板可让系统按客流调整班次和编组。点车站选择投资物业，建成后次月开始收租。推进到下一事件可等待通车、项目提醒或物业竣工。</p>'+
    '<p>本期合规支出未用完的专项款只能抵扣同一项目。验收时收回剩余专项款。贷款按月付息。</p>')
  modal('怎么玩',
    '<p><b>城市挑战</b><br>在亮色区域建设。让三个目标圈各有一座车站，并让 A 经 B 到 C 的用时达标。通勤客会在运营时间自动乘车，可用 30× 加速。点击奖励开放下一片区。预算不足时从设置重试本章。</p>'+
    '<p>点地图查看 500 至 1200 米范围内的模拟人口、岗位与步行覆盖。放大后可见道路、建筑和设施，标注完整度因地区而异。选中车站可预览新出入口，或改造站内设施。</p>'+
    '<p><b>第一步 · 画线</b><br>点「新建线路」，在地图上依次点击设站，点已有车站会自动形成换乘。两站即可通车。</p>'+
    '<p><b>第二步 · 看出断面</b><br>线路详情里的柱状图是每个区间的满载率。超过 100% 变红，说明这一段运力不够，乘客上不去，开始滞留。</p>'+
    '<p><b>第三步 · 调运力</b><br>缩短发车间隔、加大编组都能提升运力，但车公里成本同步上涨。赶在亏损扩大和断面爆红之间找平衡。</p>'+
    '<p><b>第四步 · 修出入口</b><br>车站详情里可以增设出入口。步行覆盖被快速路和河流切断的地方，多开一个口往往比修新站划算。</p>'+
    '<p>快捷键：空格暂停，Z 撤销，Esc 返回。</p>')
}
/* ================= 视图 ================= */
const X=x=>w/2+(x-cx)*z,Y=y=>h/2+(y-cy)*z
const position=(x,y)=>({x:Math.round(cx+(x-w/2)/z),y:Math.round(cy+(y-h/2)/z)})

function resize(){
  w=map.parentNode.clientWidth;h=map.parentNode.clientHeight
  small=w<=700
  dpr=Math.min(small?1.5:2,devicePixelRatio||1)
  for(const c of [base,map,front]){
    const pw=c===base?2*pad:0,ph=c===base?2*pad:0
    c.width=(w+pw)*dpr;c.height=(h+ph)*dpr
    c.style.width=w+'px';c.style.height=h+'px'
  }
  cachedZ=0;focusMission()
}
function clampView(){
  z=Math.max(w/XEXT,h/YEXT,Math.min(2.2,z))
  cx=Math.max(w/(2*z),Math.min(XEXT-w/(2*z),cx))
  const bottom=small&&gmSigned()&&!$('panel').hidden?$('panel').offsetHeight+12:0
  cy=Math.max(h/(2*z),Math.min(YEXT-h/(2*z)+bottom/z,cy))
  baseDirty=dirty=true
}
function focusPoint(p){
  cx=p.x-(small?0:145)/z
  cy=p.y+(small?Math.min(124,h*.16):0)/z
  clampView()
}
function fit(pts){
  if(!pts||!pts.length) pts=[{x:15448,y:11695},{x:32734,y:23297}]
  if(small)return fitPhone(pts,false)
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
  const x0=Math.min(...xs),y0=Math.min(...ys)
  const dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0
  const left=small?30:w<=1100?324:382,right=small?48:116,top=small?52:108,bottom=small?266:79
  z=Math.min(.28,(w-left-right)/Math.max(dx,2400),(h-top-bottom)/Math.max(dy,2200))
  cx=x0+dx/2-(left-right)/(2*z)
  cy=y0+dy/2-(top-bottom)/(2*z)
  clampView()
}
function home(){
  const pts=[]
  for(const l of S.lines) for(const id of l.stops) pts.push(S.stops[id])
  if(editing) for(const id of editing.ids) pts.push(S.stops[id]||editing.newStops[id])
  fit(pts.filter(Boolean))
}
function zoom(f,px,py){
  if(px===undefined){px=w/2;py=h/2}
  const p=position(px,py)
  z*=f;clampView()
  cx=p.x-(px-w/2)/z;cy=p.y-(py-h/2)/z
  clampView()
}

/* ================= 底图 ================= */
function background(){
  baseDirty=false
    if(z===cachedZ&&heat===cachedHeat&&showLand===cachedLand&&cachedDensity===densityFactor()&&Math.abs((cx-cachedX)*z)<pad&&Math.abs((cy-cachedY)*z)<pad) return
    cachedDensity=densityFactor()
  cachedX=cx;cachedY=cy;cachedZ=z;cachedHeat=heat;cachedLand=showLand
  g.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr)
  g.fillStyle=night?'#102339':'#f3f1e9';g.fillRect(-pad,-pad,w+pad*2,h+pad*2)
  const visible=TILES.filter(t=>X(t[0])<w+pad&&X(t[0]+4096)>-pad&&Y(t[1])<h+pad&&Y(t[1]+4096)>-pad)
  const fill=night?LIGHT.land:{city:'#eceae2',edu:'#edefe5',grass:'#e3efda',woods:'#d6e8d0',water:'#a9d6e8'}
  const roads=[['river','#a4d5e8',2],['rail','#c3c4bb',1],['street','#ffffff',1.1],['road','#ffffff',1.55],['main','#ffffff',2.3],['hw','#fff8ec',3.4]]
  const thin=Math.max(.52,Math.min(2.3,Math.pow(z/.055,.55)))/z
  // 第一遍：铺底色
  for(const t of visible){
    g.save();g.translate(X(t[0]),Y(t[1]));g.scale(z,z)
    g.beginPath();g.rect(-.5/z,-.5/z,4096+1/z,4096+1/z);g.clip()
    const p=t[2]
    for(const k in fill) if(p[k]){g.fillStyle=fill[k];g.fill(p[k])}
    g.restore()
  }
  // 第二遍：用地叠色（压在底色之上、路网之下）
  if(showLand&&z>.008){
    g.save();g.globalAlpha=.52;g.imageSmoothingEnabled=true
    g.drawImage(landCv,X(0),Y(0),XEXT*z,YEXT*z)
    g.restore()
  }
  if(z>.115)fineMap()
  // 第三遍：路网压在用地之上，保证街道始终看得见
  for(const t of visible){
    g.save();g.translate(X(t[0]),Y(t[1]));g.scale(z,z)
    g.beginPath();g.rect(-.5/z,-.5/z,4096+1/z,4096+1/z);g.clip()
    const p=t[2]
    for(const [k,c,width] of roads) if(p[k]){
      if(k==='main'||k==='hw'||k==='road'){
        g.strokeStyle=night?'#182b40':'#e4e7dd'
        g.lineWidth=(width*thin)*1.5+.6/z
        g.stroke(p[k])
      }
      g.strokeStyle=night?LIGHT.roads[k]:c
      g.lineWidth=width*thin
      g.stroke(p[k])
    }
    g.restore()
  }
  if(heat){
    g.fillStyle=night?'#08162355':'#fbfbf860';g.fillRect(-pad,-pad,w+pad*2,h+pad*2)
    for(const o of ORG){
      const x=X(o.x),y=Y(o.y),r=z*1500
      if(x<-r-pad||y<-r-pad||x>w+r+pad||y>h+r+pad)continue
      const a=g.createRadialGradient(x,y,0,x,y,r)
      const k=clamp(o.pop*densityFactor()/(1.6e4),.12,1)
      a.addColorStop(0,'rgba(241,76,29,'+(.5*k)+')')
      a.addColorStop(.55,'rgba(255,172,42,'+(.32*k)+')')
      a.addColorStop(1,'#ffda5400')
      g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
    }
  }
  const d=[.05,.1,.2,.5,1,2,5,10,20].find(v=>v/UNIT*z>50)||20
  $('scale').textContent=d<1?d*1000+' m':d+' km'
  $('scale').style.width=(d/UNIT*z)+'px'
}

/* ================= 线网绘制 ================= */
function linePath(c,l,dash){
  c.beginPath()
  let first=true
  for(const p of l.pts){ if(first){c.moveTo(X(p.x),Y(p.y));first=false}else c.lineTo(X(p.x),Y(p.y)) }
  c.lineJoin=c.lineCap='round'
  if(dash)c.setLineDash([10,6])
  if(night)litTrack(c,l.color)
  else{c.lineWidth=10;c.strokeStyle='#ffffff';c.stroke()}
  c.lineWidth=6.6;c.strokeStyle=l.color;c.stroke()
  if(night){c.lineWidth=2;c.strokeStyle='#fff6d870';c.stroke()}
  c.setLineDash([])
}
function circle(c,x,y,r,fill,edge,width){
  c.beginPath();c.arc(x,y,r,0,6.2832)
  c.fillStyle=fill;c.fill()
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function draw(){
  dirty=false
  if(baseDirty)background()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,map.width,map.height)
  // 设备像素 1:1 拷贝，避免在 125%/150%/200% 缩放的屏幕上只画出左上角一块
  ctx.drawImage(base,Math.round((pad+(cx-cachedX)*z)*dpr),Math.round((pad+(cy-cachedY)*z)*dpr),map.width,map.height,0,0,map.width,map.height)
  ctx.setTransform(dpr,0,0,dpr,0,0)

  drawZones();drawStudy()
  if(S.era)draw6()
  const segs=S.lines.map(l=>({pts:l.stops.map(id=>S.stops[id]),color:l.color}))
  segs.forEach((l,i)=>{ctx.globalAlpha=active!==null&&active!==i?.3:1;linePath(ctx,l)})
  ctx.globalAlpha=1
  if(editing){
    const r=route(editing.ids)
    if(r.pts.length>1)linePath(ctx,{pts:r.pts,color:editing.color},true)
  }

  // 选中车站的步行覆盖
  if(pick&&covList[pick]&&z>.014){
    ctx.save()
    ctx.fillStyle='rgba(19,130,111,.16)'
    for(const c of covList[pick]){
      const x=X((c%GW)*CELL),y=Y(((c/GW)|0)*CELL)
      if(x<-20||y<-20||x>w+20||y>h+20)continue
      ctx.fillRect(x,y,CELL*z+1,CELL*z+1)
    }
    ctx.restore()
  }

  const occupied=[]
  drawTargets(occupied)
  const avail=(x,y,a,b,p)=>(x>a&&y>b&&x<w-a&&y<h-b&&!occupied.some(o=>Math.abs(o[0]-x)<a+o[2]+(p||2)&&Math.abs(o[1]-y)<b+o[3]+(p||2)))
  const label=(t,x,y,size,color,weight)=>{
    ctx.font=(weight||600)+' '+size+'px "Microsoft YaHei",sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.strokeStyle=night?'#0b192b':'#fffefa';ctx.lineWidth=3.4;ctx.lineJoin='round'
    ctx.strokeText(t,x,y)
    ctx.fillStyle=night?(weight===700?color==='#41564e'?'#b4d9ec':'#fff7df':color==='#397e9f'?'#70bbef':'#b2c6d6'):color||'#283945';ctx.fillText(t,x,y)
    occupied.push([x,y,t.length*size/2,size/2])
  }

  stopHits=[]
  const all=Object.assign({},S.stops,editing?editing.newStops:{})
  for(const id in all){
    const p=all[id]
    const x=X(p.x),y=Y(p.y)
    if(x<-20||x>w+20||y<-20||y>h+20)continue
    const via=S.lines.map((l,i)=>l.stops.includes(id)?i:-1).filter(i=>i>=0)
    if(editing&&editing.ids.includes(id)&&!via.includes(editing.i))via.push(editing.i)
    const transfer=via.length>1
    const r=transfer?9:z<.032?4.6:6.4
    const c=S.lines[via[0]]?.color||editing?.color||COLORS[0]
    if(night)litStop(ctx,x,y,r,c)
    circle(ctx,x,y,r+1.8,'white')
    circle(ctx,x,y,r,'white',transfer?'#1d3440':c,transfer?3.5:3)
    if(transfer)circle(ctx,x,y,3,'#1d3440')
    // 站台滞留告警
    if((p.wait||0)>150){
      const k=clamp(p.wait/1200,.25,1)
      ctx.beginPath();ctx.arc(x,y,r+6,0,6.2832)
      ctx.fillStyle='rgba(224,75,62,'+(.10+.22*k)+')';ctx.fill()
      ctx.strokeStyle='rgba(224,75,62,'+(.5+.5*k)+')';ctx.lineWidth=1.6;ctx.stroke()
    }
    // 出入口
    if(z>.075&&p.exits){
      p.exits.forEach((e,k)=>{
        const ex=X(e.x),ey=Y(e.y)
        occupied.push([ex,ey,9,9]);circle(ctx,ex,ey,5.4,'#ffffff','#415c66',1.4)
        ctx.fillStyle='#415c66';ctx.font='bold 8px Arial'
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillText(String.fromCharCode(65+k),ex,ey+.5)
      })
    }
    if(id===pick)circle(ctx,x,y,r+9,c+'33',c,1.6)
    occupied.push([x,y,r,r])
    stopHits.push({x,y,id,p,via})
  }

  if(exitPoint)circle(ctx,X(exitPoint.x),Y(exitPoint.y),8,'#f3ac38','#fff',2)
  for(const seg of segs)for(let i=1;i<seg.pts.length;i++){
    const a=seg.pts[i-1],b=seg.pts[i],steps=Math.ceil(dist(a,b)*z/12)
    for(let j=1;j<steps;j++){
      const x=X(a.x+(b.x-a.x)*j/steps),y=Y(a.y+(b.y-a.y)*j/steps)
      if(x>0&&x<w&&y>0&&y<h)occupied.push([x,y,5,5])
    }
  }
  // 站名
  for(const s of stopHits.slice().sort((a,b)=>b.via.length-a.via.length)){
    const size=z<.04?11:13
    const a=size*s.p.name.length/2
    const opts=s.via[0]===1?[[1,0],[-1,0],[0,-1],[0,1]]:[[0,-1],[0,1],[1,0],[-1,0]]
    for(const [dx,dy] of opts.concat([[1,-1],[1,1],[-1,-1],[-1,1]])){
      const u=s.x+dx*(a+(dy?9:16)),v=s.y+dy*21
      if(!avail(u,v,a,8))continue
      label(s.p.name,u,v,size,s.id===pick?'#087863':'#1a3441',700)
      break
    }
  }
  mapLabels=[]
  // 地名：镇街带人口与主导功能
  const names=new Set(Object.values(all).map(p=>p.name))
  const wan=v=>v>=1e4?(Math.round(v/1e3)/10)+'万':Math.round(v)
  for(const t of TOWNS){
    if(names.has(t.name))continue
    const x=X(t.x),y=Y(t.y)
    if(x<-40||x>w+40||y<-20||y>h+20)continue
    const big=t.pop>150000
    if(z<(big?.028:.042))continue
    const size=z>.05?(big?17:14):(big?14:12)
    const sub=CLS_NAME[t.cls]+' · 约'+wan(t.pop*densityFactor())
    const a=Math.max(size*t.name.length/2,sub.length*(size-4)/2)
    if(!avail(x,y,a,15,8))continue
    label(t.name,x,y-size*.42,size,'#41564e',700)
    if(z>.036){
      ctx.font='500 '+(size-4)+'px "Microsoft YaHei",sans-serif'
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.strokeStyle=night?'#0a1825':'#fffefa';ctx.lineWidth=3.2;ctx.lineJoin='round'
      ctx.strokeText(sub,x,y+size*.82)
      ctx.fillStyle=night?'#e3bc83':'#8a6a3c';ctx.fillText(sub,x,y+size*.82)
    }
    mapLabels.push({p:t,x,y,w:a});names.add(t.name)
  }
  for(const p of PLACES){
    const x=X(p.x),y=Y(p.y)
    if(x<0||x>w||y<0||y>h||names.has(p.name))continue
    const water=p.type==='lake'||p.type==='bay'||p.type==='strait'
    const rail=p.type==='subway'||p.type==='station'
    if(!water&&!rail&&(!['village','hamlet','town','suburb'].includes(p.type)||z<.145))continue
    if(z<(rail?.09:.05))continue
    const size=12
    if(!avail(x,y,p.name.length*size/2,9,water?6:15))continue
    if(rail)circle(ctx,x,y-13,3,'#597c87','white',1.5)
    label(p.name,x,y,size,water?'#397e9f':'#728187',400)
    mapLabels.push({p,x,y,w:p.name.length*6});names.add(p.name)
  }
  fineLabels(avail,label,names,occupied)
}

/* ================= 列车 ================= */
function animate(now){
  fx.setTransform(1,0,0,1,0,0)
  fx.clearRect(0,0,front.width,front.height)
  fx.setTransform(dpr,0,0,dpr,0,0)
  const t=S.minute%1440
  if(rateAt(t)>0)S.lines.forEach((l,j)=>{
    const pts=l.stops.map(id=>S.stops[id])
    if(pts.length<2)return
    const ds=[0]
    for(let i=1;i<pts.length;i++)ds.push(ds[i-1]+dist(pts[i-1],pts[i])*UNIT)
    const len=ds[ds.length-1]
    if(len<.2)return
    const spacing=Math.max(.5,.75*(l.headway/60))
    const n=clamp(Math.round(2*len/spacing),1,60)
    for(let i=0;i<n;i++){
      let d=((now*.00075+i*2*len/n)%(2*len))
      if(d>len)d=2*len-d
      let k=1
      while(k<ds.length-1&&ds[k]<d)k++
      const a=pts[k-1],b=pts[k]
      const seg=ds[k]-ds[k-1]||1
      const f=clamp((d-ds[k-1])/seg,0,1)
      const px=X(a.x+(b.x-a.x)*f),py=Y(a.y+(b.y-a.y)*f)
      if(px<-20||px>w+20||py<-20||py>h+20)continue
      const ld=l.load&&l.load[k-1]?Math.max(l.load[k-1][0],l.load[k-1][1]):0
      const bodyC=ld>1?'#e04b3e':ld>.92?'#e7903a':l.color
      fx.save();fx.translate(px,py)
      fx.rotate(Math.atan2(b.y-a.y,b.x-a.x))
      const sc=clamp(z*3.4,.48,1.2)
      fx.scale(sc,sc)
      fx.beginPath();fx.roundRect(-14,-5.6,28,11.2,4)
      fx.fillStyle='#fff';fx.fill();fx.strokeStyle='#1b3441';fx.lineWidth=1.6;fx.stroke()
      fx.fillStyle=bodyC
      fx.fillRect(-10.5,-3.4,4.6,6.8);fx.fillRect(-4.6,-3.4,4.6,6.8);fx.fillRect(1.3,-3.4,4.6,6.8)
      fx.fillStyle='#26404f';fx.fillRect(8,-3.4,2.4,6.8)
      fx.restore()
    }
  })
  previewExtension()
  if(mouse&&editing&&editing.ids.length&&!drag){
    const last=route(editing.ids).pts
    const a=last[last.length-1]
    fx.beginPath();fx.moveTo(X(a.x),Y(a.y));fx.lineTo(mouse.x,mouse.y)
    fx.setLineDash([6,5]);fx.strokeStyle=editing.color;fx.lineWidth=3;fx.stroke();fx.setLineDash([])
    circle(fx,mouse.x,mouse.y,5,'white',editing.color,2)
  }
}

/* ================= 交互 ================= */
function hit(x,y){
  return stopHits.filter(a=>Math.hypot(x-a.x,y-a.y)<17)
    .sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]
}
function landAt(x,y){
  const c=Math.floor(x/CELL),r=Math.floor(y/CELL)
  if(c<0||r<0||c>=GW||r>=GH)return null
  const i=r*GW+c
  return {name:CLS_NAME[cls[i]],...scaledArea(popC[i],jobC[i]),cls:cls[i],cell:i}
}
/* 悬停探针：直接读出这一格"是干嘛的" */
function probe(x,y){
  const el=$('probe')
  if(!el)return
  const p=position(x,y)
  const li=landAt(p.x,p.y)
  if(!li||(li.pop<1&&li.job<1)){el.style.display='none';return}
  const near=nearest(p,TOWNS,3200)
  el.style.display='block'
  el.style.left=Math.min(x+16,w-232)+'px'
  el.style.top=Math.max(8,y-54)+'px'
  el.innerHTML='<b style="color:'+['#6f6a5c','#c98a2e','#c8564a','#6a5fae','#3d7fa8','#4b8a4a','#4a93b5'][li.cls]+'">'+li.name+'</b>'+
    '<span>居住 '+Math.round(li.pop)+' · 岗位 '+Math.round(li.job)+'</span>'+
    (near?'<i>'+near.name+' '+Math.round(near.pop/1e4*10)/10+'万</i>':'')
}
const touches=new Map()
let pinch=null
function pairInfo(){
  const [a,b]=[...touches.values()]
  return {len:Math.max(1,dist(a,b)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
}
map.onpointerdown=e=>{
  if(e.pointerType==='touch'){
    map.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,{x:e.offsetX,y:e.offsetY})
    if(touches.size>1){
      drag=mouse=null
      const pair=pairInfo()
      pinch={...pair,z,origin:position(pair.x,pair.y)}
      return
    }
  }
  if(e.button!==0||drag)return
  map.setPointerCapture(e.pointerId)
  drag={x:e.offsetX,y:e.offsetY,cx,cy,moved:false,id:e.pointerId}
}
map.onpointermove=e=>{
  const x=e.offsetX,y=e.offsetY
  if(touches.has(e.pointerId))touches.set(e.pointerId,{x,y})
  if(pinch&&touches.size>1){
    const pair=pairInfo()
    z=pinch.z*pair.len/pinch.len;clampView()
    cx=pinch.origin.x-(pair.x-w/2)/z;cy=pinch.origin.y-(pair.y-h/2)/z
    clampView();return
  }
  mouse={x,y}
  if(!drag){
    map.style.cursor=exitMode||editing?'crosshair':hit(x,y)?'pointer':'grab'
    if(!small&&!exitMode&&!editing&&!pick&&!area)probe(x,y)
    return
  }
  if(e.pointerId!==drag.id)return
  if(Math.hypot(x-drag.x,y-drag.y)>(e.pointerType==='touch'?9:4))drag.moved=true
  if(drag.moved){
    map.style.cursor=exitMode?'crosshair':'grabbing'
    cx=drag.cx-(x-drag.x)/z;cy=drag.cy-(y-drag.y)/z;clampView()
  }
}
map.onpointerup=e=>{
  touches.delete(e.pointerId)
  if(pinch){if(touches.size<2)pinch=null;return}
  if(!drag||e.pointerId!==drag.id)return
  const x=e.offsetX,y=e.offsetY,moved=drag.moved
  drag=null;$('probe').style.display='none'
  map.style.cursor=editing?'crosshair':'grab'
  if(moved)return
  const p=position(x,y)
  if(exitMode){previewExit(p);return}
  const a=hit(x,y)
  if(editing){addPoint(a?p:snapTask(p,x,y)||p,a?a.id:null);return}
  if(a){station(a.id);return}
  if($('back')&&!$('panel').hidden){list();return}
  const label=mapLabels.find(a=>Math.abs(x-a.x)<a.w&&Math.abs(y-a.y)<11)
  explore(label?.p||p)
}
map.onpointercancel=()=>{touches.clear();pinch=drag=null}
map.onpointerleave=()=>{mouse=null;const el=$('probe');if(el)el.style.display='none'}
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.offsetX,e.offsetY)}

/* ================= 顶栏 ================= */
function spendable(){return S.era?cash6():S.money}
function update(){
  if(!S)return
  $('cash').textContent=S.free?'∞':spendable().toFixed(1)
  const flow=$('flow'),early=S.era&&S.minute%1440<330&&!S.stat.board
  flow.previousElementSibling.textContent=early?'本月尚未':S.era?'本月代表日客流':'今日客流'
  flow.textContent=early?'开始运营':nf(S.stat.board)
  flow.nextElementSibling.hidden=!!early
  livePanel();finishButton();updateCity()
  $('km').textContent=S.lines.reduce((a,l)=>a+lenOf(l),0).toFixed(1)
  const t=S.minute%1440
  syncLight(t)
  $('clock').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  $('day').textContent=S.era?date6():'第 '+S.day+' 天'
  if($('loadv'))$('loadv').textContent=pct(maxLoad())
  S.lines.forEach((l,i)=>{
    const e=$('ld'+i);if(!e)return
    const ml=(l.load||[]).reduce((m,p)=>Math.max(m,p[0],p[1]),0)
    e.textContent=pct(ml)+'%'
    e.style.color=ml>1?'#c8342c':ml>.85?'#c08121':'#13826f'
  })
  updateSummary7()
  $('cash').style.color=spendable()<0?'#c8342c':''
  if(!S.era&&editing&&$('open')){
    const lack=!S.free&&editing.cost>S.money
    $('open').disabled=editing.ids.length<2||lack
    $('open').textContent=lack?'资金不足':'开通运营'
  }
}
function pace(v){
  if(v){paused=false;speed=v}else paused=!paused
  $('pause').innerHTML=icon(paused?'play':'pause')
  $('pause').classList.toggle('on',paused)
  $('fast7').value=String(speed)
  $('pausedLabel').hidden=!paused&&!blocked7()
  document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',!paused&&+b.dataset.speed===speed))
  finishButton();save()
}
function tick(){
  S.minute++
  if(S.minute%1440===0){
    S.day++
    dayEnd()
    if(S.era){
      if(pick&&!exitMode)station(pick,stationTab)
      else if(active!==null&&$('hw')){$('hw').value=S.lines[active].headway;$('cars').value=S.lines[active].cars}
      else if(!editing&&!area&&!exitMode)list()
      save();toast(S.last.events.join(' · ')||S.last.news.join(' · ')||date6()+' · 月报已更新')
      if(S.last.opening||S.last.story)showSettlement()
    }
    else toast('第 '+S.day+' 天 · 昨日客运 '+shortNum(S.last.board)+' 人次 · 运营盈亏 '+((S.last.rev+S.last.sub-S.last.opCost)/1e4).toFixed(0)+' 万元')
  }
  simMinute()
  update()
}

/* ================= 启动 ================= */
function injectUI(){
  const st=document.createElement('style')
  st.textContent=`
  #stats .metric small{white-space:nowrap}
  .sect{display:flex;align-items:flex-end;gap:2px;height:58px;padding:6px 0;background:#f7f9f8;border-radius:9px}
  .sect i{flex:1;min-width:2px;border-radius:3px 3px 0 0;background:#3aa07d;min-height:3px}
  .tip{background:#fff6e6;border-left:3px solid #e0a03a;padding:9px 11px;border-radius:6px;font-size:12px;line-height:1.7;color:#7a5a15}
  #content .body{display:flex;flex-direction:column;gap:11px;overflow:auto;min-height:0}
  #content .summary b{font-size:15px}
  .tag{font-weight:700;font-size:12px;background:#f0f4f3;padding:3px 7px;border-radius:7px}
  #loadm{display:flex}
  @media(max-width:880px){#loadm{display:none}}
  select{border:1px solid var(--edge,#dde5e3);border-radius:9px;padding:7px 8px;width:100%;background:#fff;min-height:38px}
  .legendrow{display:flex;align-items:center;gap:8px;padding:4px 0}
  `
  document.head.appendChild(st)
  const lm=document.createElement('div')
  lm.className='metric';lm.id='loadm'
  lm.innerHTML='<span></span><div><small>实时最高断面 · 近60分钟</small><b id="loadv">0</b><em>%</em></div>'
  $('stats').appendChild(lm)
  const a=document.createElement('button')
  a.className='box';a.id='legendBtn';a.title='土地利用图例'
  a.innerHTML=icon('layers')+'<span>用地</span>'
  a.onclick=()=>{
    showLand=!showLand;dirty=baseDirty=true
    a.classList.toggle('on',showLand)
    window.__landbar.style.display=showLand?'flex':'none'
    if(showLand)toast('用地为模拟估算 · 再点可关闭')
  }
  $('tools').appendChild(a)
  lightControl()

  const pr=document.createElement('div')
  pr.id='probe'
  pr.style.cssText='position:absolute;display:none;pointer-events:none;z-index:9;background:#fffffff2;border:1px solid #dfe7e4;border-radius:9px;padding:6px 9px;font-size:11.5px;line-height:1.5;color:#41564e;box-shadow:0 4px 14px #0000001a;max-width:220px'
  ;(map.parentElement||document.body).appendChild(pr)

  // 用地颜色条（右下角，常驻）
  const bar=document.createElement('div')
  bar.id='landbar'
  bar.style.cssText='position:absolute;right:14px;bottom:56px;z-index:8;background:#ffffffec;border:1px solid #e2eae7;border-radius:10px;padding:7px 9px;font-size:11px;color:#4a5f57;display:flex;flex-wrap:wrap;gap:4px 9px;max-width:210px;box-shadow:0 4px 14px #00000012'
  const items=[[1,'居住'],[2,'商业办公'],[3,'工业物流'],[4,'教育科研'],[5,'生态绿地'],[0,'郊野']]
  bar.innerHTML=items.map(([i,t])=>'<span style="display:flex;align-items:center;gap:4px"><i style="width:9px;height:9px;border-radius:2px;display:block;background:rgb('+CLS_RGB[i].join(',')+')"></i>'+t+'</span>').join('')
  ;(map.parentElement||document.body).appendChild(bar)
  bar.style.display=showLand?'flex':'none'
  window.__landbar=bar
}
async function boot(){
  $('notice').hidden=false
  if(!window.DecompressionStream)throw Error('当前浏览器不支持地图解压，请升级 Edge 或 Chrome')
  $('notice').textContent='正在下载地图与用地…'
  await Promise.all([loadGeo(),loadDetail()])
  $('notice').textContent='正在建立东莞城市模型…'
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  corridors6()
  eraWeight=Array.from({length:1440},(_,i)=>rateAt(i)).reduce((a,b)=>a+b,0)
  buildLand()
  buildZones()
  buildTowns()
  injectUI();addSearch();bindCity();migrate();bindExperience()
  S=blankState()
  resize()
  list()
  pace(1)
  $('notice').hidden=true
  dlg.oncancel=e=>{if(!SAVEKEY||$('busy6')||$('nextChapter')||$('career'))e.preventDefault()}
  menu()
  window.chrome?.webview?.postMessage('ready')
  window.onresize=resize
  window.onpagehide=save
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  let prev=performance.now(),fraction=0,last=0
  function frame(now){
    const dt=Math.min(150,now-prev);prev=now
    const running=!paused&&!blocked7()&&!document.hidden
    if(running){
      fraction+=dt*speed/1000
      let guard=0
      while(fraction>=1&&guard++<12){fraction--;tick();if(blocked7())break}
      fraction=Math.min(fraction,1)
    }
    if(dirty||((running||editing)&&now-last>=33)){
      if(dirty||baseDirty)draw()
      animate((S.minute+fraction)*1000)
      last=now
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  setInterval(()=>{if(!paused&&!document.hidden)save()},6000)
}
window.onkeydown=e=>{
  if(e.key==='F11'&&window.chrome?.webview){e.preventDefault();window.chrome.webview.postMessage('fullscreen');return}
  if(dlg.open)return
  if(exitMode&&e.key==='Escape'){cancelExitPreview();station(pick,'entrances');return}
  if(e.key==='Escape'){exitMode=null;list();return}
  if(e.code==='KeyZ'&&editing){undo();return}
  if(e.code==='Space'&&!e.repeat){e.preventDefault();pace(0)}
}
$('home').onclick=home
$('plus').onclick=()=>zoom(1.35)
$('minus').onclick=()=>zoom(1/1.35)
$('heat').onclick=()=>{heat=!heat;$('heat').classList.toggle('on',heat);baseDirty=dirty=true;if(heat)toast('居住人口热力 · 越红人口越密')}
$('pause').onclick=()=>pace(0)
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>pace(+b.dataset.speed))
$('show').onclick=()=>fold(false)
$('help').onclick=help
$('settings').onclick=settings
boot().catch(e=>{
  console.error(e)
  modal('启动失败','<p>'+esc(e&&e.message||e)+'</p><p>请用新版 Edge 或 Chrome 打开本文件。</p>'+button('retryLoad','重新加载','primary'))
  $('retryLoad').onclick=()=>location.reload()
})
