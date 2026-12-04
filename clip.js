function init(){var a=document.getElementById('clipAudio'),b=document.getElementById('clipPlay'),f=document.getElementById('clipFill'),bar=document.getElementById('clipBar'),st=document.getElementById('clipStat');
function t(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function show(){st.textContent=(a.paused&&!a.currentTime)?'اضغط للتشغيل':t(a.currentTime)+' / '+t(a.duration)}
var sg=document.getElementById('song');if(sg)sg.addEventListener('play',function(){if(!a.paused)a.pause()});
b.addEventListener('click',function(){if(a.paused){document.querySelectorAll('audio,video').forEach(function(m){if(m!==a&&!m.paused)m.pause()});a.play()}else a.pause()});
a.addEventListener('play',function(){b.textContent='❚❚';show()});
a.addEventListener('pause',function(){b.textContent='▶';show()});
a.addEventListener('ended',function(){b.textContent='▶';f.style.width='0';a.currentTime=0;show()});
a.addEventListener('timeupdate',function(){if(a.duration)f.style.width=(a.currentTime/a.duration*100)+'%';show()});
bar.addEventListener('click',function(e){var r=bar.getBoundingClientRect();if(a.duration)a.currentTime=(1-(e.clientX-r.left)/r.width)*a.duration});
}
(function w(n){if(document.getElementById('clipAudio')&&document.getElementById('clipPlay')){init();return}if(n>150)return;setTimeout(function(){w(n+1)},200)})(0);
