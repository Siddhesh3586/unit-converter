"use strict";
const $=id=>document.getElementById(id);
const CATS={
 length:{label:"📏 Length",units:{mm:["Millimetre (mm)",.001],cm:["Centimetre (cm)",.01],m:["Metre (m)",1],km:["Kilometre (km)",1000],inch:["Inch (in)",.0254],foot:["Foot (ft)",.3048],yard:["Yard (yd)",.9144],mile:["Mile (mi)",1609.344],nmi:["Nautical mile",1852]},def:["foot","cm"],
  presets:[[5.5,"foot","cm"],[1,"mile","km"],[32,"inch","cm"],[100,"km","mile"]]},
 weight:{label:"⚖️ Weight",units:{mg:["Milligram (mg)",.000001],g:["Gram (g)",.001],kg:["Kilogram (kg)",1],quintal:["Quintal",100],tonne:["Tonne (t)",1000],pound:["Pound (lb)",.45359237],ounce:["Ounce (oz)",.028349523125],tola:["Tola",.0116638038],carat:["Carat",.0002]},def:["kg","pound"],
  presets:[[70,"kg","pound"],[1,"pound","g"],[50,"kg","quintal"],[10,"g","tola"]]},
 temperature:{label:"🌡️ Temperature",units:{c:["Celsius (°C)",1],f:["Fahrenheit (°F)",1],k:["Kelvin (K)",1]},def:["c","f"],temp:true,
  presets:[[37,"c","f"],[100,"f","c"],[0,"c","k"],[40,"c","f"]]},
 area:{label:"🗺️ Area",units:{sqcm:["Sq centimetre",.0001],sqinch:["Sq inch",.00064516],sqft:["Sq foot",.09290304],sqm:["Sq metre",1],sqyd:["Sq yard (gaj)",.83612736],guntha:["Guntha",101.1714],acre:["Acre",4046.8564224],hectare:["Hectare",10000],sqkm:["Sq kilometre",1e6]},def:["acre","sqft"],
  presets:[[1,"acre","sqft"],[1000,"sqft","sqm"],[1,"hectare","acre"],[100,"sqyd","sqft"]]},
 volume:{label:"🥛 Volume",units:{ml:["Millilitre (ml)",.001],l:["Litre (L)",1],tsp:["Teaspoon",.00492892],tbsp:["Tablespoon",.0147868],cup:["Cup",.236588],pint:["Pint (US)",.473176],gallon:["Gallon (US)",3.785411784],cuft:["Cubic foot",28.316846592],cum:["Cubic metre",1000]},def:["l","gallon"],
  presets:[[1,"gallon","l"],[250,"ml","cup"],[5,"l","ml"],[1,"cum","l"]]},
 speed:{label:"🚗 Speed",units:{ms:["Metre/sec (m/s)",1],kmh:["Km/hour (km/h)",1/3.6],mph:["Mile/hour (mph)",.44704],knot:["Knot",.514444],fts:["Foot/sec",.3048],mach:["Mach (approx)",343]},def:["kmh","mph"],
  presets:[[100,"kmh","mph"],[60,"mph","kmh"],[10,"ms","kmh"],[1,"mach","kmh"]]},
 data:{label:"💾 Data",units:{bit:["Bit",.125],byte:["Byte (B)",1],kb:["Kilobyte (KB)",1e3],mb:["Megabyte (MB)",1e6],gb:["Gigabyte (GB)",1e9],tb:["Terabyte (TB)",1e12],pb:["Petabyte (PB)",1e15],kib:["Kibibyte (KiB)",1024],mib:["Mebibyte (MiB)",1048576],gib:["Gibibyte (GiB)",1073741824]},def:["gb","mb"],
  presets:[[1,"gb","mb"],[500,"mb","gb"],[1,"tb","gb"],[100,"mb","kb"]]},
 time:{label:"⏱️ Time",units:{ms:["Millisecond",.001],sec:["Second",1],min:["Minute",60],hour:["Hour",3600],day:["Day",86400],week:["Week",604800],month:["Month (30 din)",2592000],year:["Year (365 din)",31536000]},def:["hour","min"],
  presets:[[90,"min","hour"],[1,"day","hour"],[365,"day","year"],[2,"week","day"]]}
};
let cat="length", prevResult=null, histTimer=null;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let favs=store.get("naap-favs",[]), history=store.get("naap-history",[]);

