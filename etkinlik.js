(function(){
"use strict";
/* Etkinlikler: HOROZ_ZO_ETKINLIK.docx (27.12.2026). Üç bölüm: Merak et, Satır arasında keşfet, Kitapla iz bırak. */
var Z=window.ZoSayfa,V=Z.V,K=Z.K,$=Z.$,esc=Z.esc,G=function(a){return"gorsel/"+a+".webp";},R=function(a){return'<img src="'+G(a)+'" alt="">';};
function karis(d){d=d.slice();for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t;}return d;}
function karisik(d){var y;do{y=karis(d);}while(d.length>1&&y.every(function(x,i){return x===d[i];}));return y;}

/* ---------- taşıma: parça sürüklenir ya da önce parçaya, sonra yerine dokunulur (klavyeyle de olur) ----------
   parça: button[data-p]; yer: [data-h]; birak(parça,yer) */
function tasima(kok,birak){
  var tut=null,sec=null,surdu=false;
  function secim(b){if(sec)sec.classList.remove("secili");sec=b;if(b)b.classList.add("secili");kok.classList.toggle("secimde",!!b);}
  kok.addEventListener("pointerdown",function(e){surdu=false;var b=e.target.closest("[data-p]");if(!b||b.disabled||b.classList.contains("kapali")||e.button)return;tut={b:b,x:e.clientX,y:e.clientY,id:e.pointerId};});
  kok.addEventListener("pointermove",function(e){if(!tut||e.pointerId!==tut.id)return;var x=e.clientX-tut.x,y=e.clientY-tut.y;
    if(!surdu){if(Math.hypot(x,y)<7)return;surdu=true;secim(null);tut.b.classList.add("suruk");try{kok.setPointerCapture(e.pointerId);}catch(_){}}
    tut.b.style.transform="translate("+x+"px,"+y+"px)";uzerinde(e);});
  function uzerinde(e){var h=surdu&&altinda(e);[].forEach.call(kok.querySelectorAll(".uzeri"),function(o){if(o!==h)o.classList.remove("uzeri");});if(h)h.classList.add("uzeri");}
  function altinda(e){var o=document.elementFromPoint(e.clientX,e.clientY);return o&&kok.contains(o)?o.closest("[data-h]"):null;}
  function bit(e){if(!tut||e.pointerId!==tut.id)return;var b=tut.b,h=surdu&&e.type==="pointerup"?altinda(e):null;tut=null;b.style.transform="";b.classList.remove("suruk");[].forEach.call(kok.querySelectorAll(".uzeri"),function(o){o.classList.remove("uzeri");});if(h)birak(b,h);}
  kok.addEventListener("pointerup",bit);kok.addEventListener("pointercancel",bit);
  kok.addEventListener("click",function(e){if(surdu){surdu=false;return;}
    var b=e.target.closest("[data-p]"),h=e.target.closest("[data-h]");
    if(b&&!b.disabled){if(b.classList.contains("kapali")){b.classList.remove("kapali");kok.dispatchEvent(new CustomEvent("acildi"));return;}return secim(sec===b?null:b);}
    if(h&&sec){var s=sec;secim(null);birak(s,h);}});
  kok.addEventListener("keydown",function(e){var h=e.target.closest("[data-h]");if(h&&e.target===h&&(e.key==="Enter"||e.key===" ")&&sec){e.preventDefault();var s=sec;secim(null);birak(s,h);}});
}
/* o: {soru, p:[[id,html]], h:[[id,html]], d:{parça:yer}, sinif, basla, dogru, ipucu(p,h), son, bitti} */
function yerlestir(k,o){
  var kalan=o.p.length,hata=false;
  k.innerHTML='<div class="tasi '+(o.sinif||"")+'"><p class="soru">'+esc(o.soru)+'</p><div class="yerler">'+o.h.map(function(h){return'<div class="yer" data-h="'+h[0]+'" role="button" tabindex="0"><div class="yuva"></div>'+h[1]+"</div>";}).join("")+'</div><div class="parcalar">'+o.p.map(function(p){return'<button type="button" class="tas'+(o.kapali?" kapali":"")+'" data-p="'+p[0]+'">'+p[1]+"</button>";}).join("")+'</div><p class="geri" role="status">'+esc(o.basla||"Sürükle ya da önce resme, sonra yerine dokun.")+'</p><div class="alt"></div></div>';
  var kok=k.firstChild,g=kok.querySelector(".geri");
  tasima(kok,function(b,h){
    if(o.d[b.dataset.p]===h.dataset.h){h.querySelector(".yuva").appendChild(b);b.disabled=true;b.classList.add("kondu");h.classList.add("dolu");kalan--;
      g.textContent=kalan?o.dogru||"Doğru yer!":o.son;if(!kalan&&o.bitti)o.bitti(!hata,kok);}
    else{hata=true;b.classList.add("salla");setTimeout(function(){b.classList.remove("salla");},450);g.textContent=o.ipucu(b.dataset.p,h.dataset.h);}});
  return kok;
}
function dugme(kok,yazi,f){var a=kok.querySelector(".alt");a.insertAdjacentHTML("beforeend",'<button type="button" class="git">'+esc(yazi)+"</button>");a.lastChild.onclick=f;}

/* ================= 1. Merak et ================= */
/* kapaktaki nesneler: ad, x%, y%, yarıçap (kapak eninin %'si) */
var NESNE=[["İbik",47,39,9],["Horoz",33,48,6],["Tavuk",35.5,54,4.5],["Bilge Horoz",42.5,50,5.5],["3D gözlük",53,65,15],["Civcivler",53.5,57.2,3.6],["Kaz",65,53.6,4.6],["Hindi",71.8,52.5,5.6],["Gaga",53.6,71.7,4],["Mavi ağaç",92,56,7.8],["Yeşil ağaç",17,58,9],["Çit",14,91,8]];
function kesit(x,y,r){var q=r*1623/1770;return"background-size:"+5000/r+"% auto;background-position:"+Math.max(0,Math.min(100,(x-r)/(100-2*r)*100))+"% "+Math.max(0,Math.min(100,(y-q)/(100-2*q)*100))+"%";}
function dedektif(){
  var k=Z.ac("Kapak dedektifi","","orta"),kon=[],tut=null,yak=-1,ilk=null;
  k.innerHTML='<div class="ded"><p class="soru">Büyüteci kapakta gezdir. Üç nesne seç, adını söyle ve kümese taşı.</p><div class="ded-ic"><div class="ded-kapak"><img src="'+G("kapak")+'" alt="Kitabın kapağı" draggable="false">'+NESNE.map(function(n,i){return'<button type="button" class="nes" data-i="'+i+'" aria-label="Kapaktaki nesne '+(i+1)+', kümese koy" style="left:'+n[1]+"%;top:"+n[2]+"%;width:"+2*n[3]+'%"></button>';}).join("")+'</div><div class="ded-kumes"><img src="'+G("kumes")+'" alt="Kümes"><div class="konan"></div></div></div><div class="mercek" hidden></div><p class="geri" role="status">Bir nesnenin üstüne gel, basılı tutup kümese sürükle. Dokunman da yeter.</p><div class="alt"></div></div>';
  var kok=k.firstChild,kap=kok.querySelector(".ded-kapak"),ku=kok.querySelector(".ded-kumes"),m=kok.querySelector(".mercek"),g=kok.querySelector(".geri");
  function yer(e){var b=kap.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*100,y:(e.clientY-b.top)/b.height*100,ic:e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom,en:b.width};}
  function bul(p){var en=1e9,s=-1;NESNE.forEach(function(n,i){if(kon.indexOf(i)>=0)return;var u=Math.hypot(p.x-n[1],(p.y-n[2])/.917)/n[3];if(u<1&&n[3]*u+n[3]*.5<en){en=n[3]*u+n[3]*.5;s=i;}});return s;}
  function goster(e,p){var b=kok.getBoundingClientRect(),c=p.en*.3;m.hidden=false;m.style.width=m.style.height=c+"px";m.style.left=e.clientX-b.left-c/2+"px";m.style.top=e.clientY-b.top-c/2-(e.pointerType==="touch"&&p.ic?c*.62:0)+"px";
    var n=!p.ic&&yak>=0?NESNE[yak]:null;m.setAttribute("style",m.getAttribute("style").replace(/background[^;]*;?/g,"")+";background-image:url("+G("kapak")+");"+(n?kesit(n[1],n[2],n[3]):kesit(p.x,p.y,7.5)));
    m.classList.toggle("buldu",yak>=0);}
  function koy(i){if(i<0||kon.length>2||kon.indexOf(i)>=0)return;kon.push(i);var n=NESNE[i];kap.querySelector('[data-i="'+i+'"]').disabled=true;
    ku.querySelector(".konan").insertAdjacentHTML("beforeend",'<button type="button" class="kon" data-ad="'+esc(n[0])+'" aria-label="Adına bak"><i style="background-image:url('+G("kapak")+");"+kesit(n[1],n[2],n[3])+'"></i><span></span></button>');
    g.textContent=kon.length<3?"Adını yüksek sesle söyle. "+(3-kon.length)+" nesne daha seç.":"Üçünü de buldun! Adlarını sırayla söyle, sonra resimlere dokunup denetle.";
    if(kon.length===3){m.hidden=true;Z.tamam("dedektif");dugme(kok,"Yeniden oyna",dedektif);}}
  kap.addEventListener("pointerdown",function(e){if(kon.length>2||e.button)return;e.preventDefault();var p=yer(e);tut=e.pointerId;ilk=[e.clientX,e.clientY];yak=bul(p);try{kap.setPointerCapture(tut);}catch(_){}goster(e,p);});
  kap.addEventListener("pointermove",function(e){if(kon.length>2)return;var p=yer(e);if(tut===null){if(e.pointerType==="touch")return;yak=bul(p);return goster(e,p);}if(p.ic){var y=bul(p);if(y>=0)yak=y;}goster(e,p);});
  function bit(e){if(tut!==e.pointerId)return;tut=null;var b=ku.getBoundingClientRect(),i=yak,p=yer(e),kume=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top-20&&e.clientY<=b.bottom+20,dok=ilk&&Math.hypot(e.clientX-ilk[0],e.clientY-ilk[1])<8;yak=-1;m.hidden=true;if(e.type==="pointerup"&&(kume||dok))koy(dok?bul(p):i);}
  kap.addEventListener("pointerup",bit);kap.addEventListener("pointercancel",bit);kap.addEventListener("pointerleave",function(){if(tut===null)m.hidden=true;});
  kok.addEventListener("click",function(e){var n=e.target.closest(".nes"),c=e.target.closest(".kon");if(n&&e.detail===0)koy(+n.dataset.i);if(c)c.querySelector("span").textContent=c.dataset.ad;});
}
var HAYVAN=[["horoz","zo_gozluksuz","Horoz"],["gidak","gidak","Tavuk"],["civciv","obur","Civciv"],["hindi","hindi","Hindi"],["kaz","kaz","Kaz"]];
function kim(){
  var k=Z.ac("Kim seslendi?","","orta"),duy={};
  k.innerHTML='<div class="kim"><p class="soru">Bir hayvana dokun, sesini dinle. Kim olduğunu söyle, sonra adına bak.</p><div class="kim-ic">'+HAYVAN.map(function(h,i){return'<div><button type="button" class="hay" data-i="'+i+'" aria-label="'+(i+1)+'. hayvanın sesini dinle"><img src="kr/'+h[1]+'.webp" alt=""></button><button type="button" class="adi" data-ad="'+i+'" disabled>Adına bak</button></div>';}).join("")+'</div><p class="geri" role="status"></p></div>';
  var kok=k.firstChild;
  function dinlet(b){var i=+b.dataset.i;Z.cal("oyun/ortak/ses/"+HAYVAN[i][0]+".mp3");[].forEach.call(kok.querySelectorAll(".hay"),function(x){x.classList.toggle("calan",x===b);});var a=kok.querySelector('[data-ad="'+i+'"]');if(!duy[i]){duy[i]=1;a.disabled=false;}kok.querySelector(".geri").textContent="Bu ses kimin? Adını söyle.";}
  kok.addEventListener("pointerover",function(e){var b=e.target.closest(".hay");if(b&&e.pointerType==="mouse"&&!b.contains(e.relatedTarget))dinlet(b);});
  kok.addEventListener("click",function(e){var b=e.target.closest(".hay"),a=e.target.closest(".adi");if(b)dinlet(b);if(a&&!a.disabled){a.textContent=HAYVAN[+a.dataset.ad][2];a.classList.add("acik");duy["ad"+a.dataset.ad]=1;
    if(HAYVAN.every(function(_,i){return duy["ad"+i];})){kok.querySelector(".geri").textContent="Bütün kümes halkıyla tanıştın!";Z.tamam("kim");}}});
}
var KELIME=[["ibik","ibik"],["kumes","kümes"],["kina","kına rengi"],["veteriner","veteriner"],["ciftlik","çiftlik"],["meclis","meclis"],["muhabir","muhabir"],["postaci","postacı"],["saat","saat"]],deste=[];
function yumurta(){
  if(deste.length<3)deste=karis(KELIME);var u=deste.splice(0,3),k=Z.ac("Kelime yumurtaları","","orta"),d={};u.forEach(function(x){d[x[0]]=x[0];});
  var kok=yerlestir(k,{soru:"Yumurtaya dokun, içinden çıkan kelimeyi oku ve resmine götür.",sinif:"yumurtali",kapali:1,basla:"Üç yumurta var. Birine dokun.",
    p:karis(u).map(function(x){return[x[0],'<svg viewBox="0 0 100 126" aria-hidden="true"><path class="ust" d="M8 66C9 30 30 4 50 4s41 26 42 62l-12-9-10 11-12-11-9 11-11-11-11 11-9-11z"/><path class="kab" d="M8 72l10-8 9 11 11-11 11 11 9-11 12 11 10-11 12 8c0 30-18 50-42 50S8 102 8 72z"/></svg><span>'+x[1]+"</span>"];}),
    h:karis(u).map(function(x){return[x[0],R("k-"+x[0])];}),d:d,dogru:"Doğru resim!",ipucu:function(){return"Bu kelimenin resmi başka. Bir daha bak.";},son:"Üç kelimeyi de resmiyle buluşturdun!",
    bitti:function(_,kk){Z.tamam("yumurta");dugme(kk,"Yeni yumurtalar",yumurta);}});
  kok.addEventListener("acildi",function(){kok.querySelector(".geri").textContent="Kelimeyi oku, sonra resmine sürükle.";});
}
function sirali(id,bas,soru,ad,on,son){
  var k=Z.ac(bas,"","orta"),d={},n=ad.length,ix=ad.map(function(_,i){return i;});ix.forEach(function(i){d[i]=String(i);});
  yerlestir(k,{soru:soru,sinif:"dizi",p:karisik(ix).map(function(i){return[i,R(on+(i+1))+"<span>"+ad[i]+"</span>"];}),h:ix.map(function(i){return[i,"<b>"+(i+1)+"</b>"];}),d:d,
    ipucu:function(p,h){return+p>+h?"Bundan önce başka bir şey oluyor.":"Bu daha önce olmuştu.";},son:son,bitti:function(){Z.tamam(id);}});
}
function sabah(){sirali("sabah","Benim bir sabahım","Resimleri oluş sırasına göre yerleştir.",["Uyandı","Elini yüzünü yıkadı","Okula gitti","Akşam yemeği yedi"],"sabah-","Bir gün sıraya dizildi! Senin sabahın nasıl başlıyor?");}

