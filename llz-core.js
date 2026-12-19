/* Load line zone classifier - ILLC 1966/1988 Annex II as amended to MSC.329(90). */
(function(root){
const ORDER=["RED","PG","GBR","ST_NA","ST_AR","ST_BB","ST_SIa","ST_SIb","ST_CS","ST_NPa","ST_NPb","ST_SPa","ST_SPb","T_AM","T_IP","W_NA1","W_NAA","W_NA2","W_NP","W_S"];
const SMALL=["SM_US","SM_BAL","SM_BLK","SM_MED","SM_JAP"];
const ONB=[ // places the Convention itself puts on a boundary
 ["Saigon",106.70,10.77,"Tropical Zone / China Sea Seasonal Tropical Area","48(1)"],
 ["Valparaiso",-71.63,-33.03,"Tropical Zone / Summer Zone","48(2)"],
 ["Santos",-46.30,-23.96,"Tropical Zone / Summer Zone","48(2)"],
 ["Aden",44.98,12.79,"Tropical Zone / Arabian Sea Seasonal Tropical Area","48(3)(a)"],
 ["Berbera",45.01,10.44,"Tropical Zone / Arabian Sea Seasonal Tropical Area","48(3)(a)"],
 ["Hong Kong",114.17,22.29,"China Sea Seasonal Tropical Area / Summer Zone","49(5)"],
 ["Sual",120.10,16.07,"China Sea Seasonal Tropical Area / Summer Zone","49(5)"],
 ["Shetland Islands",-1.20,60.30,"North Atlantic Winter Seasonal Zones I / II","46(1)"]];
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function hit(z,lon,lat){return inPoly(lon,lat,z.p)||inPoly(lon+360,lat,z.p)||inPoly(lon-360,lat,z.p)}
function md(d){return String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function inR(m,s,e){return s<=e?(m>=s&&m<=e):(m>=s||m<=e)}
const NAA_BIG=[["W","12-16","02-15"],["S","02-16","12-15"]],NAA_SMALL=[["W","11-01","03-31"],["S","04-01","10-31"]];
function make(Z){const by={};Z.forEach(z=>by[z.id]=z);
 function classify(lon,lat,o){o=o||{};const L=o.length,small=L>0&&L<=100,date=o.date||new Date(),m=md(date);
  let z=null;for(const id of ORDER){if(hit(by[id],lon,lat)){z=by[id];break}}
  const r={kind:z?z.k:"S",id:z?z.id:"SUM",name:z?z.name:"Summer zone",reg:z?z.reg:"50",periods:null,today:null,notes:[],small:null,wna:false};
  if(z&&z.per){r.periods=z.per==="NAA"?(small?NAA_SMALL:NAA_BIG):z.per;if(z.per==="NAA")r.notes.push(L?(small?"Ships 100 m and under: winter 1 Nov – 31 Mar.":"Ships over 100 m: winter 16 Dec – 15 Feb."):"Over 100 m: winter 16 Dec – 15 Feb. 100 m and under: winter 1 Nov – 31 Mar.")}
  if(r.kind==="S"){for(const id of SMALL){const s=by[id];if(hit(s,lon,lat)){r.small={id,name:s.name,reg:s.reg,periods:s.per};break}}}
  if(r.periods){for(const p of r.periods)if(inR(m,p[1],p[2])){r.today=p[0];break}}
  else r.today=r.kind==="T"?"T":"S";
  if(r.small){const sp=r.small.periods.find(p=>inR(m,p[1],p[2]))[0];r.small.today=sp;if(small)r.today=sp}
  if(r.id==="W_NA1"||(r.id==="W_NA2"&&lon>=-50&&lon<=-15)){r.wna=true;if(r.today==="W"&&small)r.today="WNA"}
  return r}
 return{classify,zones:Z,ONB}}
root.LLZ={make,inPoly,ONB};
if(typeof module!=="undefined")module.exports=root.LLZ;
})(typeof window!=="undefined"?window:globalThis);