function fmt(n){
  if(!isFinite(n))return"—";
  if(n===0)return"0";
  const a=Math.abs(n);
  if(a>=1e15||a<1e-7)return n.toExponential(4).replace("e+","×10^").replace("e","×10^");
  const r=parseFloat(n.toPrecision(9));
  return r.toLocaleString("en-IN",{maximumFractionDigits:6});
}
function unitName(c,u){return CATS[c].units[u][0]}
function shortName(c,u){const n=unitName(c,u);const m=n.match(/\(([^)]+)\)/);return m?m[1]:n}
function convert(c,v,from,to){
  if(CATS[c].temp){
    let celsius=from==="c"?v:from==="f"?(v-32)*5/9:v-273.15;
    return to==="c"?celsius:to==="f"?celsius*9/5+32:celsius+273.15;
  }
  return v*CATS[c].units[from][1]/CATS[c].units[to][1];
}
function toast(msg){const t=$("toast");t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2200)}

function buildCats(){
  $("cats").innerHTML=Object.keys(CATS).map(k=>`<button type="button" role="tab" aria-selected="${k===cat}" class="cat ${k===cat?"active":""}" data-cat="${k}">${CATS[k].label}</button>`).join("");
  document.querySelectorAll(".cat").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;buildCats();buildUnits();});
}
function buildUnits(keep){
  const opts=Object.keys(CATS[cat].units).map(u=>`<option value="${u}">${unitName(cat,u)}</option>`).join("");
  $("from").innerHTML=opts;$("to").innerHTML=opts;
  if(!keep){$("from").value=CATS[cat].def[0];$("to").value=CATS[cat].def[1];}
  buildPresets();update(false);
}
function buildPresets(){
  $("presets").innerHTML=CATS[cat].presets.map((p,i)=>{
    const r=convert(cat,p[0],p[1],p[2]);
    return `<button type="button" class="preset" data-i="${i}"><b>${fmt(p[0])} ${shortName(cat,p[1])} → ${shortName(cat,p[2])}</b><span>= ${fmt(r)} ${shortName(cat,p[2])}</span></button>`;
  }).join("");
  document.querySelectorAll(".preset").forEach(b=>b.onclick=()=>{
    const p=CATS[cat].presets[+b.dataset.i];
    $("value").value=p[0];$("from").value=p[1];$("to").value=p[2];update(true);
    window.scrollTo({top:0,behavior:"smooth"});
  });
}
function animateResult(target){
  const el=$("result");
  if(prevResult===null||!isFinite(target)||matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=fmt(target);prevResult=target;return}
  const start=prevResult,t0=performance.now(),dur=380;
  function step(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=fmt(start+(target-start)*e);
    if(p<1)requestAnimationFrame(step);else prevResult=target;}
  requestAnimationFrame(step);
}
function update(record){
  const v=parseFloat($("value").value),from=$("from").value,to=$("to").value;
  if(isNaN(v)){
    $("result").textContent="—";$("resultUnit").textContent="";prevResult=null;
    $("equation").textContent="Value daalo, hisaab shuru karo 👆";$("formula").textContent="";return;
  }
  const r=convert(cat,v,from,to);
  animateResult(r);
  $("resultUnit").textContent=shortName(cat,to);
  $("equation").textContent=`${fmt(v)} ${unitName(cat,from)} =`;
  $("formula").textContent=CATS[cat].temp
    ? (from==="c"&&to==="f"?"Formula: °F = °C × 9/5 + 32":from==="f"&&to==="c"?"Formula: °C = (°F − 32) × 5/9":"Kelvin = Celsius + 273.15")
    : `1 ${shortName(cat,from)} = ${fmt(convert(cat,1,from,to))} ${shortName(cat,to)}  ·  1 ${shortName(cat,to)} = ${fmt(convert(cat,1,to,from))} ${shortName(cat,from)}`;
  // table
  $("thFrom").textContent=unitName(cat,from);$("thTo").textContent=unitName(cat,to);
  $("tableNote").textContent=`${shortName(cat,from)} se ${shortName(cat,to)} — ready reckoner.`;
  const rows=CATS[cat].temp?[0,10,20,25,30,37,40,100]:[1,2,5,10,25,50,100,500,1000];
  $("tbody").innerHTML=rows.map(x=>`<tr><td>${fmt(x)}</td><td><b>${fmt(convert(cat,x,from,to))}</b></td></tr>`).join("");
  if(record){
    clearTimeout(histTimer);
    histTimer=setTimeout(()=>{
      const entry={cat,v,from,to,r};
      history=history.filter(h=>!(h.cat===cat&&h.v===v&&h.from===from&&h.to===to));
      history.unshift(entry);history=history.slice(0,8);
      store.set("naap-history",history);renderHistory();
    },900);
  }
}
function applyEntry(e){
  cat=e.cat;buildCats();buildUnits(true);
  $("from").value=e.from;$("to").value=e.to;$("value").value=e.v;update(false);
  window.scrollTo({top:0,behavior:"smooth"});
}
function renderFavs(){
  const box=$("favs");
  if(!favs.length){box.innerHTML=`<div class="empty">Abhi koi saved pair nahi.<br>Upar ★ Save pair dabao, yahan aa jayega.</div>`;return}
  box.innerHTML="";
  favs.forEach((f,i)=>{
    const b=document.createElement("button");b.type="button";b.className="item";
    b.innerHTML=`<span><b>${shortName(f.cat,f.from)} → ${shortName(f.cat,f.to)}</b><small>${CATS[f.cat].label} · 1 ${shortName(f.cat,f.from)} = ${fmt(convert(f.cat,1,f.from,f.to))} ${shortName(f.cat,f.to)}</small></span>`;
    const d=document.createElement("span");d.className="del";d.textContent="✕";d.title="Hatao";
    d.onclick=ev=>{ev.stopPropagation();favs.splice(i,1);store.set("naap-favs",favs);renderFavs();toast("Saved pair hata diya")};
    b.appendChild(d);b.onclick=()=>applyEntry({cat:f.cat,from:f.from,to:f.to,v:parseFloat($("value").value)||1});
    box.appendChild(b);
  });
}
function renderHistory(){
  const box=$("history");
  if(!history.length){box.innerHTML=`<div class="empty">Pehla conversion karo,<br>history yahan banti jayegi.</div>`;return}
  box.innerHTML="";
  history.forEach(h=>{
    const b=document.createElement("button");b.type="button";b.className="item";
    b.innerHTML=`<span><b>${fmt(h.v)} ${shortName(h.cat,h.from)} = ${fmt(h.r)} ${shortName(h.cat,h.to)}</b><small>${CATS[h.cat].label}</small></span><span aria-hidden="true">↩</span>`;
    b.onclick=()=>applyEntry(h);box.appendChild(b);
  });
}