/* ================= 2. Satır arasında keşfet ================= */
function soruAc(id,bas,q){return function(){var k=Z.ac(bas,"",q.r?"orta":"");Z.secenek(k,q,function(ilk,sec){K.yanit[id]={s:q.s,c:sec,ilk:q.d==null?null:ilk};Z.sakla();Z.tamam(id);});
  if(q.sesli){k.insertAdjacentHTML("beforeend",Z.KAYIT);var t=Z.tik();Z.tik(function(b){b.dataset.kayit?Z.sesKaydi(k):t(b);});}};}
function mini(foto,ad,yil){var y="";for(var i=0;i<8;i++)y+='<i class="'+(i<yil?"var":"")+'"></i>';return'<span class="mini"><img src="'+G(foto)+'" alt=""><b>'+ad+"</b><em>"+y+"</em></span>";}
var e6=V.etkinlik[3],e7=V.etkinlik[4],e8=V.etkinlik[5];
var S={
  s6:{s:e6.soru,c:e6.secenek,d:e6.dogru,tekrar:1,ipucu:e6.ipucu},
  s7:{s:e7.soru,c:e7.secenek,d:null,sesli:1,not:"Tahminin kaydedildi. Okudukça göreceksin."},
  s10:{s:"Sinirlenen çiftlik sakinlerinin yüz ifadeleri nasıl olur?",c:["Mutlu","Kızgın","Şaşkın"],r:["yuz-mutlu","yuz-kizgin","yuz-saskin"].map(R),d:1,tekrar:1,ipucu:"Sinirlenince kaşlarımız nasıl durur? Bir daha bak.",dogruNot:"Doğru! Kaşlar çatık, gagalar sımsıkı."},
  s16:{s:"“Aklı başına gelmek” ne demektir?",c:["Yanlış yaptığını fark etmek","Sıranın başına geçmek","Aklına bir fikir gelmek"],d:0,tekrar:1,ipucu:"Bir hata yapıp sonra onu anladığın bir anı düşün."},
  s20:{s:"“Kalbi kırılmak” ne demek?",c:["Çok heyecanlanmak","Üzülmek, incinmek","Kalbinin hastalanması"],d:1,tekrar:1,ipucu:"ZO en sevdiği görevi kaybedebileceğini duyunca ne hissetti?"},
  s22:{s:"Hangisi Gıdak Hanım’ın özelliklerinden biri değildir?",c:["Çalışkan olması","Yumurtalarının çift sarılı olması","İyi yumurtalar için uykusuz kalması"],d:2,tekrar:1,ipucu:"Bu özellik kitapta anlatılıyor. Anlatılmayanı bul."},
  s26:{s:"Hangi karakterler çiftlikte haber yapmak için gelmiştir?",c:["Tilki ve zürafa","Tavuk ve horoz","Zürafa ve kedi"],d:0,tekrar:1,ipucu:"Kameralarını kuranlar kimlerdi?"},
  s33:{s:"Çilli’nin sorumluluk karnesi nasıl görünüyor olabilir?",c:["","",""],r:[mini("p-zo","Horoz ZO",3),mini("p-cilli","Çilli",2),mini("p-cilli","Çilli",8)],d:2,tekrar:1,ipucu:"Fotoğrafa ve yıldızlara bak: Karne kimin, kaç yıldızı var?",dogruNot:"Doğru! Çilli’nin karnesi baştan sona yıldızlarla dolu."}
};
function tanis(){Z.ac("Yeni karakterlerle tanıştın",'<div class="kisiler">'+V.karakter.slice(0,2).map(function(c){return'<div class="kisi"><div class="'+(c.res.length>1?"grup":"")+'">'+c.res.map(function(r){return'<img src="kr/'+r+'.webp" alt="">';}).join("")+"</div><p><b>"+esc(c.ad)+"</b><br>"+esc(c.tanim)+"</p></div>";}).join("")+"</div>");Z.tamam("tanis");}
function olay(){var k=Z.ac("Olayları sırala");Z.sirala(k,{s:e8.soru,dizi:e8.dizi,kar:e8.karisik},function(){Z.tamam("olay");});}
function gec(){var k=Z.ac("Zamanında uyansaydı","","orta");
  yerlestir(k,{soru:"Horoz ZO zamanında uyansaydı civcivlere ve kazlara ne olurdu? Onları gidecekleri yere götür.",sinif:"gec",p:[["civciv",R("p-civciv")+"<span>Civcivler</span>"],["kaz",R("p-kaz")+"<span>Kazlar</span>"]],
    h:[["okul",R("okul")+"<b>Okul</b>"],["yol",R("yol")+"<b>Yol</b>"],["dere",R("dere")+"<b>Dere</b>"]],d:{civciv:"okul",kaz:"dere"},ipucu:function(p){return p==="kaz"?"Kazlar her gün yüzmeye nereye gider?":"Civcivler sabahları ders dinlemeye nereye gider?";},
    son:"Evet! Civcivler okula, kazlar dereye zamanında yetişirdi.",bitti:function(){Z.tamam("gec");}});}
