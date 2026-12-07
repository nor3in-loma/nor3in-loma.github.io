(function(){
function init(){
var ph=document.querySelector('#photos .ph');
if(!ph||document.getElementById('duaAudio'))return;
ph.style.position='relative';
ph.style.overflow='hidden';
var wrap=document.createElement('div');
wrap.id='duaPlayer';
wrap.style.cssText='position:absolute;left:0;right:0;bottom:0;z-index:3;padding:46px 12px 12px;direction:rtl;'
 +'background:linear-gradient(to top,rgba(16,8,38,.96) 0%,rgba(16,8,38,.92) 45%,rgba(16,8,38,.72) 70%,rgba(16,8,38,.28) 88%,rgba(16,8,38,0) 100%);';
wrap.innerHTML='<audio id="duaIntro" src="ayah-intro.mp3" preload="metadata"></audio><audio id="duaAudio" src="dua.m4a?v=2" preload="metadata"></audio>'
 +'<div id="duaAyahs" style="font-size:.78rem;line-height:1.9;color:#fff;text-shadow:0 1px 5px rgba(0,0,0,.75);margin-bottom:10px"><div style="margin:0 0 6px"><span style="margin-inline-end:5px">🤍</span>وَمِنۡ ءَايَٰتِهِۦٓ أَنۡ خَلَقَ لَكُم مِّنۡ أَنفُسِكُمۡ أَزۡوَٰجٗا لِّتَسۡكُنُوٓاْ إِلَيۡهَا وَجَعَلَ بَيۡنَكُم مَّوَدَّةٗ وَرَحۡمَةًۚ إِنَّ فِي ذَٰلِكَ لَأٓيَٰتٖ لِّقَوۡمٖ يَتَفَكَّرُونَ</div><div style="margin:0 0 6px">وَٱلَّذِينَ يَقُولُونَ رَبَّنَا هَبۡ لَنَا مِنۡ أَزۡوَٰجِنَا وَذُرِّيَّـٰتِنَا قُرَّةَ أَعۡيُنٖ وَٱجۡعَلۡنَا لِلۡمُتَّقِينَ إِمَامًا</div><div style="margin:0 0 6px">دَعۡوَىٰهُمۡ فِيهَا سُبۡحَٰنَكَ ٱللَّهُمَّ وَتَحِيَّتُهُمۡ فِيهَا سَلَٰمٞۚ وَءَاخِرُ دَعۡوَىٰهُمۡ أَنِ ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ</div></div>'
 +'<div style="display:flex;align-items:center;gap:10px;direction:ltr">'
 +'<button class="pp" id="duaPlay" type="button" aria-label="تشغيل أو إيقاف" style="flex:0 0 auto">\u25B6</button>'
 +'<div style="flex:1;min-width:0;direction:rtl">'
 +'<div class="ps" id="duaStat" style="color:#e8d9ff">اضغط للتشغيل</div>'
 +'<div class="bar" id="duaBar" style="cursor:pointer;margin-top:5px"><i id="duaFill"></i></div>'
 +'</div></div>';
ph.appendChild(wrap);
['click','pointerdown','mousedown','touchstart'].forEach(function(ev){wrap.addEventListener(ev,function(e){e.stopPropagation();},false);});
var intro=document.getElementById('duaIntro');
var a=document.getElementById('duaAudio'),b=document.getElementById('duaPlay'),f=document.getElementById('duaFill'),bar=document.getElementById('duaBar'),st=document.getElementById('duaStat');
var phase='idle';
function t(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function d1(){return isFinite(intro.duration)?intro.duration:0}
function d2(){return isFinite(a.duration)?a.duration:0}
function show(){
  if(phase==='idle'){st.textContent='اضغط للتشغيل';f.style.width='0';return}
  var tot=d1()+d2();
  var el=(phase==='dua'?d1():(intro.currentTime||0))+(phase==='dua'?(a.currentTime||0):0);
  st.textContent=t(el)+' / '+t(tot);
  if(tot>0)f.style.width=(el/tot*100)+'%';
}
function stopAll(){
  try{intro.pause();intro.currentTime=0}catch(e){}
  try{a.pause();a.currentTime=0}catch(e){}
  phase='idle';b.textContent='\u25B6';show();
}
function playAyah(){
  phase='dua';
  try{a.currentTime=0}catch(e){}
  var p=a.play();
  if(p&&p.catch)p.catch(function(){stopAll()});
  show();
}
function start(){
  document.querySelectorAll('audio,video').forEach(function(m){if(m!==intro&&m!==a&&!m.paused)m.pause()});
  try{intro.currentTime=0}catch(e){}
  phase='intro';b.textContent='\u275A\u275A';show();
  var p=intro.play();
  if(p&&p.catch)p.catch(function(){playAyah()});
}
b.addEventListener('click',function(){if(phase==='idle')start();else stopAll()});
intro.addEventListener('ended',function(){if(phase==='intro')playAyah()});
intro.addEventListener('error',function(){if(phase==='intro')playAyah()});
a.addEventListener('ended',function(){if(phase==='dua')stopAll()});
intro.addEventListener('timeupdate',show);
a.addEventListener('timeupdate',show);
intro.addEventListener('play',function(){b.textContent='\u275A\u275A'});
a.addEventListener('play',function(){b.textContent='\u275A\u275A'});
intro.addEventListener('pause',function(){if(intro.ended)return;if(phase==='intro'){phase='idle';b.textContent='\u25B6';show()}});
a.addEventListener('pause',function(){if(a.ended)return;if(phase==='dua'){phase='idle';b.textContent='\u25B6';show()}});
document.addEventListener('play',function(e){if(e.target!==intro&&e.target!==a){if(!intro.paused||!a.paused)stopAll()}},true);
bar.addEventListener('click',function(e){
  var r=bar.getBoundingClientRect(),x=d1(),y=d2(),tot=x+y;
  if(!tot)return;
  var pos=(1-(e.clientX-r.left)/r.width)*tot;
  if(pos<=x){try{a.pause();a.currentTime=0}catch(z){};phase='intro';try{intro.currentTime=pos}catch(z){};intro.play();b.textContent='\u275A\u275A'}
  else{try{intro.pause();intro.currentTime=x}catch(z){};phase='dua';try{a.currentTime=pos-x}catch(z){};a.play();b.textContent='\u275A\u275A'}
  show();
});
show();
}
(function w(n){if(document.querySelector('#photos .ph')){init();return}if(n>150)return;setTimeout(function(){w(n+1)},200)})(0);
})();
