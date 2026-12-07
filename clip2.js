(function(){
function init(){
var ph=document.querySelector('#photos .ph');
if(!ph||document.getElementById('duaAudio'))return;
var box=document.createElement('div');box.className='player on';box.id='duaPlayer';box.style.cssText='margin:-6px 0 22px';
var html='<audio id="duaIntro" src="ayah-intro.mp3" preload="metadata"></audio><audio id="duaAudio" src="dua.m4a?v=2" preload="metadata"></audio>'
 + '<div class="pb" style="align-items:flex-start">'
 + '<button class="pp" id="duaPlay" type="button" aria-label="تشغيل أو إيقاف" style="margin-top:2px">\u25B6</button>'
 + '<div class="pm">'
 + '<div class="pt" style="display:flex;flex-direction:column;gap:2px;text-align:right"><div style="margin:0 0 10px"><div style="font-size:.86rem;line-height:1.95;font-weight:500;color:#fff">وَمِنۡ ءَايَٰتِهِۦٓ أَنۡ خَلَقَ لَكُم مِّنۡ أَنفُسِكُمۡ أَزۡوَٰجٗا لِّتَسۡكُنُوٓاْ إِلَيۡهَا وَجَعَلَ بَيۡنَكُم مَّوَدَّةٗ وَرَحۡمَةًۚ إِنَّ فِي ذَٰلِكَ لَأٓيَٰتٖ لِّقَوۡمٖ يَتَفَكَّرُونَ</div><div style="font-size:.68rem;color:#cbb9ea;margin-top:2px">الروم ٢١</div></div><div style="margin:0 0 10px"><div style="font-size:.86rem;line-height:1.95;font-weight:500;color:#fff">وَٱلَّذِينَ يَقُولُونَ رَبَّنَا هَبۡ لَنَا مِنۡ أَزۡوَٰجِنَا وَذُرِّيَّـٰتِنَا قُرَّةَ أَعۡيُنٖ وَٱجۡعَلۡنَا لِلۡمُتَّقِينَ إِمَامًا</div><div style="font-size:.68rem;color:#cbb9ea;margin-top:2px">الفرقان ٧٤</div></div><div style="margin:0 0 10px"><div style="font-size:.86rem;line-height:1.95;font-weight:500;color:#fff">دَعۡوَىٰهُمۡ فِيهَا سُبۡحَٰنَكَ ٱللَّهُمَّ وَتَحِيَّتُهُمۡ فِيهَا سَلَٰمٞۚ وَءَاخِرُ دَعۡوَىٰهُمۡ أَنِ ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ</div><div style="font-size:.68rem;color:#cbb9ea;margin-top:2px">يونس ١٠</div></div></div>'
 + '<div class="ps" id="duaStat" style="margin-top:6px">اضغط للتشغيل</div>'
 + '<div class="bar" id="duaBar" style="cursor:pointer"><i id="duaFill"></i></div>'
 + '</div>'
 + '<div class="disc">\uD83E\uDD0D</div>'
 + '</div>';
box.innerHTML=html;
ph.parentNode.insertBefore(box,ph.nextSibling);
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