function oyunAc(o){return function(){Z.ac(o.ad,'<iframe src="oyun/'+o.id+'/index.html" title="'+esc(o.ad)+'" allow="autoplay; fullscreen" allowfullscreen></iframe>',"genis");Z.tamam(o.id);};}

/* ================= 3. Kitapla iz bırak ================= */
var TREN=[["4","ZO her sabah öterek çiftliği uyandırır."],["7","ZO ötmez, bütün çiftlik uyuyakalır."],["21","ZO, Bilge Horoz’a söz verir."],["28","Haberciler bekler, kimse gelmeyince döner."],["33","Ötme görevi Çilli’ye verilir."],["37","Komşuları gidince ZO yalnız kalır."],["40","ZO saatli kolyesine kavuşur."]];
function tren(){
  var k=Z.ac("Hikâye treni","","orta"),n=0;
  k.innerHTML='<div class="tren"><p class="soru">Her vagon bir olay. İlk olaydan başla, vagonları lokomotifin arkasına sırayla tak.</p><div class="ray" data-h="tren" role="button" tabindex="0" aria-label="Trenin sonu"><img class="loko" src="'+G("lokomotif")+'" alt="Lokomotif"><div class="vagonlar"></div><span class="bos">1</span></div><div class="parcalar">'+karisik(TREN.map(function(_,i){return i;})).map(function(i){return'<button type="button" class="tas" data-p="'+i+'">'+R("t-"+TREN[i][0])+"<span>"+TREN[i][1]+'</span></button>';}).join("")+'</div><p class="geri" role="status">Vagonu trene sürükle ya da önce vagona, sonra trene dokun.</p><div class="alt"></div></div>';
  var kok=k.firstChild,ray=kok.querySelector(".ray"),g=kok.querySelector(".geri"),bos=kok.querySelector(".bos");
  tasima(kok,function(b){if(+b.dataset.p!==n){b.classList.add("salla");setTimeout(function(){b.classList.remove("salla");},450);g.textContent="Bu olay daha sonra oluyor. Ondan önce ne oldu?";return;}
    n++;b.disabled=true;b.classList.add("vagon");kok.querySelector(".vagonlar").appendChild(b);bos.textContent=n+1;ray.scrollLeft=ray.scrollWidth;
    Z.cal("ses/"+(n<TREN.length?"vagon":"tren")+".mp3");
    if(n<TREN.length)g.textContent="Vagon takıldı. Sonra ne oldu?";else{bos.remove();kok.classList.add("tamam");ray.scrollLeft=0;g.textContent="Tren hazır! Şimdi vagonlara bakarak hikâyeyi baştan sona anlat.";Z.tamam("tren");}});
}
function karsila(kok,resim,ses,soz){kok.insertAdjacentHTML("afterbegin",'<div class="karsila"><img src="'+G(resim)+'" alt=""><p>'+esc(soz)+'</p><button type="button" aria-label="Yeniden dinle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/></svg></button></div>');
  kok.querySelector(".karsila button").onclick=function(){Z.cal("ses/"+ses+".mp3");};Z.cal("ses/"+ses+".mp3");}
