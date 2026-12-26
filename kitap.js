(function(){
"use strict";
var V=window.ZO, $=function(i){return document.getElementById(i);}, SON=V.sayfa;      /* 0..SON-1 sayfalar, SON = bitiş yaprağı */
var tekli=matchMedia("(max-width:760px)"), az=matchMedia("(prefers-reduced-motion:reduce)");
var yer=0,hedef=0, ses=null, sira=[], altcizgi=false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function no(i){return i+3;}                                                          /* kitapta basılı sayfa numarası */
function yol(i){return"sayfa/s"+("0"+(i+2)).slice(-2)+".webp";}
function acik(i){if(tekli.matches||i===0)return[i];var a=i%2?i:i-1;return[a,a+1];}    /* 0 kapak; 1-2, 3-4 … karşılıklı */
function yaz(i){return i===0?"Kapak":no(i)+". sayfa";}

/* ---------- sayfa çizimi ---------- */
function icerik(i,sade){
  if(i>=SON)return'<div class="son"><img class="zengin-son" src="kr/zo_gozluksuz.webp" alt=""><h2 class="zengin-son">Hikâye bitti. Neler kaldı aklında?</h2><button type="button" class="git zengin-son" data-is="sorular" style="--r:var(--ibik)">Soruları aç</button></div>';
  var h='<img src="'+yol(i)+'" alt="'+(V.metin[i]?esc(V.metin[i]):yaz(i))+'">';
  if(!sade&&V.kelime[i])h+=V.kelime[i].map(function(w,n){return'<button type="button" class="kel" data-n="'+n+'" aria-label="'+esc(w[0])+', anlamı" style="left:'+w[2]+"%;top:"+w[3]+"%;width:"+w[4]+"%;height:"+w[5]+'%"></button>';}).join("");
  if(!sade&&V.kutu[i])h+=V.kutu[i].map(function(w,n){return'<span class="iz" data-n="'+n+'" style="left:'+w[0]+"%;top:"+w[1]+"%;width:"+w[2]+"%;height:"+w[3]+'%"></span>';}).join("");   /* yalnız okunan kelimeyi göstermek için */
  return h;
}
function koy(el,i){el.innerHTML=icerik(i);el.dataset.i=i;el.classList.toggle("koyu",[4,5,11,22,31,33,36].indexOf(i)>=0);}
function ciz(){
  var a=acik(yer);
  $("kitap").classList.toggle("kapali",a.length===1);$("kitap").classList.toggle("tekli",tekli.matches);
  if(a.length===2)koy($("sol"),a[0]);else $("sol").innerHTML="";
  koy($("sag"),a[a.length-1]);
  $("geri").disabled=yer===0;$("ileri").disabled=a[a.length-1]>=SON;
  ayraclar();serit();
  a=a[a.length-1];[a+1,a+2].forEach(function(j){if(j<SON)new Image().src=yol(j);});
}
/* ---------- yaprak çevirme: serbest kenar önce kalkar, kıvrım cilde doğru ilerler ---------- */
var N=22,dilim=[],bitir=null,hazirla=0;
(function(){var ust=$("donen");ust.style.setProperty("--d","calc(var(--g) / "+N+")");
  for(var k=0;k<N;k++){var d=document.createElement("div");d.className="dilim";
    d.innerHTML='<div class="yuz"><div class="tam" style="left:calc(var(--d) * '+(-k)+')"></div><i></i></div><div class="yuz ark"><div class="tam" style="left:calc(var(--d) * '+(k+1-N)+')"></div><i></i></div>';
    ust.appendChild(d);dilim.push({el:d,on:d.children[0].firstChild,ark:d.children[1].firstChild,og:d.children[0].lastChild,ag:d.children[1].lastChild});ust=d;}
})();
function yumusak(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
function aci(s,p){return 180*yumusak(p*1.62-.62*(1-s));}                        /* s: ciltten uzaklık 0-1, p: ilerleme 0-1 */
function kivir(p){
  var once=0,e=-.045*Math.sin(Math.PI*p),a=[],k;
  for(k=0;k<=N;k++)a.push(aci(k/N,p));
  function isik(d,arka){var r=d*Math.PI/180,g=arka?.5*Math.max(0,Math.sin(r))*(1-.55*(d/180)):.42*Math.sin(r)*Math.min(1,d/90);return"rgba(38,28,20,"+g.toFixed(3)+")";}
  for(k=0;k<N;k++){var d=dilim[k];d.el.style.transform="rotate3d("+e.toFixed(4)+",1,0,"+(once-a[k]).toFixed(3)+"deg)";once=a[k];
    d.og.style.background="linear-gradient(to right,"+isik(a[k])+","+isik(a[k+1])+")";
    d.ag.style.background="linear-gradient(to left,"+isik(a[k],1)+","+isik(a[k+1],1)+")";}
  /* yaprağın altındaki sayfalara düşen gölge */
  var x=0;for(k=0;k<N;k++)x+=Math.cos(a[k]*Math.PI/180)/N;
  var c=(tekli.matches?x:.5+x/2)*100,g=.34*Math.sin(Math.PI*p);
  $("golge").style.background="linear-gradient(to right,transparent "+(c-14)+"%,rgba(30,24,20,"+g.toFixed(3)+") "+c+"%,transparent "+(c+16)+"%)";
}
function hazir(ns){return Promise.race([Promise.all(ns.filter(function(j){return j<SON;}).map(function(j){var m=new Image();m.src=yol(j);return m.decode().catch(function(){});})),new Promise(function(r){setTimeout(r,600);})]);}
function git(i){
  if(bitir)bitir();i=hedef=Math.max(0,Math.min(SON,i));
  var e=acik(yer),y=acik(i);if(e[0]===y[0]){yer=i;hazirla++;return;}
  sus();anlamKapat();
  if(az.matches){yer=i;ciz();return;}
  var ileri=y[0]>e[0],tek=tekli.matches,no=++hazirla;
  hazir(e.concat(y)).then(function(){if(no===hazirla)cevir(e,y,i,ileri,tek);});
}
function cevir(e,y,i,ileri,tek){
  if(bitir)return;
  var D=$("donen"),G=$("golge"),son=function(a){return a[a.length-1];};
  var on=icerik(son(ileri?e:y),1),ark=tek?"":icerik((ileri?y:e)[0],1);
  dilim.forEach(function(d){d.on.innerHTML=on;d.ark.innerHTML=ark;});
  G.style.clipPath=!tek&&(e.length===1||y.length===1)?"inset(0 0 0 50%)":"";
  kivir(ileri?0:1);D.style.opacity=tek&&!ileri?0:1;D.hidden=G.hidden=false;
  if(ileri)koy($("sag"),son(y));else if(!tek&&y.length===2)koy($("sol"),y[0]);
  if(!tek){$("kitap").classList.toggle("kapali",y.length===1);if(e.length===1||y.length===1)$("sol").style.visibility="hidden";}
  var t0=null,sure=tek?950:1250,surer=true;
  bitir=function(){if(!surer)return;surer=false;bitir=null;yer=i;ciz();$("sol").style.visibility="";D.hidden=G.hidden=true;};
  var benim=bitir;
  requestAnimationFrame(function kare(t){if(!surer)return;if(t0===null)t0=t;
    var u=Math.min(1,(t-t0)/sure);if(u>=1)return benim();
    var p=u<.5?2*u*u:1-2*(1-u)*(1-u);p=.55*p+.45*u;if(!ileri)p=1-p;
    kivir(p);if(tek)D.style.opacity=Math.min(1,(1-p)/.22);
    requestAnimationFrame(kare);});
  setTimeout(function(){benim();},sure+700);                                       /* sekme arkadaysa kare gelmez */
}
function adim(y){var a=acik(hedef);git(y>0?a[a.length-1]+1:a[0]-1);}

/* ---------- ayraçlar ---------- */
var AD={karakter:"Karakterlerle tanış",soru:"Küçük soru",tahmin:"Tahmin et",sirala:"Olayları sırala"};
function ekler(a){
  var r=[];
  if(a.some(function(i){return V.ses[i];}))r.push(["ses","r-ses","Dinle"]);
  if(a.some(function(i){return V.kelime[i];}))r.push(["kelime","r-kel","Kelimeler"]);
  a.forEach(function(i){if(V.etkinlik[i])r.push(["etk:"+i,"r-etk",AD[V.etkinlik[i].tur]]);});
  V.oyun.forEach(function(o,n){if(a.indexOf(o.sayfa-3)>=0)r.push(["oyun:"+n,"r-oyun","Oyun: "+o.ad]);});
  if(a.indexOf(SON)>=0)r.push(["sorular","r-soru","Kitap sonu soruları"]);
  return r;
}
function ayraclar(){
  var r=ekler(acik(yer));
  $("ayraclar").innerHTML=r.map(function(x){var b=x[0]==="ses"?!!ses:x[0]==="kelime"?altcizgi:null;
    return'<button type="button" class="ayrac '+x[1]+'" data-is="'+x[0]+'"'+(b===null?"":' aria-pressed="'+b+'"')+">"+esc(x[0]==="ses"&&ses?"Durdur":x[2])+"</button>";}).join("");
  document.body.classList.toggle("altcizgi",altcizgi);
  $("durum").textContent=!document.body.classList.contains("zengin")?"":yer===0?"Kitabı açmak için sayfayı çevir.":altcizgi&&r.some(function(x){return x[0]==="kelime";})?"Anlamını görmek için bir kelimeye dokun.":"";
}
function serit(){
  var s=$("serit"),a=acik(yer);
  if(!s.children.length||s.dataset.t!==String(tekli.matches)){
    s.dataset.t=tekli.matches;var h="",i=0;
    while(i<=SON){var p=acik(i),v=p.filter(function(j){return j<SON;});
      var tur={};ekler(p).forEach(function(x){tur[x[1]]=1;});
      if(v.length)h+='<button type="button" data-git="'+i+'" aria-label="'+(i?"Sayfa "+v.map(no).join(" ve "):"Kapak")+'"><span>'+v.map(function(j){return'<em style="background-position:'+(-48*j)+'px 0"></em>';}).join("")+"</span>"+(i?v.map(no).join("-"):"Kapak")+" "+Object.keys(tur).map(function(t){return'<i class="'+t+'"></i>';}).join("")+"</button>";
      i=p[p.length-1]+1;}
    s.innerHTML=h;
  }
  [].forEach.call(s.children,function(b){var o=acik(+b.dataset.git)[0]===a[0]||(a[0]===SON&&+b.dataset.git===SON-1);b.setAttribute("aria-current",o);
    if(o)s.scrollTo({left:b.offsetLeft-s.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:az.matches?"auto":"smooth"});});
}

/* ---------- seslendirme ---------- */
function isaret(i,n){[].forEach.call(document.querySelectorAll(".okunan"),function(x){x.classList.remove("okunan");});
  var b=n>=0&&document.querySelector('.yaprak[data-i="'+i+'"] [data-n="'+n+'"]');if(b)b.classList.add("okunan");}
function sus(){sira=[];if(ses){var a=ses;ses=null;a.pause();isaret(0,-1);ayraclar();}}
function cal(){
  var i=sira.shift();if(i==null){ses=null;isaret(0,-1);ayraclar();return;}
  var v=V.ses[i],a=ses=new Audio("ses/"+v.d+".mp3"),son=-1;ayraclar();
  a.onended=function(){if(ses===a)cal();};
  a.onerror=function(){if(ses===a){sus();$("durum").textContent="Ses açılamadı. Bağlantını denetleyip yeniden dene.";}};
  var p=a.play();if(p)p.catch(function(){if(ses===a)sus();});
  (function izle(){if(ses!==a)return;var k=-1;while(k+1<v.t.length&&v.t[k+1]<=a.currentTime+.05)k++;if(k!==son){son=k;isaret(i,k);}requestAnimationFrame(izle);})();
}
function dinle(){if(ses)return sus();anlamKapat();sira=acik(yer).filter(function(i){return V.ses[i];});cal();}

/* ---------- kelime anlamı ---------- */
function anlamKapat(){var a=document.querySelector(".anlam");if(a)a.remove();var k=document.querySelector(".kel.acik");if(k)k.classList.remove("acik");}
function anlam(b){
  var once=b.classList.contains("acik");anlamKapat();if(once)return;
  var y=b.parentNode,w=V.kelime[+y.dataset.i][+b.dataset.n],s=V.sozluk[w[1]];if(!s)return;
  b.classList.add("acik");var d=document.createElement("div");d.className="anlam";d.setAttribute("role","status");
  d.innerHTML="<b>"+esc(s[0])+"</b>"+esc(s[1]);y.appendChild(d);
  d.style.left=Math.max(6,Math.min(y.clientWidth-d.offsetWidth-6,b.offsetLeft+b.offsetWidth/2-d.offsetWidth/2))+"px";d.style.top=b.offsetTop+b.offsetHeight+6+"px";
}

/* ---------- pencere ---------- */
var P=$("pencere"),kayit=null;
function ac(bas,h,genis){sus();anlamKapat();$("p-bas").textContent=bas;$("p-ic").innerHTML=h;P.className=genis?"genis":"";if(!P.open)P.showModal();P.scrollTop=0;}
P.addEventListener("close",function(){if(kayit)kayit.stop();$("p-ic").innerHTML="";tik=null;});
P.addEventListener("click",function(e){if(e.target===P)P.close();});
$("p-kapat").onclick=function(){P.close();};
var tik=null;
$("p-ic").addEventListener("click",function(e){var b=e.target.closest("button");if(b&&!b.disabled&&tik)tik(b);});
function oyun(n){var o=V.oyun[n];ac(o.ad,'<iframe src="oyun/'+o.id+'/index.html" title="'+esc(o.ad)+'" allow="autoplay; fullscreen" allowfullscreen></iframe>',1);}

/* soru türleri: her biri kutuya kendini kurar, bitince bitti(dogruMu) der */
function secenek(k,q,bitti){
  k.innerHTML='<p class="soru">'+esc(q.s)+'</p><ul class="sec">'+q.c.map(function(c,j){return'<li><button type="button" data-j="'+j+'">'+esc(c)+"</button></li>";}).join("")+'</ul><p class="geri" role="status"></p>';
  tik=function(b){if(b.dataset.j==null)return;var j=+b.dataset.j,d=q.d==null||j===q.d;
    b.classList.add(q.d==null?"secili":d?"dogru":"yanlis");
    if(q.d==null)[].forEach.call(k.querySelectorAll("[data-j]"),function(x){if(x!==b)x.classList.remove("secili");});
    if(q.tekrar&&!d){b.disabled=true;k.querySelector(".geri").textContent=q.ipucu;return;}
    if(q.d!=null)[].forEach.call(k.querySelectorAll("[data-j]"),function(x){x.disabled=true;if(+x.dataset.j===q.d)x.classList.add("dogru");});
    k.querySelector(".geri").textContent=q.d==null?q.not:d?"Doğru!":"Doğru yanıt yeşil olan.";bitti(d);};
}
function sirala(k,q,bitti){
  var s=0,hata=false;k.innerHTML='<p class="soru">'+esc(q.s)+'</p><ul class="sec">'+q.kar.map(function(n){return'<li><button type="button" data-n="'+n+'">'+esc(q.dizi[n])+"</button></li>";}).join("")+'</ul><p class="geri" role="status">İlk olaydan başla.</p>';
  tik=function(b){if(b.dataset.n==null)return;var g=k.querySelector(".geri");
    if(+b.dataset.n===s){s++;b.disabled=true;b.className="dogru";b.textContent=s+". "+b.textContent;
      if(s===q.dizi.length){g.textContent=hata?"Tamam, olaylar sırada.":"Harika, hepsini doğru sıraladın!";bitti(!hata);}else g.textContent="Doğru. Sonra ne oldu?";}
    else{hata=true;g.textContent="Bu olay daha sonra oluyor. Bir daha düşün.";}};
}
function esle(k,q,bitti){
  var sec=null,kalan=q.sol.length,hata=false;
  k.innerHTML='<p class="soru">'+esc(q.s)+'</p><div class="iki"><div>'+q.sol.map(function(x,j){return'<button type="button" class="parca" data-sol="'+j+'">'+esc(x)+"</button>";}).join("")+"</div><div>"+q.kar.map(function(j){return'<button type="button" class="parca" data-sag="'+j+'">'+esc(q.sag[j])+"</button>";}).join("")+'</div></div><p class="geri" role="status">Önce soldan bir karakter seç.</p>';
  tik=function(b){var g=k.querySelector(".geri");
    if(b.dataset.sol!=null){if(sec)sec.classList.remove("secili");sec=b;b.classList.add("secili");g.textContent="Şimdi ne yaptığını seç.";}
    else if(b.dataset.sag!=null&&sec){if(b.dataset.sag===sec.dataset.sol){[b,sec].forEach(function(x){x.classList.remove("secili");x.classList.add("dogru");x.disabled=true;});
        var ad=sec.textContent;b.innerHTML="<b>"+esc(ad)+":</b> "+esc(b.textContent);sec=null;kalan--;g.textContent=kalan?"Doğru. Sıradaki karakteri seç.":"Hepsi eşleşti!";if(!kalan)bitti(!hata);}
      else{hata=true;g.textContent="Bunu o yapmadı. Bir daha dene.";}}
    else if(b.dataset.sag!=null)g.textContent="Önce soldan bir karakter seç.";};
}
function bosluk(k,q,bitti){
  var p=q.cumle.split("___"),dol=[],hata=false;
  k.innerHTML='<p class="soru">Boşluklara uygun kelimeleri sırayla seç.</p><p class="cumle">'+p.map(function(x,j){return esc(x)+(j<p.length-1?'<span class="bosluk" data-b="'+j+'">…</span>':"");}).join("")+'</p><div class="kelimeler">'+q.kelime.map(function(w,j){return'<button type="button" class="parca" data-w="'+j+'">'+esc(w)+"</button>";}).join("")+'</div><p class="geri" role="status"></p>';
  tik=function(b){if(b.dataset.w==null||dol.length===q.dogru.length)return;var g=k.querySelector(".geri");
    if(+b.dataset.w===q.dogru[dol.length]){var y=k.querySelector('[data-b="'+dol.length+'"]');y.textContent=b.textContent;y.classList.add("dogru");b.disabled=true;dol.push(1);
      g.textContent=dol.length===q.dogru.length?"Cümle tamam!":"Doğru. Şimdi ikinci boşluk.";if(dol.length===q.dogru.length)bitti(!hata);}
    else{hata=true;g.textContent="Bu kelime buraya uymuyor.";}};
}
function sesKaydi(k){                                                              /* kayıt yalnız bu cihazda, pencere kapanana dek durur */
  var g=k.querySelector(".kayit"),b=g.querySelector("button"),n=g.querySelector("p");
  if(kayit){kayit.stop();return;}
  if(!navigator.mediaDevices||!window.MediaRecorder){n.textContent="Bu tarayıcı ses kaydını desteklemiyor.";return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(ak){
    var c=[],r=kayit=new MediaRecorder(ak);r.ondataavailable=function(e){c.push(e.data);};
    r.onstop=function(){ak.getTracks().forEach(function(t){t.stop();});kayit=null;b.textContent="Yeniden kaydet";n.textContent="Kaydın hazır, dinleyebilirsin.";
      var a=g.querySelector("audio")||g.appendChild(document.createElement("audio"));a.controls=true;a.src=URL.createObjectURL(new Blob(c,{type:r.mimeType}));};
    r.start();b.textContent="Kaydı bitir";n.textContent="Dinliyorum…";
  }).catch(function(){n.textContent="Mikrofon açılamadı. Tarayıcıdan izin verip yeniden dene.";});
}
var KAYIT='<div class="kayit"><button type="button" class="git" data-kayit="1" style="--r:var(--mavi)">Sesli anlat</button><p class="geri" role="status"></p></div>';
function etkinlik(i){
  var e=V.etkinlik[i],k=$("p-ic");ac(e.baslik,"");
  if(e.tur==="karakter")k.innerHTML='<div class="kisiler">'+V.karakter.filter(function(c){return e.kim.indexOf(c.ad)>=0;}).map(function(c){return'<div class="kisi"><div class="'+(c.res.length>1?"grup":"")+'">'+c.res.map(function(r){return'<img src="kr/'+r+'.webp" alt="">';}).join("")+"</div><p><b>"+esc(c.ad)+"</b><br>"+esc(c.tanim)+"</p></div>";}).join("")+"</div>";
  else if(e.tur==="sirala")sirala(k,{s:e.soru,dizi:e.dizi,kar:e.karisik},function(){});
  else secenek(k,{s:e.soru,c:e.secenek,d:e.tur==="soru"?e.dogru:null,tekrar:1,ipucu:e.ipucu,not:"Tahminin kaydedildi. Okudukça göreceksin."},function(){});
  if(e.sesli){k.insertAdjacentHTML("beforeend",KAYIT);var t=tik;tik=function(b){b.dataset.kayit?sesKaydi(k):t(b);};}
}
function sorular(){
  var n=0,puan={},Q=V.soru;ac("Kitap sonu soruları","");
  function goster(){
    var q=Q[n],k=$("p-ic");k.innerHTML='<p class="beceri">'+esc(q.b)+", soru "+(n+1)+" / "+Q.length+'</p><div id="q"></div><div class="alt"><span></span><button type="button" class="git" data-sonra="1">'+(n===Q.length-1?"Sonucu gör":"Sonraki soru")+"</button></div>";
    var y=$("q");function bitti(d){var p=puan[q.b]=puan[q.b]||[0,0];p[1]++;if(d)p[0]++;}
    tik=null;
    if(q.t==="esle")esle(y,q,bitti);else if(q.t==="sirala")sirala(y,q,bitti);else if(q.t==="bosluk")bosluk(y,q,bitti);
    else if(q.t==="yazi")y.innerHTML='<label class="soru" for="yz" style="display:block">'+esc(q.s)+'</label><textarea id="yz"></textarea>';
    else if(q.t==="ses")y.innerHTML='<p class="soru">'+esc(q.s)+"</p>"+KAYIT;
    else secenek(y,q,bitti);
    var t=tik;tik=function(b){if(b.dataset.sonra){if(kayit)kayit.stop();n++;P.scrollTop=0;n<Q.length?goster():sonuc();}else if(b.dataset.kayit)sesKaydi(y);else if(t)t(b);};
  }
  function sonuc(){
    var b=Object.keys(puan);
    $("p-ic").innerHTML='<p class="soru">'+(b.length?"Okuma becerilerine göre sonuçların":"Henüz hiçbir soruyu yanıtlamadın.")+'</p><ul class="karne">'+b.map(function(x){return"<li><span>"+esc(x)+'</span><i style="--o:'+Math.round(puan[x][0]/puan[x][1]*100)+'%"></i><b>'+puan[x][0]+" / "+puan[x][1]+"</b></li>";}).join("")+'</ul><div class="alt"><button type="button" class="git" data-bas="1">Baştan çöz</button></div>';
    tik=function(b){if(b.dataset.bas)sorular();};
  }
  goster();
}

/* ---------- alttaki anlatım ---------- */
var e=V.sayi;
$("okuma").innerHTML=[
  [2,"50% 14%","r-ses","Sayfalar sesleniyor","Kitabın tamamını bir anlatıcı okur; ZO, Bilge Horoz, Obur Civciv ve Lili kendi sesleriyle konuşur, ZO gerçekten öter. Okunan kelime sayfada işaretlenir.","ses","Kapaktan dinle",0],
  [3,"50% 0%","r-kel","Her kelimenin anlamı bir dokunuş uzakta","Çocuk bilmediği kelimeye dokunur, açıklaması kelimenin altında açılır. Metnin geçtiği ilk dört sayfada "+e.kelime+" farklı kelime açıklandı.","kelime","Kelimeleri gör",3],
  [5,"50% 88%","r-etk","Okurken küçük duraklar","Karakterlerle tanışma, küçük bir soru, “ZO neden ötmedi?” tahmini ve olay sıralama. İlk sayfalarda dört durak var; hiçbiri okumayı kesmez.","etk:4","Tahmin durağını aç",4],
  [37,"50% 90%","r-soru","Kitap bitince "+V.soru.length+" soru","Çoktan seçmeli, eşleştirme, sıralama, boşluk doldurma, yazılı ve sesli yanıt. Sonuç tek bir puan değil, altı okuma becerisine göre çıkar.","sorular","Soruları aç",SON]
].map(function(x){return'<article class="ek"><div class="ek-res"><img src="'+yol(x[0])+'" alt="" loading="lazy" style="object-position:'+x[1]+'"></div><div><h3>'+x[3]+"</h3><p>"+x[4]+'</p><button type="button" class="git '+x[2]+'" data-git="'+x[7]+'" data-is="'+x[5]+'">'+x[6]+"</button></div></article>";}).join("");
$("oyunlar").innerHTML=V.oyun.map(function(o,n){return'<button type="button" class="oyun" data-is="oyun:'+n+'"><img src="oyun-resim/'+o.id+'.webp" alt="" loading="lazy"><b>'+esc(o.ad)+"</b><span>"+esc(o.ne)+"</span><small>"+o.sayfa+". sayfada, "+esc(o.tur)+"</small></button>";}).join("");

/* ---------- olaylar ---------- */
function yap(is){var x=is.split(":");
  if(is==="ses")dinle();else if(is==="kelime"){altcizgi=!altcizgi;anlamKapat();ayraclar();}
  else if(x[0]==="etk")etkinlik(+x[1]);else if(x[0]==="oyun")oyun(+x[1]);else if(is==="sorular")sorular();}
function hal(z){document.body.classList.toggle("zengin",z);if(!z){sus();anlamKapat();altcizgi=false;}
  [].forEach.call(document.querySelectorAll("[data-hal]"),function(b){b.setAttribute("aria-pressed",(b.dataset.hal==="zengin")===z);});ayraclar();}
document.addEventListener("click",function(ev){
  if(P.contains(ev.target))return;
  var b=ev.target.closest("button");
  if(!b){var y=ev.target.closest(".yaprak");if(document.querySelector(".anlam"))return anlamKapat();if(y&&!ev.target.closest(".son"))adim(y.id==="sol"?-1:1);return;}
  if(b.id==="geri")adim(-1);else if(b.id==="ileri")adim(1);
  else if(b.dataset.hal)hal(b.dataset.hal==="zengin");
  else if(b.classList.contains("kel"))anlam(b);
  else if(b.dataset.git!=null){
    if(b.dataset.is){hal(true);sus();if(bitir)bitir();hazirla++;yer=hedef=+b.dataset.git;altcizgi=false;ciz();window.scrollTo({top:0});}else return git(+b.dataset.git);
    yap(b.dataset.is);}
  else if(b.dataset.is)yap(b.dataset.is);
});
document.addEventListener("keydown",function(e){if(P.open)return;if(e.key==="ArrowRight")adim(1);else if(e.key==="ArrowLeft")adim(-1);else if(e.key==="Escape")anlamKapat();});
var x0=null;$("kitap").addEventListener("touchstart",function(e){x0=e.touches[0].clientX;},{passive:true});
$("kitap").addEventListener("touchend",function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)adim(d<0?1:-1);},{passive:true});
tekli.addEventListener("change",function(){sus();ciz();});
ciz();
})();
