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
wrap.innerHTML='<audio id="duaIntro" src="ayah-intro.mp3" preload="metadata"></audio><audio id="duaAudio" src="dua.m4a?v=2" preload="metadata"></audio><audio id="duaYunus89" preload="none"></audio>'
 +'<div id="duaAyahs" style="font-size:1.05rem;line-height:1.5;color:#fff;text-shadow:0 1px 5px rgba(0,0,0,.75);margin-bottom:10px">🤍</div>'
 +'<div style="display:flex;align-items:center;gap:10px;direction:ltr">'
 +'<button class="pp" id="duaPlay" type="button" aria-label="تشغيل أو إيقاف" style="flex:0 0 auto">\u25B6</button>'
 +'<div style="flex:1;min-width:0;direction:rtl">'
 +'<div class="ps" id="duaStat" role="status" style="color:#e8d9ff">اضغط للتشغيل</div>'
 +'<div class="bar" id="duaBar" style="cursor:pointer;margin-top:5px"><i id="duaFill"></i></div>'
 +'</div></div>';
ph.appendChild(wrap);
var cap=ph.querySelector('p');
function fitCap(){wrap.style.bottom=(cap?cap.offsetHeight:0)+'px';}
fitCap();window.addEventListener('resize',fitCap);
if(window.ResizeObserver&&cap){new ResizeObserver(fitCap).observe(cap);}

['click','pointerdown','mousedown','touchstart'].forEach(function(ev){wrap.addEventListener(ev,function(e){e.stopPropagation();},false);});
var b=document.getElementById('duaPlay'),f=document.getElementById('duaFill'),bar=document.getElementById('duaBar'),st=document.getElementById('duaStat');
var tracks=['duaIntro','duaAudio','duaYunus89'].map(function(id){return document.getElementById(id)});
var phase=-1,run=0,known=[0,0,16.833];
function t(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function safe(m){return Number.isFinite(m.duration)&&m.duration>0}
function sum(n){return known.slice(0,n).reduce(function(s,x){return s+x},0)}
function show(){
 if(phase<0){st.textContent='اضغط للتشغيل';st.removeAttribute('aria-label');f.style.width='0';return}
 var tot=sum(tracks.length),el=sum(phase)+(tracks[phase].currentTime||0);
 var label=t(el)+' / '+t(tot);
 if(st.textContent!==label)st.textContent=label;
 f.style.width=(tot?Math.min(100,el/tot*100):0)+'%';
}
function stopAll(){
 run++;phase=-1;
 tracks.forEach(function(m){m.pause();try{m.currentTime=0}catch(e){}});
 b.textContent='▶';b.setAttribute('aria-label','تشغيل');show();
}
function play(i,pos){
 var current=++run;phase=i;
 tracks.forEach(function(m,j){if(j!==i){m.pause();try{m.currentTime=0}catch(e){}}});
 var m=tracks[i];
 if(i===2&&!m.hasAttribute('src')){
  b.textContent='❚❚';b.setAttribute('aria-label','إيقاف');st.textContent='جاري تحميل الصوت…';
  Promise.resolve().then(function(){if(!window.nlFetchYunus89)throw new Error('Not signed in');return window.nlFetchYunus89()}).then(function(url){
   if(current!==run)return;
   m.src=url;startTrack();
  }).catch(failed);
  return;
 }
 startTrack();
 function startTrack(){
 if(safe(m)||pos===0){try{m.currentTime=pos}catch(e){}}
 else m.addEventListener('loadedmetadata',function(){if(current===run)m.currentTime=Math.min(pos,m.duration)}, {once:true});
 b.textContent='❚❚';b.setAttribute('aria-label','إيقاف');show();
 m.play().catch(failed);
 }
 function failed(){if(current!==run)return;if(i===0){play(1,0);return}stopAll();st.textContent='الصوت متحمّلش، جرب تاني'}
}
b.addEventListener('click',function(){if(phase<0)play(0,0);else stopAll()});
tracks.forEach(function(m,i){
 m.addEventListener('loadedmetadata',function(){if(safe(m))known[i]=m.duration;show()});
 m.addEventListener('timeupdate',show);
 m.addEventListener('ended',function(){if(phase!==i)return;if(i+1<tracks.length)play(i+1,0);else stopAll()});
 m.addEventListener('pause',function(){if(phase===i&&!m.ended&&m.paused)stopAll()});
});
document.addEventListener('play',function(e){
 if(tracks.indexOf(e.target)>-1){document.querySelectorAll('audio,video').forEach(function(m){if(tracks.indexOf(m)===-1&&!m.paused)m.pause()})}
 else if(phase>=0)stopAll();
},true);
bar.addEventListener('click',function(e){
 var r=bar.getBoundingClientRect(),tot=sum(tracks.length);
 if(!r.width||!tot||!known[0]||!known[1])return;
 var pos=Math.max(0,Math.min(tot-.01,(1-(e.clientX-r.left)/r.width)*tot));
 var i=0;while(i<tracks.length-1&&pos>=known[i]){pos-=known[i];i++}play(i,pos);
});
show();
}
(function w(n){if(document.querySelector('#photos .ph')){init();return}if(n>150)return;setTimeout(function(){w(n+1)},200)})(0);
})();