function bugun(){return new Date().toLocaleDateString("tr-TR",{day:"numeric",month:"long"});}
function karnem(){
  var q=K.karne=K.karne||{gorev:"",gun:[],aile:""},k=Z.ac("Yıldızlı sorumluluk karnem");
  k.innerHTML='<div class="karnem"><label class="soru" for="gorev">Üç gün boyunca yapacağım görev</label><input id="gorev" maxlength="80" autocomplete="off" placeholder="Örneğin: Yatağımı toplayacağım" value="'+esc(q.gorev)+'"><div class="gunler"></div><p class="geri" role="status"></p><label class="soru" for="aile">Ailemin notu</label><textarea id="aile" maxlength="300">'+esc(q.aile)+'</textarea><div class="alt"></div></div>';
  var kok=k.firstChild,g=kok.querySelector(".geri");karsila(kok,"p-cilli","cilli","Merhaba, ben Çilli! Sorumluluk karnem yıldızlarla dolu. Kendine bir görev seç, yaptığın her gün bir yıldız tak!");
  function ciz(){kok.querySelector(".gunler").innerHTML=[0,1,2].map(function(i){return'<button type="button" data-g="'+i+'" aria-pressed="'+!!q.gun[i]+'"'+(i>q.gun.length?" disabled":"")+"><b>"+(i+1)+'. gün</b><img src="kr/yildiz.webp" alt=""><span>'+(q.gun[i]||"Yıldızını tak")+"</span></button>";}).join("");
    g.textContent=q.gun.length===3?"Üç yıldız! Karnen Çilli’ninki gibi parlıyor.":q.gun.length?"Yarın görevini yapınca yeniden gel, "+(q.gun.length+1)+". yıldızını tak.":"Görevini yaz. Yaptığın gün yıldızına dokun.";}
  ciz();kok.addEventListener("input",function(){q.gorev=$("gorev").value;q.aile=$("aile").value;Z.sakla();});
  kok.addEventListener("click",function(e){var b=e.target.closest("[data-g]");if(!b||b.disabled)return;var i=+b.dataset.g;
    if(!q.gorev.trim()){g.textContent="Önce görevini yaz.";$("gorev").focus();return;}
    if(i<q.gun.length)q.gun.length=i;else q.gun.push(bugun());Z.sakla();ciz();kok.querySelector('[data-g="'+i+'"]').focus();if(q.gun.length===3)Z.tamam("karnem");});
  dugme(kok,"Yeni görev başlat",function(){K.karne=null;Z.sakla();karnem();});
}
var KISI=[[["zo","Horoz ZO","Kına renkli tüyleri ve 3D gözlüğü var."],["bilge","Bilge Horoz","Sakin konuşur, herkese yol gösterir."],["gidak","Gıdak Hanım","Çok çalışkandır, çift sarılı yumurtlar."],["cilli","Çilli","Her görevini zamanında yapar."]],
  [["obur","Obur Civciv","Acıkınca avazı çıktığı kadar bağırır."],["ibik","Kırmızı İbik","Veteriner randevusuna yetişemeyen hindi."],["lili","Güvercin Lili","Çiftliğin postacısı, haberi ormana uçurur."],["kaz","Kazlar","Her gün dereye giderler."]],
  [["tilki","Haberci Tilki","Mikrofonuyla röportaj yapmaya gelir."],["zurafa","Haberci Zürafa","Uzun boylu haberci, kameranın yanında bekler."],["civciv","Civcivler","Sabahları okula giderler."]]];
