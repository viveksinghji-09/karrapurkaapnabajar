const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast("⚠️ Storage full / save nahi hua")}};
const inr=n=>"₹"+Math.round(n*100)/100;

/* defaults + saved overrides */
const DEF={SHOP_NAME,SHOP_TAGLINE,WHATSAPP_NUMBER,DELIVERY_CHARGE,FREE_DELIVERY_ABOVE,MIN_ORDER,UPI_ID,QR_IMAGE_URL,ADMIN_PASSWORD,RESELL_ON:(typeof RESELL_ON!=="undefined"?!!RESELL_ON:true),RESELL_MAX:(typeof RESELL_MAX!=="undefined"?RESELL_MAX:20),DISTANCE_ON:(typeof DISTANCE_ON!=="undefined"?!!DISTANCE_ON:true),PER_KM_RATE:(typeof PER_KM_RATE!=="undefined"?PER_KM_RATE:2),ROAD_FACTOR:(typeof ROAD_FACTOR!=="undefined"?ROAD_FACTOR:1.3),SHOP_LAT:(typeof SHOP_LAT!=="undefined"?SHOP_LAT:null),SHOP_LNG:(typeof SHOP_LNG!=="undefined"?SHOP_LNG:null),CATEGORY_IMAGES:(typeof CATEGORY_IMAGES!=="undefined"?CATEGORY_IMAGES:{}),PROMO_IMAGES:(typeof PROMO_IMAGES!=="undefined"&&Array.isArray(PROMO_IMAGES)?PROMO_IMAGES:(typeof PROMO_IMAGE_URL!=="undefined"&&PROMO_IMAGE_URL?[PROMO_IMAGE_URL]:[]))};
const _sv=load("kirana_settings",{});
let S=Object.assign({},DEF,_sv);
if(!Array.isArray(_sv.PROMO_IMAGES)&&_sv.PROMO_IMAGE_URL)S.PROMO_IMAGES=[_sv.PROMO_IMAGE_URL]; /* purane single-banner se migrate */
let cats=load("kirana_cats",null)||[...CATEGORIES];
let products=load("kirana_products",null)||PRODUCTS.map(p=>({...p}));
if(!load("kirana_mig_shoes",false)){
  if(!cats.some(c=>/slipper|shoe/i.test(c))){const i=cats.findIndex(c=>/^Clothes/.test(c));cats.splice(i<0?cats.length:i+1,0,"Slippers & Shoes");save("kirana_cats",cats)}
  save("kirana_mig_shoes",true);
}
let cart=load("kirana_cart",{});
let cat="All",q="";
let ordered=load("kirana_ordered",[]),margins=load("kirana_margins",{}),ref=load("kirana_ref",null),me=load("kirana_reseller",{}),focusId=null;

const byId=id=>products.find(p=>p.id==id);
/* sizes: cart key = "id" (bina size) ya "id~size" */
const SIZE_SETS={cloth:["S","M","L","XL","XXL","3XL","Free Size"],shoe:["5","6","7","8","9","10","11","12"]};
const guessType=c=>/cloth|कपड़े|kapd|garment|shirt|dress/i.test(c)?"cloth":/shoe|slipper|joot|chappal|चप्पल|जूते|जूता/i.test(c)?"shoe":"";
const pid=k=>String(k).split("~")[0];
const ksize=k=>{k=String(k);const i=k.indexOf("~");return i<0?"":k.slice(i+1)};
const cartP=k=>byId(pid(k));
const hasSizes=p=>!!p&&Array.isArray(p.sizes)&&p.sizes.length>0;
const inCart=id=>Object.keys(cart).some(k=>pid(k)==id);
const selSize={};
/* resell helpers */
const maxMargin=p=>Math.floor(p.price*Math.max(0,Math.min(100,+S.RESELL_MAX||0))/100);
const pr=p=>p.price+(S.RESELL_ON?(margins[p.id]||0):0);
const ticked=new Set();
let custKm=null;
/* margin sirf cart ke items (ya link se khule product) par lagta hai - baaki jagah normal price */
function pruneMargins(){
  let c=false;
  for(const id in margins){if(!inCart(id)&&id!=focusId){delete margins[id];c=true}}
  if(ref&&!Object.keys(margins).length){ref=null;c=true}
  if(c)saveRef();
}
const hasShopLoc=()=>[S.SHOP_LAT,S.SHOP_LNG].every(v=>v!==null&&v!==undefined&&v!==""&&isFinite(+v));
const distActive=()=>!!S.DISTANCE_ON&&hasShopLoc();
function kmBetween(a,b,c,d){
  const R=6371,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);
  const h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
const upiOk=u=>/^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(u);
function cleanCart(){for(const k in cart){const p=cartP(k),s=ksize(k);if(!p||!p.inStock||cart[k]<1||(hasSizes(p)?!p.sizes.includes(s):!!s))delete cart[k]}}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2500)}
const imgHTML=p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'ph',textContent:'🛍️'}))">`:`<div class="ph">🛍️</div>`;

/* promotion slider */
const ptrack=$("#ptrack");let pTimer,pPause=0;
const pIdx=()=>ptrack.clientWidth?Math.round(ptrack.scrollLeft/ptrack.clientWidth):0;
function pDots(){
  const n=ptrack.children.length,cur=pIdx();
  $("#pdots").innerHTML=n>1?Array.from({length:n},(_,i)=>`<span class="pd${i===cur?" on":""}"></span>`).join(""):"";
}
function pSetup(){
  const box=$("#promo"),n=ptrack.children.length;
  clearInterval(pTimer);
  if(!n){box.style.display="none";return}
  box.style.display="block";pDots();
  if(n>1)pTimer=setInterval(()=>{
    if(Date.now()<pPause||document.hidden)return;
    ptrack.scrollTo({left:((pIdx()+1)%n)*ptrack.clientWidth,behavior:"smooth"});
  },4000);
}
const isUrl=u=>/^https?:\/\//i.test(u);
const promoNorm=a=>(Array.isArray(a)?a:[]).map(x=>typeof x==="string"?{img:x.trim(),link:""}:{img:String((x&&x.img)||"").trim(),link:String((x&&x.link)||"").trim()}).filter(x=>x.img).slice(0,5);
function renderPromo(){
  clearInterval(pTimer);
  ptrack.innerHTML="";$("#pdots").innerHTML="";
  const list=promoNorm(S.PROMO_IMAGES);
  if(!list.length){$("#promo").style.display="none";return}
  list.forEach(x=>{
    const slide=document.createElement(isUrl(x.link)?"a":"div");
    slide.className="ps";
    if(isUrl(x.link)){slide.href=x.link;slide.target="_blank";slide.rel="noopener noreferrer"}
    const im=new Image();im.alt="Promotion";im.draggable=false;
    im.onload=pSetup;
    im.onerror=()=>{slide.remove();pSetup()};
    slide.appendChild(im);ptrack.appendChild(slide);
    im.src=x.img;
  });
}
ptrack.addEventListener("scroll",()=>{const i=pIdx();document.querySelectorAll("#pdots .pd").forEach((d,j)=>d.classList.toggle("on",j===i))},{passive:true});
["touchstart","mousedown","wheel"].forEach(ev=>ptrack.addEventListener(ev,()=>{pPause=Date.now()+6000},{passive:true}));
function applyHeader(){
  renderPromo();
  $("#logo").textContent="🛒 "+S.SHOP_NAME;
  $("#tag").textContent=S.SHOP_TAGLINE;
  document.title=S.SHOP_NAME;
}

