(function(){
function init(){
var ph=document.querySelector('#photos .ph');
if(!ph||document.getElementById('duaAudio'))return;
var box=document.createElement('div');box.className='player on';box.id='duaPlayer';box.style.cssText='margin:-6px 0 22px';
box.innerHTML='<audio id="duaAudio" src="dua.m4a?v=2" preload="metadata"></audio><div class="pb"><button class="pp" id="duaPlay" type="button" aria-label="تشغيل أو إيقاف">▶</button><div class="pm"><div class="pt">وَآخِرُ دَعْوَاهُمْ أَنِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ</div><div class="ps" id="duaStat">اضغط للتشغيل</div><div class="bar" id="duaBar" style="cursor:pointer"><i id="duaFill"></i></div></div><div class="disc">🤍</div></div>';
ph.parentNode.insertBefore(box,ph.nextSibling);
var a=document.getElementById('duaAudio'),b=document.getElementById('duaPlay'),f=document.getElementById('duaFill'),bar=document.getElementById('duaBar'),st=document.getElementById('duaStat');
function t(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function show(){st.textContent=(a.paused&&!a.currentTime)?'اضغط للتشغيل':t(a.currentTime)+' / '+t(a.duration)}
document.addEventListener('play',function(e){if(e.target!==a&&!a.paused)a.pause()},true);
b.addEventListener('click',function(){if(a.paused){document.querySelectorAll('audio,video').forEach(function(m){if(m!==a&&!m.paused)m.pause()});a.play()}else a.pause()});
a.addEventListener('play',function(){b.textContent='❚❚';show()});
a.addEventListener('pause',function(){b.textContent='▶';show()});
a.addEventListener('ended',function(){b.textContent='▶';f.style.width='0';a.currentTime=0;show()});
a.addEventListener('timeupdate',function(){if(a.duration)f.style.width=(a.currentTime/a.duration*100)+'%';show()});
bar.addEventListener('click',function(e){var r=bar.getBoundingClientRect();if(a.duration)a.currentTime=(1-(e.clientX-r.left)/r.width)*a.duration});
}
(function w(n){if(document.querySelector('#photos .ph')){init();return}if(n>150)return;setTimeout(function(){w(n+1)},200)})(0);
})();