function kisi(t){
  t=t||0;var L=KISI[t],k=Z.ac("Kim kimdir?","","orta"),d={};L.forEach(function(x){d[x[0]]=x[0];});
  yerlestir(k,{soru:"Karakterleri özellikleriyle eşleştir. ("+(t+1)+" / "+KISI.length+")",sinif:"kimdir",p:karis(L).map(function(x){return[x[0],R("p-"+x[0])+"<span>"+x[1]+"</span>"];}),h:karisik(L).map(function(x){return[x[0],"<b>"+x[2]+"</b>"];}),d:d,
    ipucu:function(){return"Bu özellik başka birinin. Bir daha düşün.";},son:t<2?"Hepsi doğru!":"Kitabın bütün karakterlerini tanıyorsun!",bitti:function(_,kok){if(t<2)dugme(kok,"Sıradaki karakterler",function(){kisi(t+1);});else Z.tamam("kisi");}});
}
var YUZ=[["Mutlu","#ffd84f",'<path d="M31 43v5M69 43v5M28 62q22 24 44 0"/>'],["Şaşkın","#ffc93c",'<circle cx="33" cy="45" r="7"/><circle cx="67" cy="45" r="7"/><path d="M24 29q9-7 17-3M59 26q9-4 17 3"/><ellipse cx="50" cy="71" rx="8" ry="11" fill="#2b211b"/>'],["Heyecanlı","#ffab2e",'<path d="M25 46q8-13 16 0M59 46q8-13 16 0"/><path d="M27 59h46q-4 24-23 24T27 59z" fill="#fff"/>'],["Öfkeli","#f0563a",'<path d="M22 32l20 10M78 32L58 42M34 49v4M66 49v4M32 76q18-16 36 0"/>'],["Endişeli","#a9c7e8",'<path d="M23 39l18-8M77 39l-18-8M33 47v5M67 47v5M31 73q7-9 13-2t13 0 12-1"/><path d="M83 49q-8 12 0 14 8-2 0-14z" fill="#fff"/>']];
function yuz(i){return'<svg class="yuz" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="'+YUZ[i][1]+'"/>'+YUZ[i][2]+"</svg>";}
var DUYGU=[{r:["k-muhabir"],s:"Haberciler beklerken ne hissetti?",d:3,ip:"Beklediler, kimse gelmedi. Böyle bir durumda sen ne hissederdin?",ok:"Öfkelendi! Hiç kimse onları karşılamadı."},
  {r:["p-lili","p-bilge"],s:"Horoz ZO hastalandığında Güvercin Lili, Bilge Horoz’a gitti. ZO’nun hastalandığını duyunca Bilge Horoz ne hissetti?",d:4,ip:"Bir arkadaşının hasta olduğunu duysan ne hissederdin?",ok:"Endişelendi! Hemen ZO’ya yardıma koştular."}];
