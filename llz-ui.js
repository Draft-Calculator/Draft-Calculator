/* Load Line Zone page UI. Needs LLZ (llz-core.js), topojson, and data files llz-zones.json, llz-ports.json, llz-land.json, llz-cn.json */
(function(){
const COL={T:"#e39b3b",ST:"#e9cd63",S:"#4a9fd4",W:"#8d97ef",SW:"#8d97ef"},TXT={T:"Tropical",ST:"Seasonal tropical",S:"Summer",W:"Winter seasonal"};
const LET={T:"T",S:"S",W:"W",WNA:"WNA"};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const FLAG={nb:"Within 10 nm of a zone boundary: confirm the position on the zone chart.",river:"Inland or river port (listed position is more than 10 nm from the open sea). The zone shown is where the port lies; the sea route may cross another zone.",chiloe:"Chiloé inner channels: Annex II wording is detailed here; confirm on the chart.",brp:"Near Black Rock Point (Stewart Island): boundary position approximate; confirm on the chart.",azov:"Sea of Azov is not named in Annex II; confirm with the flag Administration.",e2:"Eastern limit of North Atlantic Winter Seasonal Zone II is not stated in Annex II; the chart shows these waters as winter.",arc:"Arctic waters are not clearly defined in Annex II; confirm with the flag Administration.",ov:"Position is inland; zone taken from the nearest sea entrance."};
let D=null,C=null,LAND=null,LAND0=null,CN={},sel=null,view=null,anim=null,el={};
const $=s=>document.querySelector(s);
const mer=la=>Math.log(Math.tan(Math.PI/4+Math.max(-82,Math.min(82,la))*Math.PI/360));
function dms(v,ns){const a=Math.abs(v),d=Math.floor(a),m=(a-d)*60;return d+"°"+m.toFixed(1).padStart(4,"0")+"′"+(v>=0?ns[0]:ns[1])}
function shipL(){const v=parseFloat((document.getElementById("spL")||{}).value);return v>0?v:0}
async function load(){if(D)return;const base=window.LLZ_BASE||"";const j=u=>fetch(base+u).then(r=>r.json());
 const [z,p,l,c,l2]=await Promise.all([j("llz-zones.json"),j("llz-ports.json"),j("llz-land.json"),j("llz-cn.json"),j("llz-land110.json").catch(()=>null)]);
 C=LLZ.make(z);D=p.map(a=>({c:a[0],n:a[1],a:a[2]||"",cc:a[3],lon:a[4],lat:a[5],dc:a[6],f:a[7]?a[7].split(","):[],ov:a[8]||null,df:a[9]||0}));CN=c;
 mine().forEach(m=>D.push(m));
 D.forEach(p=>{p.k=(p.n+" "+p.a+" "+p.c+" "+(CN[p.cc]||"")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")});
 const prep=tl=>{const out=[];topojson.feature(tl,tl.objects.land).features.forEach(f=>{const g=f.geometry;(g.type=="Polygon"?[g.coordinates]:g.coordinates).forEach(pg=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;pg[0].forEach(q=>{if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]});out.push({pg,bb:[a,b,c,d]})})});return out};LAND=prep(l);LAND0=l2?prep(l2):LAND}
function mine(){let a=[];try{a=JSON.parse(localStorage.getItem("qdLlzMine")||"[]")}catch(e){}return a.map((m,i)=>({c:"MY"+(i+1),n:m.n,a:"",cc:"",lon:m.lon,lat:m.lat,dc:0,f:["mine"],ov:null,df:0,my:1}))}
function saveMine(list){try{localStorage.setItem("qdLlzMine",JSON.stringify(list))}catch(e){}}
function pos(s,ns){s=String(s||"").toUpperCase().replace(/,/g,".");const h=(s.match(/[NSEW]/)||[""])[0];const n=s.replace(/[^0-9.\s-]/g," ").trim().split(/\s+/).map(Number).filter(x=>!isNaN(x));if(!n.length)return NaN;let v=Math.abs(n[0])+(n[1]||0)/60+(n[2]||0)/3600;if(n[0]<0||h===ns[1])v=-v;return v}
function search(q){q=q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();if(q.length<2)return[];const r=[];
 for(const p of D){const i=p.k.indexOf(q);if(i<0)continue;const nm=p.k.slice(0,p.n.length);const sc=p.c.toLowerCase()===q?0:nm===q?1:(i===0&&!/[a-z]/.test(p.k[q.length]||" "))?2:i===0?3:/[\s,(\/-]/.test(p.k[i-1]||" ")?4:5;r.push([sc,p.n.length,p])}
 r.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return r.slice(0,30).map(x=>x[2])}
function classifyPort(p){if(p.ov){// zone from sea entrance: re-run at a point inside that zone is unreliable; use stored id
 const r=C.classify(p.lon,p.lat,{length:shipL()});const z=C.zones.find(z=>z.id===p.ov);if(!z)return r;
 const fake={kind:z.k,id:z.id,name:z.name,reg:z.reg,periods:z.per==="NAA"?null:z.per,today:null,notes:["Position is inland; zone taken from the nearest sea entrance."],small:null,wna:false};
 const m=new Date();const md=String(m.getMonth()+1).padStart(2,"0")+"-"+String(m.getDate()).padStart(2,"0");
 if(fake.periods){for(const q of fake.periods){const s=q[1],e=q[2];if(s<=e?md>=s&&md<=e:md>=s||md<=e){fake.today=q[0];break}}}else fake.today=fake.kind==="T"?"T":"S";return fake}
 return C.classify(p.lon,p.lat,{length:shipL()})}
function draw(v){const cv=el.cv,x=cv.getContext("2d"),W=cv.width,H=cv.height;const s=v.s,cx=v.lon,cy=mer(v.lat);
 const P=(lo,la)=>[W/2+(lo-cx)*s,H/2-(mer(la)-cy)*s*180/Math.PI];const Q=(lo,la)=>P(lo+360*Math.round((cx-lo)/360),la);
 x.fillStyle="#0e2236";x.fillRect(0,0,W,H);
 const offs=[-360,0,360];
 const fillPoly=(pts,c)=>{for(const o of offs){x.beginPath();pts.forEach((q,i)=>{const a=P(q[0]+o,q[1]);i?x.lineTo(a[0],a[1]):x.moveTo(a[0],a[1])});x.closePath();x.fillStyle=c;x.fill()}};
 x.fillStyle=COL.S;x.fillRect(0,0,W,H);
 const ord=["W_S","W_NP","W_NA2","W_NAA","W_NA1","T_AM","T_IP","ST_NA","ST_AR","ST_BB","ST_SIa","ST_SIb","ST_CS","ST_NPa","ST_NPb","ST_SPa","ST_SPb","RED","PG","GBR"];
 for(const id of ord){const z=C.zones.find(q=>q.id===id);fillPoly(z.p,COL[z.k])}
 x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=Math.max(1.2,W/600);const skip=(a,b)=>(Math.abs(a[1])>=84||Math.abs(b[1])>=84)||(a[1]===66.5&&b[1]===66.5)||(a[0]===b[0]&&(a[0]===-150||a[0]===210)&&Math.abs(a[1])<=13&&Math.abs(b[1])<=13)||((a[0]===-65.88||a[0]===294.12)&&(b[0]===-65.88||b[0]===294.12));
 for(const id of ord){const z=C.zones.find(q=>q.id===id),p=z.p;for(const o of offs){x.beginPath();for(let i=0;i<p.length;i++){const u=p[i],w=p[(i+1)%p.length];if(skip(u,w))continue;const A=P(u[0]+o,u[1]),B=P(w[0]+o,w[1]);x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1])}x.stroke()}}
 // arctic undefined: grey veil north of 66.5 outside winter zones is left as summer colour; labelled in card instead
 x.fillStyle="#2a3446";x.strokeStyle="#55627c";x.lineWidth=.6;
 const span=W/s,lo0=cx-span/2-1,lo1=cx+span/2+1,imer=y=>Math.atan(Math.sinh(y))*180/Math.PI,la1=imer(cy+H/2/s*Math.PI/180)+1,la0=imer(cy-H/2/s*Math.PI/180)-1;
 const LL=span>90?LAND0:LAND;
 for(const it of LL){const bb=it.bb;if(bb[3]<la0||bb[2]>la1)continue;for(const o of offs){if(bb[1]+o<lo0||bb[0]+o>lo1)continue;x.beginPath();it.pg.forEach(r=>r.forEach((q,i)=>{const a=P(q[0]+o,q[1]);i?x.lineTo(a[0],a[1]):x.moveTo(a[0],a[1])}));x.fill("evenodd");x.stroke()}}
 // graticule
 x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=1;x.fillStyle="rgba(200,215,235,.7)";x.font="10px system-ui";
 const st=span>200?30:span>60?10:span>20?5:span>6?1:.5;
 for(let l=Math.ceil((cx-span/2)/st)*st;l<=cx+span/2;l+=st){const a=P(l,0)[0];x.beginPath();x.moveTo(a,0);x.lineTo(a,H);x.stroke()}
 for(let l=-80;l<=80;l+=st){const b=P(cx,l)[1];if(b<0||b>H)continue;x.beginPath();x.moveTo(0,b);x.lineTo(W,b);x.stroke();x.fillText(Math.abs(l)+"°"+(l>0?"N":l<0?"S":""),4,b-3)}
 if(v.pin){if(s>6){x.fillStyle="rgba(255,255,255,.55)";for(const p of D){if(p===v.pin)continue;const a=Q(p.lon,p.lat);if(a[0]<0||a[0]>W||a[1]<0||a[1]>H)continue;x.beginPath();x.arc(a[0],a[1],2,0,7);x.fill()}}
  const a=Q(v.pin.lon,v.pin.lat);x.fillStyle="#ff5b4a";x.beginPath();x.arc(a[0],a[1],7,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=2.5;x.stroke();
  x.font="bold 13px system-ui";x.fillStyle="#fff";x.strokeStyle="rgba(0,0,0,.6)";x.lineWidth=3;const t=v.pin.n.split(",")[0];x.strokeText(t,a[0]+11,a[1]+4);x.fillText(t,a[0]+11,a[1]+4)}}
function world(){const W=el.cv.width;return{lon:20,lat:15,s:W/360}}
function fly(to){cancelAnimationFrame(anim);const from=view||world(),t0=performance.now(),T=matchMedia("(prefers-reduced-motion: reduce)").matches?1:1400;
 let dl=to.lon-from.lon;if(dl>180)dl-=360;if(dl<-180)dl+=360;
 const step=t=>{let k=Math.min(1,(t-t0)/T);k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;view={lon:from.lon+dl*k,lat:from.lat+(to.lat-from.lat)*k,s:Math.exp(Math.log(from.s)+(Math.log(to.s)-Math.log(from.s))*k),pin:to.pin};draw(view);if(k<1)anim=requestAnimationFrame(step);else{view.lon=((view.lon+540)%360)-180}};anim=requestAnimationFrame(step)}
function bar(per){if(!per)return"";const days=[31,29,31,30,31,30,31,31,30,31,30,31],cum=[0];days.forEach(d=>cum.push(cum[cum.length-1]+d));
 const doy=s=>{const[m,d]=s.split("-").map(Number);return cum[m-1]+d-1};let seg=[];
 per.forEach(p=>{const a=doy(p[1]),b=doy(p[2])+1;if(a<b)seg.push([a,b,p[0]]);else{seg.push([a,366,p[0]]);seg.push([0,b,p[0]])}});
 seg.sort((u,v)=>u[0]-v[0]);const now=new Date(),nd=cum[now.getMonth()]+now.getDate()-1;
 return`<div class="lzbar">${seg.map(q=>`<i style="left:${q[0]/366*100}%;width:${(q[1]-q[0])/366*100}%;background:${COL[q[2]==="T"?"T":q[2]==="W"?"W":"S"]}"><b>${q[1]-q[0]>70?TXT[q[2]==="T"?"T":q[2]==="W"?"W":"S"]:q[1]-q[0]>24?(q[2]==="T"?"Trop.":q[2]==="W"?"Winter":"Summer"):""}</b></i>`).join("")}<u style="left:${nd/366*100}%"></u></div><div class="lzmo">${MON.map(m=>`<span>${m}</span>`).join("")}</div>`}
function fmt(s){const[m,d]=s.split("-").map(Number);return d+" "+MON[m-1]}
function card(p){const ob=p.f.find(k=>k.startsWith("onb:"));const r=classifyPort(p),L=shipL(),lt=r.today==="WNA"?"WNA":r.today,kind=r.kind;
 const sm=r.small&&L>0&&L<=100;if(sm){r.name=r.small.name;r.reg=r.small.reg;r.periods=r.small.periods}
 const per=r.periods?r.periods.map(q=>`${q[0]==="T"?"Tropical":q[0]==="W"?"Winter":"Summer"} ${fmt(q[1])} – ${fmt(q[2])}`).join(" · "):(kind==="T"?"Tropical all year":"Summer all year");
 const notes=[...r.notes];if(r.small&&!sm){notes.push(`${r.small.name}: winter ${r.small.periods.filter(q=>q[0]==="W").map(q=>fmt(q[1])+" – "+fmt(q[2])).join(", ")} (Reg. ${r.small.reg}).`+(L?(L<=100?" Applies to this ship ("+L+" m).":" Does not apply to this ship ("+L+" m)."):" Set the ship's length on Ship's Particulars."))}
 if(r.wna)notes.push("Winter North Atlantic (WNA) load line applies in winter to ships 100 m and under (Reg. 52).");
 p.f.forEach(k=>{if(k==="nb"&&ob)return;if(FLAG[k])notes.push(FLAG[k])});
 if(p.df)notes.push("The two port lists give positions "+p.df+" nm apart; the one nearer the coast is used.");
 const cc=p.my?"Your port":(CN[p.cc]||p.cc);
 return`<div class="lzh"><div><h3>${esc(p.n)}</h3><div class="lzs">${esc(cc)} · ${p.my?"":p.c+" · "}${dms(p.lat,"NS")} ${dms(p.lon,"EW")}</div></div><button type="button" class="lzx" aria-label="Close">×</button></div>
 ${ob?`<div class="lzob">The Convention places this port <b>on the boundary</b>: ${esc(LLZ.ONB[+ob.slice(4)][3])} (Reg. ${LLZ.ONB[+ob.slice(4)][4]}). The zone below is from the listed position; confirm which load line applies with the flag Administration.</div>`:""}<div class="lzb"><div class="lzl" style="background:${COL[lt==="T"?"T":lt==="W"||lt==="WNA"?"W":"S"]}">${LET[lt]||lt}</div><div><b>${esc(r.name)}</b><small>Reg. ${r.reg} · today: <b>${lt==="T"?"Tropical":lt==="W"?"Winter":lt==="WNA"?"Winter North Atlantic":"Summer"} load line</b></small></div></div>
 ${bar(r.periods||[[kind==="T"?"T":"S","01-01","12-31"]])}
 <div class="lzp">${per}</div>${notes.length?`<ul class="lzn">${notes.map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`:""}${p.my?`<button type="button" class="add sm lzdel" data-c="${p.c}">Delete this port</button>`:""}`}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c])}
function pick(p){sel=p;el.q.value=p.n;el.dd.innerHTML="";el.dd.hidden=true;el.card.innerHTML=card(p);el.card.hidden=false;
 const k=Math.max(.6,Math.cos(p.lat*Math.PI/180));fly({lon:p.lon,lat:p.lat,s:el.cv.width/(14*k),pin:p});try{localStorage.setItem("qdLlzLast",p.c)}catch(e){}}
async function init(host){host.innerHTML=`<div class="card lzc"><div class="lzsb"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="lzq" type="search" placeholder="Search port, country or UN/LOCODE" autocomplete="off" class="nosave"></div><div id="lzdd" class="lzdd" hidden></div>
 <details class="lzadd"><summary>+ Add your own port or check a position</summary><div class="lzaf"><input id="lzan" class="nosave" placeholder="Name (e.g. Iloilo anchorage)"><input id="lzala" class="nosave" placeholder="Lat e.g. 10 41.5 N"><input id="lzalo" class="nosave" placeholder="Long e.g. 122 34.0 E"><button type="button" class="add sm" id="lzas">Save &amp; show</button></div></details><div class="lzmap"><canvas id="lzcv"></canvas><button type="button" id="lzw" class="lzw">World</button></div>
 <div class="lzleg">${["T","ST","S","W"].map(k=>`<span><i style="background:${COL[k]}"></i>${TXT[k]}</span>`).join("")}</div></div>
 <div class="card lzcard" id="lzcard" hidden></div>
 <div class="hint lzsrc">Zones: Load Line Convention 1966 / Protocol 1988, Annex II as amended to MSC.329(90). Ports: UN/LOCODE (UNECE) checked against the coastline and country. A guide only: always confirm with the ship's Load Line Certificate and the official zone chart.</div>`;
 el={q:$("#lzq"),dd:$("#lzdd"),cv:$("#lzcv"),card:$("#lzcard")};
 const fit=()=>{const w=el.cv.parentNode.clientWidth||320,h=Math.round(w*0.62);el.cv.width=w*2;el.cv.height=h*2;el.cv.style.width=w+"px";el.cv.style.height=h+"px";if(D){if(!sel)view=world();draw(view)}};
 fit();addEventListener("resize",fit);
 el.cv.parentNode.insertAdjacentHTML("beforeend",'<div class="lzld">Loading zone chart…</div>');
 try{await load()}catch(e){host.querySelector(".lzld").textContent="Could not load the zone chart. Open once with internet to save it for offline use.";return}
 host.querySelector(".lzld").remove();view=world();draw(view);
 el.q.addEventListener("input",()=>{const r=search(el.q.value);el.dd.hidden=!r.length;el.dd.innerHTML=r.map((p,i)=>`<button type="button" data-i="${D.indexOf(p)}"><b>${esc(p.n)}</b><small>${esc(CN[p.cc]||p.cc)} · ${p.c}</small></button>`).join("")});
 el.dd.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)pick(D[+b.dataset.i])});
 el.q.addEventListener("keydown",e=>{if(e.key==="Enter"){const b=el.dd.querySelector("[data-i]");if(b)pick(D[+b.dataset.i])}});
 el.card.addEventListener("click",e=>{if(e.target.closest(".lzx")){el.card.hidden=true;el.q.value="";fly(Object.assign(world(),{pin:null}))}});
 $("#lzas").onclick=()=>{const n=$("#lzan").value.trim()||"My position",la=pos($("#lzala").value,"NS"),lo=pos($("#lzalo").value,"EW");
  if(!(Math.abs(la)<=90&&Math.abs(lo)<=180)){alert("Enter latitude and longitude, e.g. 10 41.5 N and 122 34.0 E");return}
  let L=[];try{L=JSON.parse(localStorage.getItem("qdLlzMine")||"[]")}catch(e){}L.push({n,lat:la,lon:lo});saveMine(L);
  D=D.filter(p=>!p.my);mine().forEach(m=>{m.k=(m.n+" "+m.c).toLowerCase();D.push(m)});$("#lzan").value=$("#lzala").value=$("#lzalo").value="";host.querySelector(".lzadd").open=false;pick(D.filter(p=>p.my).pop())};
 el.card.addEventListener("click",e=>{const b=e.target.closest(".lzdel");if(!b)return;const i=+b.dataset.c.slice(2)-1;let L=[];try{L=JSON.parse(localStorage.getItem("qdLlzMine")||"[]")}catch(e){}L.splice(i,1);saveMine(L);D=D.filter(p=>!p.my);mine().forEach(m=>{m.k=(m.n+" "+m.c).toLowerCase();D.push(m)});el.card.hidden=true;sel=null;fly(world())});
 $("#lzw").onclick=()=>fly(Object.assign(world(),{pin:sel}));
 window.LLZUI={pick:c=>{const p=D.find(x=>x.c===c);if(p)pick(p)},search,D:()=>D,classifyPort,redraw:()=>{if(sel)el.card.innerHTML=card(sel)}}}
window.LLZInit=init;
})();
