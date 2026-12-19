/* Cargo Info: IMSBC Code schedules (07-23 + 08-25) and International Grain Code. Data: cargo-imsbc.json */
(function(){
const MHB={CB:"Combustible solid",SH:"Self-heating solid",WF:"Flammable gas with water",WT:"Toxic gas with water",TX:"Toxic solid",CR:"Corrosive solid",OH:"Other hazards"};
const TXT={liq:"May liquefy if shipped above its TML",heat:"May self-heat / ignite spontaneously",fgas:"Flammable gas or atmosphere",tgas:"Toxic gas, fumes or material",o2:"May deplete oxygen in the hold",corr:"Corrosive / may corrode steel",dustx:"Dust explosion risk",wreact:"Reacts with water or moisture",oxid:"Oxidizer: may intensify fire",irrit:"Dust or contact may be harmful",comb:"Combustible",expl:"Explosion risk",rad:"Radioactive",hyg:"Hygroscopic",cake:"Cakes / hardens if wet",compass:"May affect magnetic compasses",shift:"May shift or flow",lowfire:"Non-combustible or low fire risk",none:"No special hazards"};
const BAD=["liq","heat","fgas","tgas","o2","corr","dustx","wreact","oxid","expl","rad","comb","irrit"];
const GRAIN=[["WHEAT"],["MAIZE (CORN)","corn"],["OATS"],["RYE"],["BARLEY"],["RICE"],["PULSES","beans peas lentils"],["SEEDS","soybean soya sorghum sunflower rapeseed"],["Processed forms of grain","grain products behaving like natural grain"]];
let D=null,N=[],el={},sel=null;const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
async function load(){if(D)return;const r=await fetch((window.CG_BASE||"")+"cargo-imsbc.json");D=await r.json();
 N=D.names.map(n=>({n:n[0],g:n[1],k:n[2],al:n[3],s:norm(n[0])}));
 GRAIN.forEach((g,i)=>N.push({n:g[0],g:"Grain",k:-1-i,al:0,s:norm(g[0]+" "+(g[1]||"")+" grain")}))}
function grpOf(n){return n.k<0?"Grain":(n.g||"")}
function search(q,f){q=norm(q.trim());const r=[];
 for(const n of N){const g=grpOf(n);if(f&&f!=="All"){if(f==="Grain"?g!=="Grain":!(g.split(/\s+(?:and|or)\s+|\s/).includes(f)||g===f||(f==="A"&&/\bA\b/.test(g))||(f==="B"&&/\bB\b/.test(g))||(f==="C"&&/\bC\b/.test(g))))continue}
  if(!q){r.push([5,n]);continue}const i=n.s.indexOf(q);if(i<0)continue;r.push([n.s===q?0:i===0?1:/[\s,(\/-]/.test(n.s[i-1])?2:3,n])}
 r.sort((a,b)=>a[0]-b[0]||a[1].n.localeCompare(b[1].n));return r.map(x=>x[1])}
function chip(t,bg,fg){return`<b class="cgt" style="background:${bg};color:${fg||"#fff"}">${esc(t)}</b>`}
function grpChips(g){return g.split(/\s*(?:,)\s*/).map(x=>x).join("")}
function mid(sf){const m=String(sf).match(/([\d.]+)\s*to\s*([\d.]+)/);if(m)return[+m[1],+m[2]];const v=parseFloat(sf);return v>0?[v,v]:null}
function tableHTML(t,i,n){const sf=mid(t.sf);
 const gbg=/A/.test(t.grp)&&/B/.test(t.grp)?"linear-gradient(90deg,#e39b3b 50%,#c0503c 50%)":/A/.test(t.grp)?"#e39b3b":/B/.test(t.grp)?"#c0503c":"#3a8d5c";
 const mh=t.mhb&&t.mhb!=="Not applicable"?t.mhb.split(/\s+and\/or\s+|\s*,\s*/).filter(x=>MHB[x]).map(x=>chip("MHB "+x+" · "+MHB[x],"#5a3550")).join(""):"";
 return`${n>1?`<div class="cgv">Variant ${i+1}</div>`:""}<div class="cgtags">${chip("Group "+t.grp,gbg)}${t.cls&&t.cls!=="Not applicable"?chip("Class "+t.cls+(t.sub&&t.sub!=="Not applicable"?" ("+t.sub+")":""),"#8a2f2f"):""}${mh}</div>
 <div class="cgg"><div><small>Stowage factor</small><b>${esc(t.sf||"–")}</b><small>m³/t</small></div><div><small>Bulk density</small><b>${esc(t.bd||"–")}</b><small>kg/m³</small></div><div><small>Angle of repose</small><b>${esc(t.aor||"–")}</b></div><div><small>Size</small><b class="cgsz">${esc(t.size||"–")}</b></div></div>
 ${sf?`<div class="cgsf"><span>Use SF in Cargo Distribution:</span>${[...new Set([sf[0],(sf[0]+sf[1])/2,sf[1]])].map(v=>`<button type="button" class="add sm cgsfb" data-sf="${v.toFixed(2)}">${v.toFixed(2)}</button>`).join("")}</div>`:""}`}
function card(n){if(n.k<0)return grainCard(n);const e=D.db[n.k];const G=e.tab.map(t=>t.grp).join(" ");
 const hz=e.hz.filter(x=>TXT[x]);const bad=hz.filter(x=>BAD.includes(x)),ok=hz.filter(x=>!BAD.includes(x));
 const gnote=[];if(/A/.test(G))gnote.push("Group A: the shipper must provide the TML and moisture content certificate before loading; the moisture content must be below the TML (IMSBC sections 4, 7 and 8).");
 if(/B/.test(G))gnote.push("Group B: chemical hazard. Check the ship's Document of Compliance for dangerous goods where required, and segregation (IMSBC section 9).");
 if(/^C$/.test(G.trim()))gnote.push("Group C: neither liquefaction nor chemical hazard listed. The general precautions of the Code still apply.");
 return`<div class="cgh"><div><h3>${esc(e.t)}</h3>${n.al||n.n!==e.t?`<div class="cgal">Searched: ${esc(n.n)}</div>`:""}<div class="cgs">IMSBC Code individual schedule${e.ed.startsWith("08")?` · <b class="cged">${e.ed==="08-25 new"?"New in 08-25":"Amended by 08-25"}</b>`:""}</div></div><button type="button" class="cgx" aria-label="Close">×</button></div>
 ${e.intro?`<div class="cgin">${esc(e.intro)}</div>`:""}
 ${e.tab.map((t,i)=>tableHTML(t,i,e.tab.length)).join("")}
 ${e.desc?`<div class="cgsec"><h4>Description</h4>${esc(e.desc)}</div>`:""}
 <div class="cgsec"><h4>Hazards</h4>${bad.length||ok.length?`<div class="cghz">${bad.map(x=>`<span class="b">${TXT[x]}</span>`).join("")}${ok.map(x=>`<span>${TXT[x]}</span>`).join("")}</div>`:"See schedule."}</div>
 <div class="cgsec cgkv"><div><small>Ventilation</small>${esc(e.vent)}</div><div><small>Weather</small>${esc(e.wx)}</div>${e.fire.length?`<div><small>Fire</small>${esc(e.fire.join(" · "))}</div>`:""}<div><small>Hold</small>${esc(e.hold||"–")}</div></div>
 <div class="cgsec"><h4>Stowage &amp; segregation</h4><ul>${e.seg.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>
 ${gnote.length?`<div class="cgsec cgnote">${gnote.map(esc).join("<br>")}</div>`:""}
 <div class="cgsrc">From the IMSBC Code, ${esc(D.v)}. Key words only: read the full schedule and follow the shipper's declaration before loading.</div>`}
function grainCard(n){return`<div class="cgh"><div><h3>${esc(n.n.toUpperCase())}</h3><div class="cgs">International Grain Code (MSC.23(59), as amended by MSC.552(108))</div></div><button type="button" class="cgx" aria-label="Close">×</button></div>
 <div class="cgtags">${chip("Grain Code","#6b5a1e")}${chip("Not an IMSBC schedule","#363f50")}</div>
 <div class="cgsec">"Grain" covers wheat, maize (corn), oats, rye, barley, rice, pulses, seeds, and processed forms of these whose behaviour is similar to grain in its natural state (A 2.1).</div>
 <div class="cgsec"><h4>Main hazard</h4><div class="cghz"><span class="b">Grain shift: surface movement heels the ship</span><span>Fumigation may be used (toxic gas)</span></div></div>
 <div class="cgsec"><h4>Stability criteria (A 7.1)</h4><ul><li>Angle of heel from grain shift not more than 12°, or the angle of deck edge immersion if less (ships built on or after 1 Jan 1994).</li><li>Residual area between heeling arm and righting arm curves not less than 0.075 m·rad (up to the angle of maximum difference, 40° or flooding angle, whichever is least).</li><li>GM after free surface correction not less than 0.30 m.</li></ul></div>
 <div class="cgsec"><h4>Before loading</h4><ul><li>Document of authorization and approved grain loading manual on board.</li><li>Grain stability calculation for the whole voyage (A 7.2).</li><li>Trimming and securing per A 10–A 17. Since 1 Jan 2026 (MSC.552(108)): compartments may be partly filled in way of the hatch with ends untrimmed (A 2.8, A 10.4), with heeling moment × 1.12 (B 1.5).</li></ul></div>
 <div class="cgsec">Stowage factor is not given in the Grain Code: use the shipper's figure.</div>
 <div class="cgsrc">From the International Grain Code. Key points only: use the ship's grain loading manual.</div>`}
function pick(n){sel=n;el.dd.hidden=true;el.q.value=n.n;el.card.innerHTML=card(n);el.card.hidden=false;el.card.scrollIntoView({behavior:"smooth",block:"start"})}
function list(){const r=search(el.q.value,el.f);el.dd.hidden=!r.length;el.cnt.textContent=r.length+" cargo"+(r.length===1?"":"es");
 el.dd.innerHTML=r.slice(0,60).map(n=>{const i=N.indexOf(n),g=grpOf(n),t=n.k>=0?D.db[n.k].t:"International Grain Code";return`<button type="button" data-i="${i}"><b>${esc(n.n)}</b><small>${g==="Grain"?"Grain Code":"Group "+esc(g)}${n.al||(n.k>=0&&t!==n.n)?" · see "+esc(t.length>60?t.slice(0,58)+"…":t):""}</small></button>`}).join("")+(r.length>60?`<div class="cgmore">${r.length-60} more: type more letters</div>`:"")}
async function init(h){h.innerHTML=`<div class="card cgc"><div class="lzsb"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="cgq" type="search" class="nosave" placeholder="Search cargo name or UN No." autocomplete="off"></div>
 <div class="cgf">${["All","A","B","C","Grain"].map(f=>`<button type="button" data-f="${f}" class="${f==="All"?"on":""}">${f.length===1?"Group "+f:f}</button>`).join("")}</div><div class="cgcnt" id="cgcnt"></div><div id="cgdd" class="cgdd"></div></div>
 <div class="card cgcard" id="cgcard" hidden></div>
 <div class="hint cgfoot">Group A: may liquefy. Group B: chemical hazard. Group C: neither. IMSBC Code amendment 07-23 with 08-25 (mandatory 1 Jan 2027) applied; International Grain Code as amended to 2026.</div>`;
 el={q:$("#cgq"),dd:$("#cgdd"),card:$("#cgcard"),cnt:$("#cgcnt"),f:"All"};
 try{await load()}catch(e){h.querySelector(".cgc").insertAdjacentHTML("beforeend",'<div class="hint" style="padding:10px">Could not load the cargo list. Open once with internet to keep it offline.</div>');return}
 list();
 el.q.addEventListener("input",list);
 h.querySelector(".cgf").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;el.f=b.dataset.f;h.querySelectorAll(".cgf button").forEach(x=>x.classList.toggle("on",x===b));list()});
 el.dd.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)pick(N[+b.dataset.i])});
 el.card.addEventListener("click",e=>{if(e.target.closest(".cgx")){el.card.hidden=true;el.dd.hidden=false;return}const b=e.target.closest(".cgsfb");if(b){const i=document.getElementById("cdSF");if(i){i.value=b.dataset.sf;i.dispatchEvent(new Event("input",{bubbles:true}))}const nav=document.querySelector('#drawer [data-v="cd"]');if(nav)nav.click();if(window.toast)toast("SF "+b.dataset.sf+" m³/t set in Cargo Distribution")}});
 window.CGUI={pick:name=>{const n=N.find(x=>x.n===name);if(n)pick(n)},N:()=>N}}
window.CGInit=init;
})();