function duygu(t){
  t=t||0;var q=DUYGU[t],k=Z.ac("Duygu termometresi");
  k.innerHTML='<div class="duygu"><div class="d-soru">'+q.r.map(R).join("")+'<p class="soru">'+esc(q.s)+'</p></div><div class="termo"><div class="tup"><i style="height:4%"></i></div><div class="yuzler">'+[4,3,2,1,0].map(function(i){return'<button type="button" data-y="'+i+'">'+yuz(i)+"<span>"+YUZ[i][0]+"</span></button>";}).join("")+'</div></div><p class="geri" role="status">Duygunun yüzüne dokun, termometre oraya yükselsin.</p><div class="alt"></div></div>';
  var kok=k.firstChild,g=kok.querySelector(".geri"),bit=false,hata=false;if(!t)karsila(kok,"p-tilki","tilki","Kameramızı kurduk, bekledik, bekledik… Kimse gelmedi! Biz o sırada neler hissettik, bil bakalım?");
  kok.addEventListener("click",function(e){var b=e.target.closest("[data-y]");if(!b||bit)return;var y=+b.dataset.y,c=kok.querySelector(".tup i");c.style.height=(y*20+10)+"%";c.style.background=YUZ[y][1];
    [].forEach.call(kok.querySelectorAll("[data-y]"),function(x){x.classList.toggle("secili",x===b);});
    if(y!==q.d){hata=true;g.textContent=q.ip;return;}
    bit=true;b.classList.remove("secili");b.classList.add("dogru");g.textContent=q.ok;K.yanit["duygu"+t]={s:q.s,c:YUZ[y][0],ilk:!hata};Z.sakla();
    if(t<DUYGU.length-1)dugme(kok,"Sıradaki soru",function(){duygu(t+1);});else Z.tamam("duygu");});
}
/* fotoğraf: küçültülüp bu cihazda saklanır */
function foto(kok,anahtar,yazi){
  kok.insertAdjacentHTML("beforeend",'<div class="foto"><label class="git" style="--r:var(--mavi)">'+esc(yazi)+'<input type="file" accept="image/*"></label><div class="onizle"></div></div>');
  var f=kok.lastChild,o=f.querySelector(".onizle");
  function goster(){o.innerHTML=K[anahtar]?'<img src="'+K[anahtar]+'" alt="Eklediğin resim"><button type="button" class="ince">Resmi kaldır</button>':"";var s=o.querySelector("button");if(s)s.onclick=function(){delete K[anahtar];Z.sakla();goster();};}
  goster();
  f.querySelector("input").onchange=function(){var d=this.files[0];if(!d)return;var m=new Image(),u=URL.createObjectURL(d);
    m.onload=function(){var q=Math.min(1,900/Math.max(m.width,m.height)),c=document.createElement("canvas");c.width=Math.round(m.width*q);c.height=Math.round(m.height*q);var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);K[anahtar]=c.toDataURL("image/jpeg",.8);var ok=Z.sakla();goster();if(!ok)o.insertAdjacentText("beforeend","Bu cihazda yer kalmadı. Resim, sayfayı kapatınca silinir.");};
    m.onerror=function(){o.textContent="Bu dosya açılamadı. Bir fotoğraf seç.";};m.src=u;this.value="";};
}
function kolye(){
  var k=Z.ac("Zaman kolyesi atölyesi"),RENK=["#d93a1c","#f39a2b","#ffcb3d","#5f8a2b","#1f9fb0","#1f5f95","#6b4a8a","#2b211b"],renk=RENK[0],kal=14,gecmis=[],cizer=null;
  k.innerHTML='<div class="kolye"><div class="k-ic"><div class="k-tuval"><svg viewBox="0 0 400 470" aria-hidden="true"><path class="zincir" d="M60 0C60 90 130 130 188 146M340 0C340 90 270 130 212 146"/><circle cx="200" cy="156" r="16"/><circle cx="200" cy="312" r="150"/></svg><canvas width="560" height="560" aria-label="Kolye çizim alanı"></canvas></div><div class="k-arac"><div class="renkler">'+RENK.map(function(r,i){return'<button type="button" data-r="'+r+'" aria-label="Renk '+(i+1)+'" aria-pressed="'+!i+'" style="background:'+r+'"></button>';}).join("")+'</div><div class="uclar"><button type="button" data-u="6" aria-pressed="false">İnce</button><button type="button" data-u="14" aria-pressed="true">Orta</button><button type="button" data-u="32" aria-pressed="false">Kalın</button><button type="button" data-u="sil" aria-pressed="false">Silgi</button></div><button type="button" class="ince" data-geri="1">Son çizgiyi geri al</button><button type="button" class="ince" data-temiz="1">Baştan çiz</button></div></div><label class="soru" for="hatir">Kolyem bana neyi hatırlatsın?</label><input id="hatir" maxlength="120" autocomplete="off" value="'+esc(K.hatir||"")+'"><p class="not">Sınıfta yapmak istersen karton, boya kalemi ve ip yeter. 10 dakikada kolyeni kes, süsle, sonra fotoğrafını ekle.</p></div>';
  var kok=k.firstChild,c=kok.querySelector("canvas"),x=c.getContext("2d"),silgi=false;karsila(kok,"p-gidak","gidak","ZO’nun saatli kolyesi pek güzel oldu! Şimdi kendi kolyeni tasarla. Sana neyi hatırlatsın istersin?");foto(kok,"kolyeFoto","Karton kolyemin fotoğrafını ekle");
  x.lineCap=x.lineJoin="round";if(K.kolye){var m=new Image();m.onload=function(){x.drawImage(m,0,0);};m.src=K.kolye;}
  function n(e){var b=c.getBoundingClientRect();return[(e.clientX-b.left)*560/b.width,(e.clientY-b.top)*560/b.height];}
  function kaydet(){K.kolye=c.toDataURL("image/png");Z.sakla();Z.tamam("kolye");}
  function ciz(e){var y=n(e);x.globalCompositeOperation=silgi?"destination-out":"source-over";x.strokeStyle=renk;x.lineWidth=silgi?36:kal;x.beginPath();x.moveTo(cizer[0],cizer[1]);x.lineTo(y[0]+.01,y[1]);x.stroke();cizer=y;}
  c.onpointerdown=function(e){e.preventDefault();gecmis.push(x.getImageData(0,0,560,560));if(gecmis.length>15)gecmis.shift();try{c.setPointerCapture(e.pointerId);}catch(_){}cizer=n(e);ciz(e);};c.onpointermove=function(e){if(cizer)ciz(e);};c.onpointerup=c.onpointercancel=function(){if(cizer){cizer=null;kaydet();}};
  kok.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;function tek(s){[].forEach.call(kok.querySelectorAll(s),function(o){o.setAttribute("aria-pressed",o===b);});}
    if(b.dataset.r){renk=b.dataset.r;tek("[data-r]");if(silgi){silgi=false;[].forEach.call(kok.querySelectorAll("[data-u]"),function(o){o.setAttribute("aria-pressed",o.dataset.u===String(kal));});}}
    else if(b.dataset.u){silgi=b.dataset.u==="sil";if(!silgi)kal=+b.dataset.u;tek("[data-u]");}
    else if(b.dataset.geri&&gecmis.length){x.putImageData(gecmis.pop(),0,0);kaydet();}else if(b.dataset.temiz){gecmis.push(x.getImageData(0,0,560,560));x.clearRect(0,0,560,560);delete K.kolye;Z.sakla();}});
  $("hatir").oninput=function(){K.hatir=this.value;Z.sakla();};
}
var ACIK=[["erken","Horoz ZO televizyon izlemek yerine hep erken uyansa ne olurdu?"],["bolum","Bu kitabı sen yazsan hangi bölümü değiştirmek isterdin?"],["kapak","Kitabın kapağını sen çizsen nasıl olurdu?"]];
function soz(){
  var a=K.acik=K.acik||{},k=Z.ac("Söz sende");
  k.innerHTML='<div class="soz">'+ACIK.map(function(q){return'<label class="soru" for="a-'+q[0]+'">'+q[1]+'</label><textarea id="a-'+q[0]+'" data-a="'+q[0]+'" maxlength="1500">'+esc(a[q[0]]||"")+"</textarea>";}).join("")+"</div>";
  var kok=k.firstChild;foto(kok,"kapakFoto","Çizdiğim kapağın fotoğrafını ekle");kok.insertAdjacentHTML("beforeend",'<p class="geri" role="status">Yazdıkların kendiliğinden kaydedilir.</p><div class="alt"></div>');
  kok.addEventListener("input",function(e){var b=e.target.dataset.a;if(!b)return;a[b]=e.target.value;var ok=Z.sakla();kok.querySelector(".geri").textContent=ok?"Kaydedildi.":"Bu cihaz kaydetmeye izin vermiyor. Kapatmadan önce Yanıtlarım bölümünden yazdır.";if(ACIK.every(function(q){return(a[q[0]]||"").trim();}))Z.tamam("soz");});
  dugme(kok,"Yanıtlarımı gör",rapor);
}
/* ---------- rapor ---------- */
function raporIc(){
  function p(t){return t&&t.trim()?"<p>"+esc(t.trim()).replace(/\n/g,"<br>")+"</p>":'<p class="yok">Henüz yanıtlanmadı.</p>';}
  var a=K.acik||{},q=K.karne,h='<h2>3D Gözlüklü Horoz ZO</h2><p class="kunye"><b>'+esc((K.ad||"").trim()||"Adı yazılmadı")+"</b>, "+new Date().toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"})+"</p>";
  h+="<h3>Açık uçlu sorular</h3>"+ACIK.map(function(x){return"<h4>"+x[1]+"</h4>"+p(a[x[0]]);}).join("")+(K.kapakFoto?'<img src="'+K.kapakFoto+'" alt="Öğrencinin kapak çizimi">':"")+"<h4>Sen yazar olsaydın bu hikâyeyi nasıl bitirirdin?</h4>"+p(K.sonyazi);
  h+="<h3>Zaman kolyesi</h3><h4>Kolyem bana neyi hatırlatsın?</h4>"+p(K.hatir)+(K.kolye?'<img class="kol" src="'+K.kolye+'" alt="Kolye çizimi">':"")+(K.kolyeFoto?'<img src="'+K.kolyeFoto+'" alt="Karton kolye">':"");
  h+="<h3>Sorumluluk karnesi</h3><h4>Görev</h4>"+p(q&&q.gorev)+(q&&q.gun.length?"<p>"+q.gun.map(function(g,i){return"★ "+(i+1)+". gün, "+esc(g);}).join("<br>")+"</p>":"")+(q&&q.aile&&q.aile.trim()?"<h4>Ailenin notu</h4>"+p(q.aile):"");
  var y=Object.keys(K.yanit).map(function(i){return K.yanit[i];});
  h+="<h3>Okurken yanıtladığı sorular</h3>"+(y.length?"<ul>"+y.map(function(x){return"<li>"+esc(x.s)+(x.c?" <b>"+esc(x.c)+"</b>":"")+(x.ilk==null?"":x.ilk?" (ilk denemede doğru)":" (ipucuyla doğru)")+"</li>";}).join("")+"</ul>":p(""));
  var b=K.puan&&Object.keys(K.puan);h+="<h3>Kitap sonu soruları</h3>"+(b?"<ul>"+b.map(function(x){return"<li>"+esc(x)+": <b>"+K.puan[x][0]+" / "+K.puan[x][1]+"</b></li>";}).join("")+"</ul>":p(""));
  return h;
}
var RSTIL="body{font:16px/1.5 system-ui,sans-serif;color:#2b211b;max-width:720px;margin:32px auto;padding:0 20px}h2{margin:0}h3{margin:28px 0 6px;color:#00713e;border-bottom:2px solid #00713e}h4{margin:14px 0 2px}p{margin:0 0 8px}.yok{color:#776}img{max-width:320px;max-height:320px;display:block;margin:10px 0;border:1px solid #ccc}img.kol{border-radius:50%}";
function dosya(){return new File(['<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Horoz ZO yanıtları</title><style>'+RSTIL+"</style></head><body>"+raporIc()+"</body></html>"],"horoz-zo-yanitlarim.html",{type:"text/html"});}
function rapor(){
  var k=Z.ac("Yanıtlarım"),pay=false;try{pay=!!(navigator.canShare&&navigator.canShare({files:[dosya()]}));}catch(e){}
  k.innerHTML='<div class="raporum"><label class="soru" for="adim">Adın soyadın</label><input id="adim" maxlength="60" autocomplete="off" value="'+esc(K.ad||"")+'"><p class="not">Yanıtların yalnız bu cihazda durur. Öğretmenine vermek için yazdır ya da dosya olarak kaydet.</p><div class="alt"><button type="button" class="git" data-yaz="1">Yazdır veya PDF yap</button><button type="button" class="git" data-indir="1" style="--r:var(--mavi)">Dosya olarak kaydet</button>'+(pay?'<button type="button" class="git" data-pay="1" style="--r:#6b4a8a">Gönder</button>':"")+'</div><div class="rapor">'+raporIc()+'</div><button type="button" class="ince" data-sil="1">Bu cihazdaki yanıtları sil</button></div>';
  $("adim").oninput=function(){K.ad=this.value;Z.sakla();k.querySelector(".rapor").innerHTML=raporIc();};
  Z.tik(function(b){
    if(b.dataset.yaz){$("basim").innerHTML=raporIc();window.print();}
    else if(b.dataset.indir){var u=URL.createObjectURL(dosya()),l=document.createElement("a");l.href=u;l.download="horoz-zo-yanitlarim.html";l.click();setTimeout(function(){URL.revokeObjectURL(u);},4000);}
    else if(b.dataset.pay)navigator.share({files:[dosya()],title:"Horoz ZO yanıtlarım"}).catch(function(){});
    else if(b.dataset.sil){if(b.dataset.sil==="1"){b.dataset.sil="2";b.textContent="Hepsi silinsin mi? Silmek için yeniden dokun.";return;}
      Object.keys(K).forEach(function(x){delete K[x];});K.yapildi={};K.yanit={};Z.sakla();[].forEach.call(document.querySelectorAll(".kart.bitti"),function(x){x.classList.remove("bitti");x.querySelector(".yil").remove();});rapor();}
  });
}