function renderChips(){
  const list=["All",...cats];
  $("#chips").innerHTML=list.map(c=>`<button class="chip ${c===cat?"on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
const imgsOf=p=>[...new Set([p.image,...(Array.isArray(p.images)?p.images:[])].filter(Boolean))];
const mediaHTML=p=>{const n=imgsOf(p).length;return (n||(p.video&&isUrl(p.video)))?`<div class="pm" data-vid="${p.id}">${imgHTML(p)}</div>`:imgHTML(p)};
function videoEmbed(u){
  const yt=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i);
  if(yt)return `<iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  const dr=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/i);
  if(dr)return `<iframe src="https://drive.google.com/file/d/${dr[1]}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  return `<video src="${esc(u)}" controls autoplay playsinline onerror="this.outerHTML='<div>Video nahi chal rahi.<br><a href=&quot;${esc(u)}&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>Yahan tap karke kholein</a></div>'"></video>`;
}
function openVideo(id){
  const p=byId(id);if(!p)return;
  const hasV=!!(p.video&&isUrl(p.video));
  const imgs=imgsOf(p);
  if(!imgs.length&&!hasV)return;
  $(".vwrap").classList.add("sq");const box=$("#vidBox");box.className="img";
  box.innerHTML=(imgs.length?`<div class="gal">${imgs.map((u,i)=>`<img src="${esc(u)}" alt="${esc(p.name)} photo ${i+1}">`).join("")}</div>`:`<div class="vph">🛍️</div>`)+(imgs.length>1?`<button type="button" class="gnav gprev" data-gal="-1" aria-label="Pichli photo">‹</button><button type="button" class="gnav gnext" data-gal="1" aria-label="Agli photo">›</button><span class="gnum">1 / ${imgs.length}</span>`:"")+(hasV?`<button type="button" class="vplay" data-vplay="${p.id}" aria-label="Video chalao">▶</button>`:"");
  $("#vidTitle").textContent=p.name;
  $("#vidOv").classList.add("open");
  const g=box.querySelector(".gal"),num=box.querySelector(".gnum");
  if(g){g.scrollLeft=0;if(num)g.addEventListener("scroll",()=>{num.textContent=`${Math.round(g.scrollLeft/(g.clientWidth||1))+1} / ${imgs.length}`},{passive:true})}
}
function playVideo(id){
  const p=byId(id);if(!p||!p.video||!isUrl(p.video))return;
  $(".vwrap").classList.remove("sq");const box=$("#vidBox");box.className="";box.innerHTML=videoEmbed(p.video);
  const v=box.querySelector("video");if(v){const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;v.play().catch(()=>{})})}
}
document.addEventListener("click",e=>{
  const v=e.target.closest("[data-vid]");if(v){openVideo(v.dataset.vid);return}
  const gb=e.target.closest("[data-gal]");if(gb){const g=$("#vidBox .gal");g.scrollBy({left:+gb.dataset.gal*g.clientWidth,behavior:"smooth"});return}
  const pb=e.target.closest("[data-vplay]");if(pb)playVideo(pb.dataset.vplay);
});
new MutationObserver(()=>{if(!$("#vidOv").classList.contains("open"))$("#vidBox").innerHTML=""}).observe($("#vidOv"),{attributes:true,attributeFilter:["class"]});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#vidOv").classList.remove("open")});
const offPct=p=>+p.mrp>pr(p)?Math.floor((p.mrp-pr(p))*100/p.mrp):0;
const priceHTML=p=>+p.mrp>pr(p)?`<span class="price">${inr(pr(p))} <s>${inr(p.mrp)}</s></span>`:`<span class="price">${inr(pr(p))}</span>`;
function cardHTML(p){
  const hs=hasSizes(p)&&p.inStock,sel=hs&&p.sizes.includes(selSize[p.id])?selSize[p.id]:"";
  const key=hasSizes(p)?(sel?p.id+"~"+sel:""):String(p.id);
  const n=key?(cart[key]||0):0;
  let act;
  if(!p.inStock)act=`<span class="khatam">Khatam / खत्म</span>`;
  else if(n)act=`<div class="step"><button data-dec="${esc(key)}">−</button><span>${n}</span><button data-inc="${esc(key)}">+</button></div>`;
  else if(hs&&!sel)act=`<button class="add" data-need="${p.id}">ADD</button>`;
  else act=`<button class="add" data-add="${esc(key)}">ADD</button>`;
  const szs=hs?`<div class="szs" data-szrow="${p.id}">${p.sizes.map(s=>`<button type="button" class="sz${s===sel?" on":""}" data-sz="${p.id}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>`:"";
  const inC=hs?p.sizes.filter(s=>cart[p.id+"~"+s]).map(s=>`${esc(s)}×${cart[p.id+"~"+s]}`).join(", "):"";
  return `<div class="card ${p.inStock?"":"out"}" data-pid="${p.id}">${offPct(p)?`<span class="off-tag">${offPct(p)}% OFF</span>`:""}${mediaHTML(p)}<h3>${esc(p.name)}</h3><div class="unit">${esc(p.unit)}</div>${szs}${inC?`<div class="szin">🛒 Cart me: ${inC}</div>`:""}<div class="row">${priceHTML(p)}${act}</div></div>`;
}
function renderCard(id){
  const p=byId(id);if(!p)return;
  document.querySelectorAll(`.card[data-pid="${id}"]`).forEach(el=>{
    const t=document.createElement("div");t.innerHTML=cardHTML(p);
    const n=t.firstElementChild;n.style.animation="none";
    const tb=el.querySelector(".tbadge");if(tb)n.prepend(tb);
    el.replaceWith(n);
  });
}
/* home: category tiles + trending */
let allCats=false;
const catImg=c=>(S.CATEGORY_IMAGES||{})[c]||(products.find(p=>p.category===c&&p.image)||{}).image||"";
function renderHome(){
  const home=focusId==null&&!q.trim();
  $("#catSec").style.display=home&&cats.length?"block":"none";
  $("#catTiles").className=allCats?"all":"";
  $("#catAll").textContent=allCats?"Kam dikhao":"View All";
  const x=$("#catTiles").scrollLeft;
  $("#catTiles").innerHTML=`<button type="button" class="ctile${cat==="All"?" on":""}" data-cat="All"><div class="ph">🛍️</div><span>All</span></button>`+cats.map(c=>`<button type="button" class="ctile${c===cat?" on":""}" data-cat="${esc(c)}">${imgHTML({image:catImg(c),name:c})}<span>${esc(c)}</span></button>`).join("");
  $("#catTiles").scrollLeft=x;
  const list=home&&cat==="All"?products.filter(p=>p.trend):[];
  $("#trendSec").style.display=list.length?"block":"none";
  const tx=$("#trend").scrollLeft;
  $("#trend").innerHTML=list.map(p=>cardHTML(p).replace(/(<div class="card[^>]*>)/,(m)=>`${m}<span class="tbadge">${esc(p.trend)}</span>`)).join("");
  $("#trend").scrollLeft=tx;
}
$("#catAll").addEventListener("click",()=>{allCats=!allCats;renderHome()});
function renderGrid(){
  renderHome();
  const s=q.trim().toLowerCase();
  const list=products.filter(p=>focusId!=null?p.id==focusId:((cat==="All"||p.category===cat)&&(!s||p.name.toLowerCase().includes(s)||p.category.toLowerCase().includes(s))));
  $("#empty").style.display=list.length?"none":"block";
  $("#grid").innerHTML=list.map(cardHTML).join("");
}
function totals(){
  let sub=0,cnt=0;
  for(const id in cart){const p=cartP(id);if(p){sub+=pr(p)*cart[id];cnt+=cart[id]}}
  let del=0,kmChg=0;
  if(cnt){
    const base=+S.DELIVERY_CHARGE||0;
    kmChg=(distActive()&&custKm!==null)?Math.round(custKm*(+S.PER_KM_RATE||0)):0;
    const full=Math.max(base,kmChg);
    del=sub>=S.FREE_DELIVERY_ABOVE?Math.max(0,full-base):full; /* free delivery me sirf fixed hissa maaf */
  }
  return {sub,cnt,del,kmChg,km:custKm,total:sub+del};
}
function renderBar(){
  const t=totals();
  $("#bar").classList.toggle("show",t.cnt>0);
  $("#barL").textContent=`${t.cnt} items | ${inr(t.sub)}`;
}
function renderCart(){
  cleanCart();
  const t=totals();
  const ids=Object.keys(cart);
  $("#cartList").innerHTML=ids.length?ids.map(id=>{
    const p=cartP(id),n=cart[id],sz=ksize(id);
    return `<div class="ci">${imgHTML(p)}<div class="nm">${esc(p.name)}<small>${esc(p.unit)}${sz?` • 📏 Size: <b>${esc(sz)}</b>`:""} • ${inr(pr(p))}</small>${S.RESELL_ON?`<label class="rck"><input type="checkbox" data-rck="${p.id}" ${ticked.has(+p.id)?"checked":""}> 💰 Resell karo</label>`:""}</div>
    <div class="step"><button data-dec="${esc(id)}">−</button><span>${n}</span><button data-inc="${esc(id)}">+</button></div>
    <b style="min-width:54px;text-align:right">${inr(pr(p)*n)}</b></div>`}).join(""):`<p style="text-align:center;color:var(--mu);padding:24px">Cart khali hai / कार्ट खाली है</p>`;
  const saved=Object.keys(cart).reduce((a,k)=>{const p=cartP(k);return a+Math.max(0,(+p.mrp||0)-pr(p))*cart[k]},0);
  $("#bill").innerHTML=`${saved?`<div class="saved"><span>MRP se aapki bachat / बचत</span><span>${inr(saved)}</span></div>`:""}<div><span>Items total / सामान</span><span>${inr(t.sub)}</span></div>
  <div><span>Delivery / डिलीवरी</span><span>${t.del?inr(t.del):"FREE"}</span></div>
  ${t.cnt&&distActive()?`<div style="font-size:12px;color:var(--mu)"><span>${t.km!==null?`📏 Doori ~${t.km.toFixed(1)} km × ${inr(S.PER_KM_RATE)} = ${inr(t.kmChg)} (kam se kam ${inr(S.DELIVERY_CHARGE)})`:"📍 Door ke hisab se charge ke liye neeche location dein"}</span></div>`:""}
  ${t.cnt&&t.sub<S.FREE_DELIVERY_ABOVE?`<div style="font-size:12px;color:var(--mu)"><span>${inr(S.FREE_DELIVERY_ABOVE-t.sub)} aur lo, ${inr(S.DELIVERY_CHARGE)} delivery free!</span></div>`:""}
  <div class="gt"><span>Grand Total / कुल</span><span>${inr(t.total)}</span></div>`;
  const w=$("#minWarn");
  if(t.cnt&&t.sub<S.MIN_ORDER){w.style.display="block";w.textContent=`⚠️ Minimum order ${inr(S.MIN_ORDER)} hai. ${inr(S.MIN_ORDER-t.sub)} ka aur saman jodein. / न्यूनतम ऑर्डर ${inr(S.MIN_ORDER)}`}
  else w.style.display="none";
  renderPayBox();
}
function refresh(){cleanCart();pruneMargins();save("kirana_cart",cart);renderGrid();renderBar();if($("#cartOv").classList.contains("open")){renderCart();if(!Object.keys(cart).length)setTimeout(()=>$("#cartOv").classList.remove("open"),400)}}
function change(id,d){const p=cartP(id);if(!p||!p.inStock)return;cart[id]=Math.max(0,(cart[id]||0)+d);if(!cart[id])delete cart[id];refresh()}

/* events */
document.addEventListener("click",e=>{
  const b=e.target.closest("button,#bar");if(!b)return;
  if(b.dataset.add)change(b.dataset.add,1);
  else if(b.dataset.inc)change(b.dataset.inc,1);
  else if(b.dataset.dec)change(b.dataset.dec,-1);
  else if(b.dataset.sz){selSize[b.dataset.sz]=b.dataset.v;renderCard(b.dataset.sz)}
  else if(b.dataset.need){
    toast("📏 Pehle size chuniye / साइज़ चुनें");
    const r=b.closest(".card").querySelector(".szs");
    if(r){r.classList.remove("need");void r.offsetWidth;r.classList.add("need");setTimeout(()=>r.classList.remove("need"),1200)}
  }
  else if(b.dataset.cat){
    clearFocus();cat=b.dataset.cat;renderChips();renderGrid();
    if(cat!=="All")window.scrollTo({top:$("#grid").getBoundingClientRect().top+window.scrollY-document.querySelector("header").offsetHeight,behavior:"smooth"});
  }
  else if(b.dataset.close)$("#"+b.dataset.close).classList.remove("open");
  else if(b.dataset.tab)showTab(b.dataset.tab);
  else if(b.id==="bar"){renderCart();$("#cartOv").classList.add("open")}
});
document.querySelectorAll(".ov").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)o.classList.remove("open")}));
/* autosuggest: category + products */
const sug=$("#sug");
function hideSug(){sug.style.display="none"}
function showSug(){
  const s=q.trim().toLowerCase();
  if(!s){hideSug();return}
  const rank=t=>{t=String(t).toLowerCase();return t.startsWith(s)?0:t.split(/\s+/).some(w=>w.startsWith(s))?1:t.includes(s)?2:9};
  const sc=p=>Math.min(rank(p.name),rank(p.category)<9?2:9);
  const cs=cats.filter(c=>rank(c)<9).sort((a,b)=>rank(a)-rank(b)).slice(0,3);
  const ps=products.filter(p=>sc(p)<9).sort((a,b)=>sc(a)-sc(b)).slice(0,6);
  if(!cs.length&&!ps.length){hideSug();return}
  let h="";
  if(cs.length)h+=`<div class="sgh">Categories</div>`+cs.map(c=>`<div class="sg" data-sc="${esc(c)}"><span class="sgi">🗂️</span><div class="sgn">${esc(c)}<small>Poori category dekhein</small></div></div>`).join("");
  if(ps.length)h+=`<div class="sgh">Products</div>`+ps.map(p=>`<div class="sg ${p.inStock?"":"off"}" data-sp="${p.id}">${imgHTML(p)}<div class="sgn">${esc(p.name)}<small>${esc(p.category)} • ${esc(p.unit)}${p.inStock?"":" • Khatam"}</small></div><b>${inr(pr(p))}</b></div>`).join("");
  sug.innerHTML=h;sug.style.display="block";
}
$("#search").addEventListener("input",e=>{clearFocus();q=e.target.value;renderGrid();showSug()});
$("#search").addEventListener("focus",showSug);
$("#search").addEventListener("keydown",e=>{if(e.key==="Enter"){hideSug();e.target.blur()}else if(e.key==="Escape")hideSug()});
sug.addEventListener("mousedown",e=>e.preventDefault());
sug.addEventListener("click",e=>{
  const it=e.target.closest(".sg");if(!it)return;clearFocus();
  if(it.dataset.sc){cat=it.dataset.sc;q="";$("#search").value=""}
  else if(it.dataset.sp){const p=byId(it.dataset.sp);if(!p)return;cat="All";q=p.name;$("#search").value=p.name}
  renderChips();renderGrid();hideSug();$("#search").blur();
});
document.addEventListener("click",e=>{if(!e.target.closest("#sw"))hideSug()});

/* payment box */
function payMode(){return document.querySelector("input[name=pay]:checked").value}
function renderPayBox(){
  const m=payMode(),b=$("#payBox"),t=totals();
  if(m==="UPI"){
    b.style.display="block";
    const link=`upi://pay?pa=${encodeURIComponent(S.UPI_ID)}&pn=${encodeURIComponent(S.SHOP_NAME)}&am=${t.total}&cu=INR`;
    b.innerHTML=`UPI ID: <b>${esc(S.UPI_ID)}</b><br><a href="${esc(link)}">📲 UPI app me ${inr(t.total)} pay karo</a><br><small>Payment ke baad screenshot WhatsApp par bhejein.</small>`;
  }else if(m==="QR Scanner"){
    b.style.display="block";
    b.innerHTML=S.QR_IMAGE_URL?`QR scan karke <b>${inr(t.total)}</b> pay karein<br><img src="${esc(S.QR_IMAGE_URL)}" alt="QR">`:`QR abhi set nahi hai. UPI ID: <b>${esc(S.UPI_ID)}</b> par pay karein.`;
    b.innerHTML+=`<br><small>Payment ke baad screenshot WhatsApp par bhejein.</small>`;
  }else b.style.display="none";
}
document.querySelectorAll("input[name=pay]").forEach(r=>r.addEventListener("change",renderPayBox));

/* location */
let locLink="";
$("#locBtn").addEventListener("click",()=>{
  const m=$("#locMsg");
  if(!navigator.geolocation){m.textContent="❌ Aapka browser location support nahi karta.";return}
  m.textContent="⏳ Location dhoondh rahe hain...";
  navigator.geolocation.getCurrentPosition(pos=>{
    locLink=`https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
    m.textContent="✅ Location mil gayi: "+locLink;
    if(distActive()){custKm=kmBetween(+S.SHOP_LAT,+S.SHOP_LNG,pos.coords.latitude,pos.coords.longitude)*(+S.ROAD_FACTOR||1);renderCart();renderBar()}
  },()=>{m.textContent="❌ Location nahi mili. Permission allow karein ya pata likhein."},{enableHighAccuracy:true,timeout:15000});
});

/* order */
$("#waBtn").addEventListener("click",()=>{
  cleanCart();
  const t=totals(),name=$("#fName").value.trim(),phone=$("#fPhone").value.trim(),addr=$("#fAddr").value.trim(),note=$("#fNote").value.trim();
  if(!t.cnt)return toast("Cart khali hai / कार्ट खाली है");
  if(t.sub<S.MIN_ORDER)return toast(`Minimum order ${inr(S.MIN_ORDER)} hai`);
  if(name.length<2)return toast("Naam likhein / नाम लिखें");
  if(!/^[6-9]\d{9}$/.test(phone))return toast("Sahi 10 digit phone number likhein");
  if(addr.length<8)return toast("Pura pata likhein / पूरा पता लिखें");
  if(distActive()&&custKm===null)return toast("📍 Pehle 'Meri location use karo' dabayein, taaki doori ka charge lag sake");
  const lines=Object.keys(cart).map((id,i)=>{const p=cartP(id),n=cart[id],sz=ksize(id);return `${i+1}. ${p.name} (${p.unit})${sz?` [Size: ${sz}]`:""} x ${n} = ${inr(pr(p)*n)}`});
  saveAddr();
  const rl=resLines();
  const msg=[`🛒 *Naya Order - ${S.SHOP_NAME}*`,"",
   `👤 Naam: ${name}`,`📞 Phone: ${phone}`,`🏠 Pata: ${addr}`,`📍 Location: ${locLink||"Nahi di"}`,...(distActive()&&t.km!==null?[`📏 Doori: ~${t.km.toFixed(1)} km`]:[]),"",
   "*Items:*",...lines,"",...rl,
   `Subtotal: ${inr(t.sub)}`,`Delivery: ${t.del?inr(t.del):"FREE"}`,`*Total: ${inr(t.total)}*`,
   `💳 Payment: ${payMode()}`,`📝 Note: ${note||"-"}`].join("\n");
  window.open(`https://wa.me/${S.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");
  /* order bhejne ke baad cart khali */
  Object.keys(cart).forEach(id=>{const q=+pid(id);if(!ordered.includes(q))ordered.push(q);delete margins[q]});
  save("kirana_ordered",ordered);if(!Object.keys(margins).length)ref=null;saveRef();
  ticked.clear();cart={};$("#fNote").value="";
  refresh();
  toast("✅ Order WhatsApp par bhej diya gaya");
});

/* ================= ADMIN ================= */
let taps=0,tapT;
$("#logo").addEventListener("click",()=>{
  taps++;clearTimeout(tapT);tapT=setTimeout(()=>taps=0,1200);
  if(taps>=15){taps=0;const pw=prompt("Admin password:");if(pw===null)return;
    if(pw===S.ADMIN_PASSWORD){openAdmin()}else toast("❌ Galat password")}
});
function showTab(id){
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.tab===id));
  document.querySelectorAll(".pane").forEach(p=>p.classList.toggle("on",p.id===id));
}
function openAdmin(){
  showTab("pProd");clearForm();renderAdm();renderTrendAdm();renderCats();fillSettings();
    $("#admOv").classList.add("open");
}

/* --- products --- */
function fillCatSelect(sel){
  const cur=$("#aCat").value;
  $("#aCat").innerHTML=cats.map(c=>`<option>${esc(c)}</option>`).join("");
  if(sel&&cats.includes(sel))$("#aCat").value=sel;else if(cats.includes(cur))$("#aCat").value=cur;
}
function clearForm(){
  $("#aId").value="";$("#aName").value="";$("#aPrice").value="";$("#aMrp").value="";$("#aUnit").value="";setImgRows([]);$("#aVid").value="";$("#aStock").checked=true;
  fillCatSelect();sizeUI(guessType($("#aCat").value),null);$("#admTitle").textContent="Naya Product Jodo";
}
function persist(){save("kirana_products",products);cleanCart();save("kirana_cart",cart);renderGrid();renderBar();renderAdm();renderTrendAdm()}
function renderAdm(){
  const f=$("#aFind").value.trim().toLowerCase();
  const list=products.filter(p=>!f||p.name.toLowerCase().includes(f)||p.category.toLowerCase().includes(f));
  $("#pCount").textContent=products.length;
  $("#admList").innerHTML=list.map(p=>`<div class="ar"><div class="nm"><b>${esc(p.name)}</b><br><small>${esc(p.category)} • ${esc(p.unit)} • ${inr(p.price)} • ${p.inStock?"✅ Stock":"🚫 Khatam"}${hasSizes(p)?` • 📏 ${esc(p.sizes.join(", "))}`:""}${p.video?" • 🎬":""}</small></div>
  <button data-ae="${p.id}">✏️</button><button data-as="${p.id}">${p.inStock?"🚫":"✅"}</button><button data-ad="${p.id}">🗑️</button></div>`).join("")||`<p class="hint">Koi product nahi.</p>`;
}
$("#aFind").addEventListener("input",renderAdm);
$("#admList").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.ae){const p=byId(b.dataset.ae);fillCatSelect(p.category);$("#aId").value=p.id;$("#aName").value=p.name;$("#aPrice").value=p.price;$("#aMrp").value=p.mrp||"";$("#aUnit").value=p.unit;setImgRows(imgsOf(p));$("#aVid").value=p.video||"";$("#aStock").checked=p.inStock;sizeUI(hasSizes(p)?(p.sizeType||guessType(p.category)||"cloth"):guessType(p.category),hasSizes(p)?p.sizes:null);$("#admTitle").textContent="Edit: "+p.name;$("#admForm").scrollIntoView({behavior:"smooth"})}
  else if(b.dataset.as){const p=byId(b.dataset.as);p.inStock=!p.inStock;persist()}
  else if(b.dataset.ad){const p=byId(b.dataset.ad);if(confirm(`"${p.name}" delete karein?`)){products=products.filter(x=>x.id!=p.id);persist()}}
});
$("#aSave").addEventListener("click",()=>{
  const name=$("#aName").value.trim(),price=parseFloat($("#aPrice").value),unit=$("#aUnit").value.trim(),category=$("#aCat").value;
  if(!cats.length)return toast("Pehle Categories tab me category banayein");
  if(!name||isNaN(price)||price<0||!unit)return toast("Naam, price aur unit zaroori hain");
  const mrp=parseFloat($("#aMrp").value)||0;
  if(mrp&&mrp<price)return toast("MRP, price se kam nahi ho sakta");
  const sz=readSizes(),vid=$("#aVid").value.trim();
  if(vid&&!isUrl(vid))return toast("Video link https:// se shuru hona chahiye");
  if(sz.type&&!sz.sizes.length)return toast("Kam se kam ek size chuniye");
  const imgs=readImgs();
  if(imgs.some(u=>!isUrl(u)))return toast("Photo link https:// se shuru hona chahiye");
  const data={name,category,price,unit,image:imgs[0]||"",inStock:$("#aStock").checked};
  if(vid)data.video=vid;
  if(mrp)data.mrp=mrp;
  if(imgs.length>1)data.images=imgs;
  if(sz.sizes.length){data.sizeType=sz.type;data.sizes=sz.sizes}
  const id=$("#aId").value;
  if(id){const p=byId(id);Object.assign(p,data);if(!vid)delete p.video;if(!mrp)delete p.mrp;if(imgs.length<2)delete p.images;if(!sz.sizes.length){delete p.sizes;delete p.sizeType}}
  else{products.push({id:Math.max(0,...products.map(p=>p.id))+1,...data})}
  persist();clearForm();toast("✅ Save ho gaya");
});
$("#aClear").addEventListener("click",clearForm);
/* product photos (admin) */
function addImgRow(url){
  const row=document.createElement("div");row.className="irow";
  row.innerHTML=`<img alt=""><input type="url" class="aImgU" placeholder="https://..."><button type="button" data-first aria-label="Main photo banao">⭐</button><button type="button" data-rm aria-label="Photo hatao">✕</button>`;
  const inp=row.querySelector("input"),im=row.querySelector("img");
  const show=()=>{const u=inp.value.trim();if(u){im.src=u;im.style.visibility="visible"}else{im.removeAttribute("src");im.style.visibility="hidden"}};
  im.onerror=()=>{im.style.visibility="hidden"};
  inp.value=url||"";inp.addEventListener("input",show);show();
  $("#aImgs").appendChild(row);
  return inp;
}
function setImgRows(list){$("#aImgs").innerHTML="";(list.length?list:[""]).forEach(addImgRow)}
const readImgs=()=>[...new Set([...document.querySelectorAll(".aImgU")].map(i=>i.value.trim()).filter(Boolean))];
$("#aImgAdd").addEventListener("click",()=>addImgRow("").focus());
$("#aImgs").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const row=b.parentElement;
  if(b.hasAttribute("data-first"))$("#aImgs").prepend(row);
  else{row.remove();if(!$("#aImgs").children.length)addImgRow("")}
});
/* size options (admin) */
function sizeUI(type,sizes){
  $("#aSizeType").value=type||"";
  const set=SIZE_SETS[type]||[],have=sizes?new Set(sizes):null;
  $("#aSizeOpts").innerHTML=set.map(s=>`<label class="szck"><input type="checkbox" value="${esc(s)}" ${(!have||have.has(s))?"checked":""}><span>${esc(s)}</span></label>`).join("");
  $("#aSizeX").value=sizes?sizes.filter(s=>!set.includes(s)).join(", "):"";
  $("#aSizeMore").style.display=type?"block":"none";
}
function readSizes(){
  const t=$("#aSizeType").value;if(!t)return{type:"",sizes:[]};
  const a=[...document.querySelectorAll("#aSizeOpts input:checked")].map(i=>i.value);
  const x=$("#aSizeX").value.split(/[,\n]/).map(s=>s.replace(/~/g,"").trim()).filter(s=>s&&s.length<=12);
  return{type:t,sizes:[...new Set([...a,...x])].slice(0,20)};
}
$("#aSizeType").addEventListener("change",()=>sizeUI($("#aSizeType").value,null));
$("#aCat").addEventListener("change",()=>sizeUI(guessType($("#aCat").value),null));