// quick values
$("quick").innerHTML=[1,5,10,50,100,500,1000].map(n=>`<button type="button" class="chip" data-v="${n}">${n.toLocaleString("en-IN")}</button>`).join("");
document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{$("value").value=c.dataset.v;update(true)});

$("value").addEventListener("input",()=>update(true));
$("from").addEventListener("change",()=>update(true));
$("to").addEventListener("change",()=>update(true));
$("swap").onclick=()=>{
  const f=$("from").value;$("from").value=$("to").value;$("to").value=f;
  const r=parseFloat(String($("result").textContent).replace(/,/g,""));
  update(true);toast("Units swap ho gaye ⇄");
};
$("copyBtn").onclick=async()=>{
  const v=parseFloat($("value").value);if(isNaN(v)){toast("Pehle value daalo");return}
  const text=`${fmt(v)} ${unitName(cat,$("from").value)} = ${fmt(convert(cat,v,$("from").value,$("to").value))} ${unitName(cat,$("to").value)}`;
  try{await navigator.clipboard.writeText(text);toast("Copy ho gaya 📋")}catch(e){toast(text)}
};
$("favBtn").onclick=()=>{
  const f={cat,from:$("from").value,to:$("to").value};
  if(favs.some(x=>x.cat===f.cat&&x.from===f.from&&x.to===f.to)){toast("Ye pair pehle se saved hai ★");return}
  favs.unshift(f);favs=favs.slice(0,10);store.set("naap-favs",favs);renderFavs();toast("Pair save ho gaya ★");
};
$("clearHist").onclick=()=>{history=[];store.set("naap-history",history);renderHistory();toast("History saaf")};
$("themeBtn").onclick=()=>{
  const dark=document.body.classList.toggle("dark");
  $("themeBtn").textContent=dark?"☀️ Light":"🌙 Dark";
  store.set("naap-theme",dark?"dark":"light");
};
if(store.get("naap-theme","light")==="dark"){document.body.classList.add("dark");$("themeBtn").textContent="☀️ Light"}

// count-ups + reveal
document.querySelectorAll("[data-count]").forEach(el=>{
  const target=+el.dataset.count,t0=performance.now();
  (function step(t){const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})(t0);
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll(".reveal").forEach((el,i)=>{el.style.transitionDelay=(i%3)*70+"ms";io.observe(el)});

buildCats();buildUnits();renderFavs();renderHistory();