/* ================= liste ================= */
function E(b,s,id,ad,ne,g,ac,ek){return Object.assign({b:b,s:s,id:id,ad:ad,ne:ne,g:g,ac:ac},ek||{});}
var L=[
  E(1,0,"dedektif","Kapak dedektifi","Büyüteçle kapağı incele, üç nesne bul.",G("kapak"),dedektif,{k:"50% 62%"}),
  E(1,0,"kim","Kim seslendi?","Sesi dinle, hayvanı tanı.",G("k-meclis"),kim,{kod:"TADB.2.a, T.D.1.3"}),
  E(1,0,"yumurta","Kelime yumurtaları","Yumurtayı kır, kelimeyi resmiyle eşleştir.",G("k-kumes"),yumurta,{kod:"TADB.2.a"}),
  E(1,0,"sabah","Benim bir sabahım","Bir günü oluş sırasına koy.",G("sabah-1"),sabah,{kod:"T.K.2.2"}),
  E(2,5,"tanis","Karakterlerle tanış","ZO ve kümes halkı kimler?",G("k-ciftlik"),tanis),
  E(2,6,"s6","Küçük bir soru","Öğle vakti çiftlikte neler oluyordu?",G("t-7"),soruAc("s6","Küçük bir soru",S.s6),{k:"20% 60%"}),
  E(2,7,"s7","Tahmin et","ZO neden ötmedi?",G("p-zo"),soruAc("s7","Tahmin et",S.s7)),
  E(2,8,"olay","Olayları sırala","Buraya kadar neler oldu?",G("p-obur"),olay),
  E(2,10,"s10","Yüzlerden oku","Sinirlenince yüzümüz nasıl olur?",G("yuz-saskin"),soruAc("s10","Yüzlerden oku",S.s10)),
  E(2,12,"gec","Zamanında uyansaydı","Civcivleri ve kazları yerine götür.",G("p-civciv"),gec),
  E(2,16,"s16","Aklı başına gelmek","Bu söz ne demek?",G("p-bilge"),soruAc("s16","Aklı başına gelmek",S.s16)),
  E(2,20,"s20","Kalbi kırılmak","Bu söz ne demek?",G("t-21"),soruAc("s20","Kalbi kırılmak",S.s20)),
  E(2,22,"s22","Gıdak Hanım’ı tanı","Hangisi onun özelliği değil?",G("p-gidak"),soruAc("s22","Gıdak Hanım’ı tanı",S.s22)),
  E(2,26,"s26","Haberciler kim?","Çiftliğe haber yapmaya kim geldi?",G("yol"),soruAc("s26","Haberciler kim?",S.s26)),
  E(2,33,"s33","Çilli’nin karnesi","Sence nasıl görünüyor?",G("p-cilli"),soruAc("s33","Çilli’nin karnesi",S.s33)),
  E(3,0,"tren","Hikâye treni","Yedi olayı vagon vagon diz.",G("t-4"),tren),
  E(3,0,"karnem","Yıldızlı sorumluluk karnem","Ailenle evde, üç gün.",G("t-33"),karnem),
  E(3,0,"kisi","Kim kimdir?","Bütün karakterleri özellikleriyle eşleştir.",G("p-lili"),kisi),
  E(3,0,"duygu","Duygu termometresi","Kim ne hissetti?",G("p-zurafa"),duygu),
  E(3,0,"kolye","Zaman kolyesi atölyesi","Kendi kolyeni çiz.",G("k-saat"),kolye),
  E(3,0,"soz","Söz sende","Üç soru, kendi cümlelerin.",G("t-37"),soz),
  E(3,0,"sorular","Kitap sonu soruları","Okuduğunu ne kadar anladın?",G("t-40"),Z.sorular),
  E(3,0,"rapor","Yanıtlarım","Yazdıklarını gör, yazdır, öğretmenine ver.",G("t-28"),rapor)
];
V.oyun.forEach(function(o){var x=E(o.b,o.b===2?o.sayfa:0,o.id,o.ad,o.ne,"oyun-resim/"+o.id+".webp",oyunAc(o),{oyun:1}),i=0;
  if(o.b===3)i=L.findIndex(function(y){return y.id==="karnem";});else{while(i<L.length&&(L[i].b<2||L[i].b===2&&L[i].s<o.sayfa))i++;}   /* aynı sayfada oyun önce gelir */
  L.splice(i,0,x);});
Z.kur(L);
})();