/* --- trending --- */
function renderTrendAdm(){
  $("#tProd").innerHTML=products.filter(p=>!p.trend).map(p=>`<option value="${p.id}">${esc(p.name)} (${inr(p.price)})</option>`).join("");
  $("#trendList").innerHTML=products.filter(p=>p.trend).map(p=>`<div class="ar"><div class="nm"><b>${esc(p.name)}</b><br><small>${esc(p.trend)}</small></div><button type="button" data-tr="${p.id}">🗑️</button></div>`).join("")||`<p class="hint">Abhi koi trending product nahi.</p>`;
}
$("#tAdd").addEventListener("click",()=>{
  const p=byId($("#tProd").value);if(!p)return toast("Koi product chuniye");
  p.trend=$("#tBadge").value;persist();toast("✅ Trending me jud gaya");
});
$("#trendList").addEventListener("click",e=>{
  const b=e.target.closest("[data-tr]");if(!b)return;
  delete byId(b.dataset.tr).trend;persist();
});
/* --- categories --- */
/* gallery photo ko chhota (240px) karke save karta hai */
function pickCatPhoto(c){
  const f=document.createElement("input");f.type="file";f.accept="image/*";
  f.onchange=()=>{
    if(!f.files[0])return;
    const im=new Image(),u=URL.createObjectURL(f.files[0]);
    im.onload=()=>{
      const side=Math.min(im.width,im.height),cv=document.createElement("canvas");cv.width=cv.height=240;
      const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,240,240);
      g.drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,0,0,240,240);
      URL.revokeObjectURL(u);
      S.CATEGORY_IMAGES={...S.CATEGORY_IMAGES,[c]:cv.toDataURL("image/jpeg",.8)};
      save("kirana_settings",S);renderHome();renderCats();toast("✅ Photo save");
    };
    im.onerror=()=>toast("⚠️ Ye photo nahi khul rahi");
    im.src=u;
  };
  f.click();
}
function saveCats(){save("kirana_cats",cats);if(cat!=="All"&&!cats.includes(cat))cat="All";renderChips();renderGrid();renderCats();fillCatSelect()}
function renderCats(){
  $("#catList").innerHTML=cats.map((c,i)=>{
    const n=products.filter(p=>p.category===c).length;
    return `<div class="ar">${catImg(c)?`<img src="${esc(catImg(c))}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px">`:""}<div class="nm"><b>${esc(c)}</b><br><small>${n} products</small></div>
    <button data-cu="${i}" ${i===0?"disabled":""}>⬆️</button><button data-cf="${i}" title="Photo upload">📷</button><button data-ci="${i}" title="Photo link">🔗</button><button data-ce="${i}">✏️</button><button data-cd="${i}">🗑️</button></div>`}).join("")||`<p class="hint">Koi category nahi.</p>`;
}
$("#cAdd").addEventListener("click",()=>{
  const n=$("#cNew").value.trim();
  if(!n)return toast("Category ka naam likhein");
  if(cats.some(c=>c.toLowerCase()===n.toLowerCase()))return toast("Ye category pehle se hai");
  cats.push(n);$("#cNew").value="";saveCats();toast("✅ Category jud gayi");
});
$("#catList").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||b.disabled)return;
  if(b.dataset.cu){const i=+b.dataset.cu;[cats[i-1],cats[i]]=[cats[i],cats[i-1]];saveCats()}
  else if(b.dataset.cf){pickCatPhoto(cats[+b.dataset.cf])}
  else if(b.dataset.ci){
    const c=cats[+b.dataset.ci],u=prompt("Category photo ka https link (khali = apne aap):",(S.CATEGORY_IMAGES||{})[c]||"");
    if(u===null)return;const v=u.trim();
    if(v&&!isUrl(v))return toast("Link https:// se shuru hona chahiye");
    const m={...S.CATEGORY_IMAGES};if(v)m[c]=v;else delete m[c];
    S.CATEGORY_IMAGES=m;save("kirana_settings",S);renderHome();renderCats();toast("✅ Photo save");
  }
  else if(b.dataset.ce){
    const i=+b.dataset.ce,old=cats[i],nn=prompt("Category ka naya naam:",old);
    if(nn===null)return;const n=nn.trim();
    if(!n||n===old)return;
    if(cats.some((c,j)=>j!==i&&c.toLowerCase()===n.toLowerCase()))return toast("Ye naam pehle se hai");
    cats[i]=n;products.forEach(p=>{if(p.category===old)p.category=n});
    if((S.CATEGORY_IMAGES||{})[old]){const m={...S.CATEGORY_IMAGES};m[n]=m[old];delete m[old];S.CATEGORY_IMAGES=m;save("kirana_settings",S)}
    if(cat===old)cat=n;
    save("kirana_products",products);saveCats();renderAdm();toast("✅ Naam badal gaya");
  }
  else if(b.dataset.cd){
    const i=+b.dataset.cd,old=cats[i],n=products.filter(p=>p.category===old).length;
    if(n){
      if(cats.length<2)return toast("Aakhri category nahi hata sakte jab tak products hain");
      const to=cats.find(c=>c!==old);
      if(!confirm(`"${old}" delete karein?\nIske ${n} products "${to}" me chale jaayenge.`))return;
      products.forEach(p=>{if(p.category===old)p.category=to});
      save("kirana_products",products);
    }else if(!confirm(`"${old}" delete karein?`))return;
    cats.splice(i,1);saveCats();renderAdm();toast("🗑️ Category hat gayi");
  }
});

/* --- settings --- */
let qrTmp="";
function showQr(){
  const im=$("#qrPrev");
  if(qrTmp){im.src=qrTmp;im.style.display="block"}else{im.removeAttribute("src");im.style.display="none"}
}
function fillSettings(){
  $("#sName").value=S.SHOP_NAME;$("#sTag").value=S.SHOP_TAGLINE;$("#sWa").value=S.WHATSAPP_NUMBER;
  $("#sDel").value=S.DELIVERY_CHARGE;$("#sFree").value=S.FREE_DELIVERY_ABOVE;$("#sMin").value=S.MIN_ORDER;$("#sDistOn").checked=!!S.DISTANCE_ON;$("#sPerKm").value=S.PER_KM_RATE;$("#sRoad").value=S.ROAD_FACTOR;$("#sShopLat").value=S.SHOP_LAT===null?"":S.SHOP_LAT;$("#sShopLng").value=S.SHOP_LNG===null?"":S.SHOP_LNG;
  $("#sUpi").value=S.UPI_ID;$("#sResOn").checked=!!S.RESELL_ON;$("#sResMax").value=S.RESELL_MAX;$("#sPw").value="";$("#sQrFile").value="";
  qrTmp=S.QR_IMAGE_URL||"";
  $("#sQr").value=qrTmp.startsWith("data:")?"(uploaded image)":qrTmp;
  showQr();
  const pl=promoNorm(S.PROMO_IMAGES);
  document.querySelectorAll(".pf").forEach((row,i)=>{
    row.querySelector(".sPromo").value=pl[i]?pl[i].img:"";
    row.querySelector(".sPromoLink").value=pl[i]?pl[i].link:"";
    showPf(row);
  });
}
$("#promoFields").innerHTML=[1,2,3,4,5].map(n=>`<div class="pf"><div class="pfi"><input type="text" class="sPromo" placeholder="Image ${n} link (https://...)"><input type="text" class="sPromoLink" placeholder="Click karne par kholne wala link (optional)"></div><img class="pfp" alt=""></div>`).join("");
function showPf(row){
  const u=row.querySelector(".sPromo").value.trim(),im=row.querySelector(".pfp");
  if(u){im.src=u;im.style.display="block"}else{im.removeAttribute("src");im.style.display="none"}
}
document.querySelectorAll(".pf").forEach(row=>row.querySelector(".sPromo").addEventListener("input",()=>showPf(row)));
$("#sPromoClear").addEventListener("click",()=>document.querySelectorAll(".pf").forEach(row=>{row.querySelector(".sPromo").value="";row.querySelector(".sPromoLink").value="";showPf(row)}));
$("#sQr").addEventListener("input",e=>{qrTmp=e.target.value.trim();showQr()});
$("#sQrFile").addEventListener("change",e=>{
  const f=e.target.files[0];if(!f)return;
  if(f.size>500*1024){e.target.value="";return toast("Photo 500 KB se badi hai, chhoti rakhein")}
  const r=new FileReader();
  r.onload=()=>{qrTmp=r.result;$("#sQr").value="(uploaded image)";showQr()};
  r.readAsDataURL(f);
});
$("#sQrClear").addEventListener("click",()=>{qrTmp="";$("#sQr").value="";$("#sQrFile").value="";showQr()});
$("#sShopLoc").addEventListener("click",()=>{
  if(!navigator.geolocation)return toast("Browser location support nahi karta");
  toast("⏳ Location dhoondh rahe hain...");
  navigator.geolocation.getCurrentPosition(pos=>{
    $("#sShopLat").value=pos.coords.latitude.toFixed(6);$("#sShopLng").value=pos.coords.longitude.toFixed(6);
    toast("✅ Dukan ki location mil gayi - Save dabayein");
  },()=>toast("❌ Location nahi mili, permission allow karein"),{enableHighAccuracy:true,timeout:15000});
});
$("#sSave").addEventListener("click",()=>{
  const name=$("#sName").value.trim(),tag=$("#sTag").value.trim(),wa=$("#sWa").value.replace(/\D/g,""),
        del=parseFloat($("#sDel").value),free=parseFloat($("#sFree").value),min=parseFloat($("#sMin").value),
        upi=$("#sUpi").value.trim(),pw=$("#sPw").value;
  if(!name)return toast("Dukan ka naam likhein");
  if(wa.length<10||wa.length>15)return toast("WhatsApp number country code ke saath likhein");
  if([del,free,min].some(v=>isNaN(v)||v<0))return toast("Delivery/Free/Min amount sahi bharein");
  if(pw&&pw.length<6)return toast("Password kam se kam 6 akshar ka rakhein");
  const resOn=$("#sResOn").checked,resMax=parseFloat($("#sResMax").value);
  if(isNaN(resMax)||resMax<0||resMax>100)return toast("Reseller margin % 0 se 100 ke beech rakhein");
  const distOn=$("#sDistOn").checked,perKm=parseFloat($("#sPerKm").value),road=parseFloat($("#sRoad").value);
  const latS=$("#sShopLat").value.trim(),lngS=$("#sShopLng").value.trim(),lat=parseFloat(latS),lng=parseFloat(lngS);
  if(isNaN(perKm)||perKm<0)return toast("Per km charge sahi bharein");
  if(isNaN(road)||road<1||road>3)return toast("Sadak factor 1 se 3 ke beech rakhein");
  if(latS||lngS){if(isNaN(lat)||isNaN(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return toast("Dukan ki latitude/longitude sahi bharein")}
  if(distOn&&(!latS||!lngS))return toast("Doori charge ke liye dukan ki location bharein");
  const rows=[...document.querySelectorAll(".pf")].map(r=>({img:r.querySelector(".sPromo").value.trim(),link:r.querySelector(".sPromoLink").value.trim()}));
  if(rows.some(x=>!x.img&&x.link))return toast("Click link ke saath image ka link bhi bharein");
  const promos=rows.filter(x=>x.img);
  if(promos.some(x=>!isUrl(x.img)||(x.link&&!isUrl(x.link))))return toast("Image aur click link https:// se shuru hone chahiye");
  S.SHOP_NAME=name;S.SHOP_TAGLINE=tag;S.WHATSAPP_NUMBER=wa;S.DELIVERY_CHARGE=del;S.FREE_DELIVERY_ABOVE=free;S.MIN_ORDER=min;S.UPI_ID=upi;
  S.RESELL_ON=resOn;S.RESELL_MAX=resMax;S.DISTANCE_ON=distOn;S.PER_KM_RATE=perKm;S.ROAD_FACTOR=road;S.SHOP_LAT=latS?lat:null;S.SHOP_LNG=lngS?lng:null;S.QR_IMAGE_URL=qrTmp;S.PROMO_IMAGES=promos;delete S.PROMO_IMAGE_URL;
  if(pw)S.ADMIN_PASSWORD=pw;
  save("kirana_settings",S);
  applyHeader();renderBar();renderPayBox();renderGrid();$("#sPw").value="";
  if($("#cartOv").classList.contains("open"))renderCart();
  toast(pw?"✅ Settings + naya password save":"✅ Settings save ho gayi");
});
$("#sReset").addEventListener("click",()=>{
  if(!confirm("Saari settings original par laayein? (Password bhi original ho jayega)"))return;
  S=Object.assign({},DEF);localStorage.removeItem("kirana_settings");
  applyHeader();renderBar();renderGrid();fillSettings();toast("Settings reset ho gayi");
});

/* --- export / reset all --- */
function cfgText(S,cats,products){
  const j=JSON.stringify;
  return `const SHOP_NAME = ${j(S.SHOP_NAME)};
const SHOP_TAGLINE = ${j(S.SHOP_TAGLINE)};
const WHATSAPP_NUMBER = ${j(S.WHATSAPP_NUMBER)};
const DELIVERY_CHARGE = ${S.DELIVERY_CHARGE};
const FREE_DELIVERY_ABOVE = ${S.FREE_DELIVERY_ABOVE};
const MIN_ORDER = ${S.MIN_ORDER};
const UPI_ID = ${j(S.UPI_ID)};
const QR_IMAGE_URL = ${j(S.QR_IMAGE_URL)};
const PROMO_IMAGES = ${j(S.PROMO_IMAGES||[])};
const RESELL_ON = ${!!S.RESELL_ON};
const RESELL_MAX = ${+S.RESELL_MAX||0};
const DISTANCE_ON = ${!!S.DISTANCE_ON};
const PER_KM_RATE = ${+S.PER_KM_RATE||0};
const ROAD_FACTOR = ${+S.ROAD_FACTOR||1};
const SHOP_LAT = ${hasShopLoc()?+S.SHOP_LAT:"null"};
const SHOP_LNG = ${hasShopLoc()?+S.SHOP_LNG:"null"};
const ADMIN_PASSWORD = ${j(S.ADMIN_PASSWORD)};
const CATEGORIES = ${j(cats)};
const CATEGORY_IMAGES = ${j(S.CATEGORY_IMAGES||{})};
const P = t => t;
const PRODUCTS = ${j(products,null,1)};`;
}
function copyText(t,ta){
  const ok=()=>toast("📋 Copy ho gaya");
  const fb=()=>{ta.select();try{document.execCommand("copy");ok()}catch(e){toast("Text select hai, manually copy karein")}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
}
function mkBox(name,text,parent,tag){
  const w=document.createElement("div");w.className="box";w.style.marginTop="12px";
  const h=document.createElement("b");h.textContent="📄 "+name+(tag?" "+tag:"");
  const ta=document.createElement("textarea");ta.readOnly=true;ta.style.cssText="min-height:140px;font-size:12px;margin-top:8px;font-family:monospace";
  ta.value=text||"(Ye file load nahi hui - site ko hosting par kholkar dobara Export karein)";
  const b1=document.createElement("button");b1.className="btn";b1.type="button";b1.textContent="📋 Copy "+name;
  const b2=document.createElement("button");b2.className="btn alt";b2.type="button";b2.textContent="⬇️ Download "+name;
  if(!text){b1.disabled=b2.disabled=true}
  b1.onclick=()=>copyText(text,ta);
  b2.onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  w.append(h,ta,b1,b2);parent.appendChild(w);
}
$("#aExport").addEventListener("click",async()=>{
  const box=$("#aOutBox");box.innerHTML="";
  const cur=cfgText(S,cats,products),orig=cfgText(DEF,CATEGORIES,PRODUCTS),changed=cur!==orig;
  const st=document.createElement("div");st.className="hint";st.style.cssText="font-size:13px;margin-top:10px";
  st.textContent=changed
    ?"✅ Admin panel se badlav mile. Admin se jo bhi badalta hai (products, categories, settings, resell) wo config.js me aata hai. Neeche config.js ka naya code hai - purani config.js ki jagah paste karein."
    :"ℹ️ Admin panel se abhi koi badlav nahi hua. config.js wahi purani hai.";
  box.appendChild(st);
  mkBox("config.js",cur,box,changed?"(✏️ naya / badla hua)":"(koi badlav nahi)");
  const d=document.createElement("details");d.style.marginTop="14px";
  const sm=document.createElement("summary");sm.textContent="Baaki files: index.html, style.css, app.js (admin se inme koi badlav nahi hota)";sm.style.cssText="font-size:13px;font-weight:600;cursor:pointer;padding:8px 0";
  d.appendChild(sm);box.appendChild(d);
  let loaded=false;
  d.addEventListener("toggle",async()=>{
    if(!d.open||loaded)return;loaded=true;
    const note=document.createElement("div");note.className="hint";note.textContent="⏳ Load ho raha hai...";d.appendChild(note);
    let failed=false;
    for(const name of ["index.html","style.css","app.js"]){
      let t="";
      try{const r=await fetch(name,{cache:"no-store"});if(!r.ok)throw 0;t=await r.text()}catch(e){failed=true}
      mkBox(name,t,d);
    }
    note.textContent=failed?"⚠️ Kuch files load nahi hui (site hosting par kholein).":"Ye files abhi site par jaisi hain waisi hi hain.";
  });
  box.scrollIntoView({behavior:"smooth"});
  toast(changed?"✅ Badlav ka naya code taiyar":"Koi badlav nahi mila");
});

$("#aReset").addEventListener("click",()=>{
  if(!confirm("Products, categories aur settings SAB original par laayein?"))return;
  ["kirana_products","kirana_cats","kirana_settings"].forEach(k=>localStorage.removeItem(k));
  products=PRODUCTS.map(p=>({...p}));cats=[...CATEGORIES];S=Object.assign({},DEF);cat="All";
  applyHeader();persist();saveCats();fillSettings();toast("Sab kuch reset ho gaya");
});

/* ================= RESELL ================= */
let resId=null;
function saveRef(){save("kirana_margins",margins);save("kirana_ref",ref)}
function renderRef(){
  const b=$("#refBar");
  if(focusId==null){b.style.display="none";return}
  $("#refTxt").textContent=(ref&&ref.link&&ref.name)?`🤝 ${ref.name} ne aapke liye ye product bheja hai`:"🔗 Shared product";
  b.style.display="flex";
}
function clearFocus(){if(focusId==null)return;focusId=null;pruneMargins();renderRef()}
$("#cartList").addEventListener("change",e=>{
  const c=e.target.closest("[data-rck]");if(!c)return;
  const id=+c.dataset.rck;
  if(c.checked){ticked.add(id);openResell(id)}
  else{
    ticked.delete(id);
    if(ref&&ref.link===false&&margins[id]!==undefined){delete margins[id];saveRef()}
    refresh();
  }
});
function syncTick(){
  if(resId!=null&&!(margins[resId]!==undefined&&ref&&ref.link===false))ticked.delete(+resId);
  if($("#cartOv").classList.contains("open"))renderCart();
}
document.querySelector('[data-close="resOv"]').addEventListener("click",syncTick);
$("#resOv").addEventListener("click",e=>{if(e.target===$("#resOv"))syncTick()});
$("#refAll").addEventListener("click",()=>{clearFocus();renderGrid()});
function resLines(){
  if(!S.RESELL_ON||!ref||!Object.keys(cart).some(id=>margins[pid(id)]!==undefined))return[];
  let m=0;for(const id in cart)m+=(margins[pid(id)]||0)*cart[id];
  const t=totals();
  return["🤝 *RESELL ORDER*",`Reseller: ${ref.name} (${ref.phone})`,`Reseller UPI: ${ref.upi||"-"}`,`Dukan ka maal: ${inr(t.sub-m)}`,`Reseller margin: ${inr(m)}`,""];
}
function openResell(id){
  const p=byId(id);if(!p||!S.RESELL_ON)return;
  resId=p.id;
  $("#rMini").innerHTML=`${imgHTML(p)}<div><b>${esc(p.name)}</b><br><small>${esc(p.unit)} • Dukan ka rate ${inr(p.price)}</small></div>`;
  $("#rName").value=me.name||"";$("#rPhone").value=me.phone||"";$("#rUpi").value=me.upi||"";
  $("#rMax").textContent=maxMargin(p);$("#rMargin").value="";
  calcRes();$("#resOv").classList.add("open");
}
function calcRes(){
  const p=byId(resId);if(!p)return null;
  const m=Math.round(parseFloat($("#rMargin").value)||0),max=maxMargin(p),ok=m>=0&&m<=max;
  $("#rCalc").innerHTML=ok?`Customer ko price: <b>${inr(p.price+m)}</b><br>Aapki kamai: <b>${inr(m)}</b> per piece`:`⚠️ Margin 0 se ${inr(max)} ke beech rakhein`;
  return ok?{p,m}:null;
}
function resInput(){
  const c=calcRes();if(!c){toast("Margin sahi rakhein");return null}
  const name=$("#rName").value.trim(),phone=$("#rPhone").value.trim();
  if(name.length<2){toast("Apna naam likhein");return null}
  if(!/^[6-9]\d{9}$/.test(phone)){toast("Sahi 10 digit phone likhein");return null}
  const upi=$("#rUpi").value.trim();
  if(!upiOk(upi)){toast("Sahi UPI ID likhein (jaise name@bank)");return null}
  me={name,phone,upi};save("kirana_reseller",me);
  return {...c,name,phone,upi};
}
function resLink(r){
  const base=location.href.split("#")[0].split("?")[0];
  return `${base}?p=${r.p.id}&rn=${encodeURIComponent(r.name)}&rp=${r.phone}&rm=${r.m}&ru=${encodeURIComponent(r.upi)}`;
}
$("#rMargin").addEventListener("input",calcRes);
$("#rShare").addEventListener("click",()=>{
  const r=resInput();if(!r)return;
  const msg=`🛍️ *${r.p.name}* (${r.p.unit})\n💰 Sirf ${inr(r.p.price+r.m)}\n🏠 Ghar tak delivery - ${S.SHOP_NAME}\n\n👉 Order karein: ${resLink(r)}`;
  window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank");
});
$("#rCopy").addEventListener("click",()=>{
  const r=resInput();if(!r)return;
  const link=resLink(r);
  const fb=()=>{const t=document.createElement("textarea");t.value=link;document.body.appendChild(t);t.select();try{document.execCommand("copy");toast("🔗 Link copy ho gaya")}catch(e){toast("Copy nahi hua")}t.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(link).then(()=>toast("🔗 Link copy ho gaya"),fb);else fb();
});
$("#rSelf").addEventListener("click",()=>{
  const r=resInput();if(!r)return;
  margins[r.p.id]=r.m;ref={name:r.name,phone:r.phone,upi:r.upi,link:false};saveRef();
  if(!inCart(r.p.id)&&!hasSizes(r.p))cart[r.p.id]=1;ticked.add(+r.p.id);
  refresh();$("#resOv").classList.remove("open");renderCart();$("#cartOv").classList.add("open");
  toast("✅ Cart me jud gaya - apne customer ka pata bharein");
});
/* resell link se aaya customer */
(function(){
  if(!S.RESELL_ON)return;
  const u=new URLSearchParams(location.search),id=u.get("p");
  if(!id)return;
  const p=byId(id);if(!p)return;
  focusId=p.id;
  const name=(u.get("rn")||"").trim().slice(0,40),phone=(u.get("rp")||"").replace(/\D/g,"").slice(0,10);
  const upi=(u.get("ru")||"").trim().slice(0,60);
  if(name.length>=2&&/^[6-9]\d{9}$/.test(phone)&&upiOk(upi)){
    let m=Math.round(parseFloat(u.get("rm")));if(!(m>=0))m=0;
    margins[p.id]=Math.min(m,maxMargin(p));ref={name,phone,upi,link:true};saveRef();
  }
  renderRef();
})();
pruneMargins();

/* init */
applyHeader();
cleanCart();
renderChips();renderGrid();renderBar();
                                                         

/* ================= SAMAN MANGWAO ================= */
function reqCharge(){
  const qty=Math.max(1,parseInt($("#qQty").value)||1),price=Math.max(0,parseFloat($("#qPrice").value)||0),sub=price*qty;
  const base=+S.DELIVERY_CHARGE||0;
  const full=Math.max(base,(distActive()&&custKm!==null)?Math.round(custKm*(+S.PER_KM_RATE||0)):0);
  const del=price&&sub>=S.FREE_DELIVERY_ABOVE?Math.max(0,full-base):full;
  return {qty,price,sub,del,wait:distActive()&&custKm===null};
}
function reqBill(){
  const c=reqCharge(),d=c.wait?"Location dene par pata chalega":c.del?inr(c.del):"FREE";
  $("#qBill").innerHTML=`<div><span>Saman (andaazan)</span><span>${c.price?inr(c.sub):"Dukan batayegi"}</span></div><div><span>Delivery</span><span>${d}</span></div>${c.price&&!c.wait?`<div class="gt"><span>Andaazan total</span><span>${inr(c.sub+c.del)}</span></div>`:""}`;
}
$("#reqBtn").addEventListener("click",()=>{
  $("#qCat").innerHTML=[...cats,"Other / अन्य"].map(c=>`<option>${esc(c)}</option>`).join("");
  [["#qName","#fName"],["#qPhone","#fPhone"],["#qAddr","#fAddr"]].forEach(([a,b])=>{if(!$(a).value)$(a).value=$(b).value});
  renderAddrs();
  if(q&&!$("#qProd").value&&$("#empty").style.display==="block")$("#qProd").value=q.trim();
  $("#qLocMsg").textContent=locLink?"✅ Location mil gayi":"";
  reqBill();$("#reqOv").classList.add("open");
});
["#qQty","#qPrice"].forEach(s=>$(s).addEventListener("input",reqBill));
$("#qLoc").addEventListener("click",()=>{
  const m=$("#qLocMsg");
  if(!navigator.geolocation){m.textContent="❌ Browser location support nahi karta.";return}
  m.textContent="⏳ Location dhoondh rahe hain...";
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude:a,longitude:b}=pos.coords;
    locLink=`https://www.google.com/maps?q=${a},${b}`;
    if(distActive())custKm=kmBetween(+S.SHOP_LAT,+S.SHOP_LNG,a,b)*(+S.ROAD_FACTOR||1);
    m.textContent="✅ Location mil gayi";reqBill();renderBar();
  },()=>{m.textContent="❌ Location nahi mili. Permission allow karein."},{enableHighAccuracy:true,timeout:15000});
});
$("#qSend").addEventListener("click",()=>{
  const prod=$("#qProd").value.trim(),name=$("#qName").value.trim(),phone=$("#qPhone").value.trim(),addr=$("#qAddr").value.trim();
  if(prod.length<2)return toast("Product ka naam likhein");
  if(!(parseInt($("#qQty").value)>=1))return toast("Quantity likhein");
  if(name.length<2)return toast("Apna naam likhein");
  if(!/^[6-9]\d{9}$/.test(phone))return toast("Sahi 10 digit phone likhein");
  if(addr.length<8)return toast("Pura pata likhein");
  const c=reqCharge();
  if(c.wait)return toast("📍 Pehle 'Meri location use karo' dabayein");
  saveAddr("q");
  const msg=[`📝 *Naya Saman Request - ${S.SHOP_NAME}*`,"",`📦 Product: ${prod}`,`🗂️ Category: ${$("#qCat").value}`,`🔢 Quantity: ${c.qty}`,
    `💰 Andaazan price: ${c.price?inr(c.price)+" per piece":"Dukan batayein"}`,`ℹ️ Jankari: ${$("#qInfo").value.trim()||"-"}`,"🖼️ Product ki photo isi chat me bhejunga/bhejungi","",
    `👤 Naam: ${name}`,`📞 Phone: ${phone}`,`🏠 Pata: ${addr}`,`📍 Location: ${locLink||"Nahi di"}`,"",
    `🚚 Delivery: ${c.del?inr(c.del):"FREE"}`,...(c.price?[`*Andaazan total: ${inr(c.sub+c.del)}*`]:[]),"Rate aur availability confirm karein."].join("\n");
  window.open(`https://wa.me/${S.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");
});

/* apna confirm popup (browser wala website ka naam dikhata hai) */
function askBox(title,onYes){
  const o=document.createElement("div");
  o.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:24px";
  o.innerHTML=`<div role="dialog" aria-modal="true" style="background:#fff;color:#111;border-radius:14px;padding:20px;width:100%;max-width:300px;text-align:center"><b style="font-size:17px">${esc(title)}</b><div style="display:flex;gap:10px;margin-top:18px"><button type="button" style="flex:1;padding:11px;border:1px solid #ccc;border-radius:10px;background:#fff;color:#111;font-size:15px">Nahi</button><button type="button" style="flex:1;padding:11px;border:0;border-radius:10px;background:#d32f2f;color:#fff;font-size:15px">Haan</button></div></div>`;
  const [no,yes]=o.querySelectorAll("button");
  no.onclick=()=>o.remove();
  yes.onclick=()=>{o.remove();onYes()};
  o.onclick=e=>{if(e.target===o)o.remove()};
  document.body.appendChild(o);
}

/* ================= SAVED ADDRESS ================= */
let addrs=load("kirana_addrs",[]),addrSel=load("kirana_addr_sel",null);
if(!Array.isArray(addrs))addrs=[];
const saveAddrStore=()=>{save("kirana_addrs",addrs);save("kirana_addr_sel",addrSel)};
function renderAddrs(){
  const h=addrs.length?`<div class="hint">Saved address chuniye:</div>`+addrs.map(a=>`<div class="adr${a.id===addrSel?" on":""}"><button type="button" data-adr="${a.id}"><b>${esc(a.name)}</b> • ${esc(a.phone)}<br><small>${esc(a.addr)}${a.lat!=null?" • 📍":""}</small></button><button type="button" data-adrdel="${a.id}" aria-label="Address hatao">🗑️</button></div>`).join("")+`<button type="button" class="btn alt" data-adrnew>➕ Naya address jodo</button>`:"";
  document.querySelectorAll(".adrbox").forEach(b=>b.innerHTML=h);
}
function useAddr(a){
  addrSel=a?a.id:null;
  for(const f of ["f","q"]){$(`#${f}Name`).value=a?a.name:"";$(`#${f}Phone`).value=a?a.phone:"";$(`#${f}Addr`).value=a?a.addr:""}
  const has=!!(a&&a.lat!=null);
  locLink=has?`https://www.google.com/maps?q=${a.lat},${a.lng}`:"";
  custKm=has&&distActive()?kmBetween(+S.SHOP_LAT,+S.SHOP_LNG,a.lat,a.lng)*(+S.ROAD_FACTOR||1):null;
  $("#locMsg").textContent=$("#qLocMsg").textContent=has?"✅ Saved location lag gayi":"";
  saveAddrStore();renderAddrs();renderBar();reqBill();
  if($("#cartOv").classList.contains("open"))renderCart();
}
function saveAddr(f="f"){
  const name=$(`#${f}Name`).value.trim(),phone=$(`#${f}Phone`).value.trim(),addr=$(`#${f}Addr`).value.trim();
  if(name.length<2||!/^[6-9]\d{9}$/.test(phone)||addr.length<8){toast("Naam, sahi phone aur pura pata bharein");return false}
  let a=addrs.find(x=>x.id===addrSel)||addrs.find(x=>x.phone===phone&&x.addr===addr);
  if(!a){a={id:Date.now()};addrs.unshift(a);addrs=addrs.slice(0,10)}
  const m=locLink.match(/q=(-?[\d.]+),(-?[\d.]+)/);
  Object.assign(a,{name,phone,addr,lat:m?+m[1]:null,lng:m?+m[2]:null});
  addrSel=a.id;saveAddrStore();renderAddrs();
  return true;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.adr)useAddr(addrs.find(a=>a.id==b.dataset.adr));
  else if(b.hasAttribute("data-adrnew"))useAddr(null);
  else if(b.dataset.adrdel){
    const id=+b.dataset.adrdel;
    askBox("Address hatayein",()=>{
      addrs=addrs.filter(a=>a.id!==id);
      if(addrSel===id)useAddr(null);else{saveAddrStore();renderAddrs()}
    });
  }
  else if(b.classList.contains("asave")){if(saveAddr(b.closest("#reqOv")?"q":"f"))toast("✅ Address save ho gaya")}
});
const lastAddr=addrs.find(a=>a.id===addrSel);
if(lastAddr)useAddr(lastAddr);else renderAddrs();

/* ================= VOICE SEARCH ================= */
(()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,btn=$("#micBtn");
  let rec=null;
  btn.addEventListener("click",()=>{
    if(!SR)return toast("🎤 Is browser me voice search nahi chalta, Chrome me kholein");
    if(rec){rec.stop();return}
    const r=new SR();r.lang="hi-IN";r.interimResults=false;r.maxAlternatives=1;
    r.onresult=e=>{
      const t=e.results[0][0].transcript.replace(/[.,!?।]+$/g,"").trim();
      if(!t)return;
      const box=$("#search");box.value=t;box.dispatchEvent(new Event("input"));
    };
    r.onerror=e=>toast(e.error==="not-allowed"?"🎤 Mic ki permission dijiye":"🎤 Awaaz samajh nahi aayi, dobara bolein");
    r.onend=()=>{rec=null;btn.classList.remove("on")};
    try{r.start();rec=r;btn.classList.add("on");toast("🎤 Boliye...")}catch(e){toast("🎤 Mic chalu nahi hua")}
  });
})();
