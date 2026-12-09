/* ===== Ludo — nor3in-loma (self-contained) ===== */
(function(){
"use strict";
if(window.__ldBooted)return; window.__ldBooted=1;

/* ---------- constants ---------- */
var RING=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
var START={R:0,G:13,Y:26,B:39};
var HOMEC={R:[[1,7],[2,7],[3,7],[4,7],[5,7]],G:[[7,1],[7,2],[7,3],[7,4],[7,5]],Y:[[13,7],[12,7],[11,7],[10,7],[9,7]],B:[[7,13],[7,12],[7,11],[7,10],[7,9]]};
var SAFE=[0,8,13,21,26,34,39,47];
var PLAY=['R','G'];
var OWNER={R:'X',G:'O'};
var CLR={
 R:{main:'#ff4d6d',dark:'#9d0c30',deep:'#c81f47',light:'#ffd3dc'},
 G:{main:'#2ecc71',dark:'#0c6b36',deep:'#12a355',light:'#cdf7de'},
 Y:{main:'#ffc93c',dark:'#a3730a',deep:'#d9a01c',light:'#ffeeb8'},
 B:{main:'#4d8dff',dark:'#16339e',deep:'#2a63d6',light:'#ccdcff'}
};
var YARD={R:[0,0],G:[9,0],Y:[9,9],B:[0,9]};
var FIN={R:[280,320],G:[320,280]};
var NM={X:'كوكو',O:'كتكوتي'};
var ARD='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d]})}
function $(i){return document.getElementById(i)}

/* ---------- geometry ---------- */
function cellC(cx,cy){return [40+cx*40,40+cy*40]}
function yardC(c,i){var g=YARD[c];return [20+(g[0]+1.5+(i%2)*3)*40,20+(g[1]+1.5+((i/2)|0)*3)*40]}
function finC(c,i){var f=FIN[c];return [f[0]+[-9,9,-9,9][i],f[1]+[-9,-9,9,9][i]]}
function centerOf(c,i,p){
  if(p===-1)return yardC(c,i);
  if(p<=50){var q=RING[(START[c]+p)%52];return cellC(q[0],q[1])}
  if(p<=55){var q=HOMEC[c][p-51];return cellC(q[0],q[1])}
  return finC(c,i);
}
function keyOf(c,i,p){
  if(p===-1)return 'y'+c+i;
  if(p<=50)return 'r'+((START[c]+p)%52);
  if(p<=55)return 'h'+c+p;
  return 'f'+c+i;
}

/* ---------- board svg ---------- */
function rect(x,y,w,h,r,fill,extra){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+(extra||'')+'/>'}
function star(cx,cy,r,fill,extra){
  var pts=[],i,a;
  for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;var rr=(i%2?r*.44:r);pts.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1))}
  return '<polygon points="'+pts.join(' ')+'" fill="'+fill+'" '+(extra||'')+'/>';
}
function boardSvg(){
  var s='<defs>'
   +'<linearGradient id="ldFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b2499"/><stop offset=".55" stop-color="#2a1470"/><stop offset="1" stop-color="#120a2b"/></linearGradient>'
   +'<linearGradient id="ldSurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#e9dec2"/></linearGradient>'
   +'<linearGradient id="ldCell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1e8d3"/></linearGradient>'
   +'<filter id="ldSh" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".3"/></filter>';
  ['R','G','Y','B'].forEach(function(c){
    var k=CLR[c];
    s+='<radialGradient id="ldYd'+c+'" cx="34%" cy="26%" r="86%"><stop offset="0" stop-color="'+k.light+'"/><stop offset=".55" stop-color="'+k.main+'"/><stop offset="1" stop-color="'+k.dark+'"/></radialGradient>'
     +'<radialGradient id="ldPc'+c+'" cx="33%" cy="22%" r="84%"><stop offset="0" stop-color="'+k.light+'"/><stop offset=".48" stop-color="'+k.main+'"/><stop offset="1" stop-color="'+k.dark+'"/></radialGradient>';
  });
  s+='</defs>';
  s+=rect(-20,-20,680,680,26,'url(#ldFrame)');
  s+=rect(-6,-6,652,652,20,'url(#ldSurf)');
  s+='<rect x="-6" y="-6" width="652" height="652" rx="20" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>';
  ['R','G','Y','B'].forEach(function(c){
    var g=YARD[c],x=20+g[0]*40,y=20+g[1]*40,dim=(PLAY.indexOf(c)<0)?' opacity=".45"':'';
    s+='<g'+dim+'>'+rect(x+6,y+6,228,228,20,'url(#ldYd'+c+')','filter="url(#ldSh)"')
      +rect(x+32,y+32,176,176,16,'#fdfaf1','opacity=".95"');
    for(var i=0;i<4;i++){var yc=yardC(c,i);
      s+='<circle cx="'+yc[0]+'" cy="'+yc[1]+'" r="19" fill="#ffffff" opacity=".38" stroke="'+CLR[c].dark+'" stroke-opacity=".4" stroke-width="2"/>'}
    s+='</g>';
  });
  RING.forEach(function(q){
    s+=rect(20+q[0]*40+1.5,20+q[1]*40+1.5,37,37,7,'url(#ldCell)','stroke="#ddd1b0" stroke-width="1"');
  });
  ['R','G','Y','B'].forEach(function(c){
    var k=CLR[c],st=RING[START[c]];
    s+=rect(20+st[0]*40+1.5,20+st[1]*40+1.5,37,37,7,k.main,'stroke="'+k.dark+'" stroke-width="1.5"');
    HOMEC[c].forEach(function(q){
      s+=rect(20+q[0]*40+1.5,20+q[1]*40+1.5,37,37,7,k.light,'stroke="'+k.main+'" stroke-width="1.4"');
    });
  });
  [8,21,34,47].forEach(function(idx){
    var q=RING[idx],cx=40+q[0]*40,cy=40+q[1]*40;
    s+=star(cx,cy,12,'#c9b98e','opacity=".55"');
  });
  s+='<polygon points="260,260 260,380 320,320" fill="'+CLR.R.main+'"/>'
   +'<polygon points="260,260 380,260 320,320" fill="'+CLR.G.main+'"/>'
   +'<polygon points="380,260 380,380 320,320" fill="'+CLR.Y.main+'"/>'
   +'<polygon points="260,380 380,380 320,320" fill="'+CLR.B.main+'"/>'
   +'<polygon points="260,260 320,320 260,380" fill="#000" opacity=".07"/>'
   +'<polygon points="380,260 320,320 380,380" fill="#000" opacity=".07"/>'
   +'<circle cx="320" cy="320" r="26" fill="#fffdf7" opacity=".95"/>'
   +'<path d="M320,333 C305,322 300,314 305,307 C309,301.5 317,303 320,310 C323,303 331,301.5 335,307 C340,314 335,322 320,333 Z" fill="#ff6fa5"/>';
  return s;
}
function pieceSvg(c,i){
  var k=CLR[c];
  return '<g class="ld-pc" data-c="'+c+'" data-i="'+i+'">'
   +'<circle class="ld-ring" r="21" fill="none" stroke="#ffb703" stroke-width="3.5"/>'
   +'<circle class="ld-ring2" r="26" fill="none" stroke="#ffb703" stroke-width="6" opacity=".18"/>'
   +'<g transform="scale(1.3)">'
   +'<ellipse cx="0" cy="13.4" rx="10.4" ry="3.6" fill="rgba(0,0,0,.26)"/>'
   +'<ellipse cx="0" cy="11.4" rx="9.4" ry="3.4" fill="'+k.deep+'"/>'
   +'<path d="M-8.8,11.2 C-8.8,4.4 -3.2,3.2 0,-2.4 C-3.2,-6 -5.1,-8.8 -5.1,-11.6 A5.1,5.1 0 1 1 5.1,-11.6 C5.1,-8.8 3.2,-6 0,-2.4 C3.2,3.2 8.8,4.4 8.8,11.2 Z" fill="url(#ldPc'+c+')" stroke="'+k.dark+'" stroke-width="1.1" stroke-linejoin="round"/>'
   +'<ellipse cx="-2.4" cy="-12.6" rx="1.9" ry="1.4" fill="#fff" opacity=".55"/>'
   +'</g></g>';
}

/* ---------- dialog markup ---------- */
var HTML=
'<div class="ld-top"><button class="ld-btn ld-x" id="ldX" type="button">✕ إغلاق</button><h2>لودو 🎲</h2></div>'
+'<div class="ld-body">'
 +'<div id="ldMenu">'
  +'<div class="ld-card"><div style="font-size:36px;line-height:1.3">🎲🐎</div>'
   +'<div class="ld-note">لودو حقيقي بأربع قطع — أول واحد يوصّل قطعه الأربعة للبيت يكسب. دوس لعبة جديدة والتاني بيوصله إشعار على طول، أو ادخل بالكود 💜</div></div>'
  +'<button class="ld-btn pri" id="ldCreate" type="button">✨ لعبة جديدة</button>'
  +'<button class="ld-btn" id="ldJoinBtn" type="button">🔑 عندي كود لعبة</button>'
  +'<button class="ld-btn" id="ldSoloM" type="button">🤖 العب لوحدك ضد الموبايل</button>'
  +'<div id="ldJoinBox" style="display:none;margin-top:10px">'
   +'<input id="ldCodeIn" type="text" inputmode="numeric" autocomplete="off" placeholder="اكتب الكود هنا" style="width:100%;text-align:center;font-size:24px;font-weight:800;letter-spacing:6px;padding:11px;border-radius:14px;border:1px solid rgba(255,111,165,.35);background:rgba(255,255,255,.06);color:#fff;font-family:inherit">'
   +'<button class="ld-btn pri" id="ldJoinGo" type="button">دخول اللعبة 💜</button>'
  +'</div>'
  +'<button class="ld-btn" id="ldResume" type="button" style="display:none"></button>'
  +'<div class="ld-msg" id="ldMsg"></div>'
 +'</div>'
 +'<div id="ldLvl" style="display:none">'
  +'<div class="ld-card"><div style="font-size:34px;line-height:1.3">🤖</div><div class="ld-note">العب لوحدك ضد الموبايل، اختار المستوى</div></div>'
  +'<button class="ld-btn pri" id="ldEasy" type="button">😊 سهل</button>'
  +'<button class="ld-btn pri" id="ldMid" type="button">😎 وسط</button>'
  +'<button class="ld-btn pri" id="ldHard" type="button">🔥 صعب</button>'
  +'<button class="ld-btn" id="ldLvlBack" type="button">⬅️ رجوع</button>'
 +'</div>'
 +'<div id="ldGame" style="display:none">'
  +'<div class="ld-card" id="ldCodeCard" style="padding:10px;margin-bottom:8px">'
   +'<div class="ld-note" style="margin:0">كود اللعبة</div>'
   +'<div style="display:flex;align-items:center;justify-content:center;gap:10px">'
    +'<div id="ldCodeShow" dir="ltr" style="font-size:28px;font-weight:800;letter-spacing:8px;color:#ff9ec3"></div>'
    +'<button class="ld-btn" id="ldCopy" type="button" style="width:auto;margin:0;padding:5px 12px;font-size:.78rem">📋 نسخ</button>'
   +'</div>'
   +'<div class="ld-note" id="ldPeer" style="margin:2px 0 0">🔴 لسه ما دخلش حد</div>'
  +'</div>'
  +'<div class="ld-hud" id="ldHud"></div>'
  +'<div class="ld-status" id="ldStatus" aria-live="polite"></div>'
  +'<div class="ld-wrap" id="ldWrap"><svg id="ldSvg" viewBox="-20 -20 680 680" role="img" aria-label="لوحة لودو"><g id="ldBoardG"></g><g id="ldPieces"></g><g id="ldFx"></g></svg></div>'
  +'<div class="ld-dock"><div class="ld-die" id="ldDie" role="button" aria-label="الزهر"></div><button class="ld-btn pri" id="ldRoll" type="button" style="flex:1;margin:0">🎲 ارمي الزهر</button></div>'
  +'<div class="ld-hint" id="ldHint"></div>'
  +'<div class="ld-row" style="margin-top:8px"><button class="ld-btn pri" id="ldAgain" type="button" style="margin:0">🔄 جولة جديدة</button><button class="ld-btn" id="ldLeave" type="button" style="margin:0">🚪 خروج</button></div>'
  +'<div class="ld-msg" id="ldMsg2"></div>'
 +'</div>'
+'</div>';

/* ---------- state ---------- */
var state=null, disp={R:[-1,-1,-1,-1],G:[-1,-1,-1,-1]}, busy=false, rolling=false;
var mode='menu', lvl='easy', myMark='X', myColor='R', round=1, animId=0;

function newGame(sc,r){
  return {v:1,n:1,turn:(r&&r%2===0)?'G':'R',die:0,phase:'roll',six:0,
    pc:{R:[-1,-1,-1,-1],G:[-1,-1,-1,-1]},win:null,sc:sc||{X:0,O:0},round:r||1};
}
function nmOf(c){return (mode==='solo'&&c==='G')?'الموبايل':NM[OWNER[c]]}

/* ---------- engine ---------- */
function absIdx(c,p){return (START[c]+p)%52}
function legal(s,c,d){
  var out=[],pc=s.pc[c];
  for(var i=0;i<4;i++){
    var p=pc[i];
    if(p===56)continue;
    if(p===-1){if(d===6)out.push({i:i,from:-1,to:0});continue}
    if(p+d<=56)out.push({i:i,from:p,to:p+d});
  }
  return out;
}
function applyMove(s,c,m){
  var pc=s.pc[c],cap=[];
  pc[m.i]=m.to;
  if(m.to<=50){
    var ai=absIdx(c,m.to);
    if(SAFE.indexOf(ai)<0){
      var oc=(c==='R')?'G':'R';
      for(var j=0;j<4;j++){
        var q=s.pc[oc][j];
        if(q>=0&&q<=50&&absIdx(oc,q)===ai){s.pc[oc][j]=-1;cap.push(j)}
      }
    }
  }
  return cap;
}
function homeCount(s,c){var n=0;for(var i=0;i<4;i++)if(s.pc[c][i]===56)n++;return n}
function nextTurn(s){
  s.turn=(s.turn==='R')?'G':'R';
  s.die=0;s.phase='roll';s.six=0;
}
function isMyTurn(){
  if(!state||state.win)return false;
  if(mode==='solo')return state.turn===myColor;
  return state.turn===myColor;
}

/* ---------- sound (tiny WebAudio, no files) ---------- */
var AC=null;
function ac(){
  try{
    if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}
    if(AC.state==='suspended')AC.resume();
    return AC;
  }catch(e){return null}
}
function beep(freq,dur,type,vol,slideTo){
  var a=ac();if(!a)return;
  try{
    var o=a.createOscillator(),g=a.createGain();
    o.type=type||'sine';o.frequency.value=freq;
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,a.currentTime+dur);
    g.gain.value=vol||0.05;
    g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+dur);
    o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur+0.02);
  }catch(e){}
}
function sfxDice(){for(var i=0;i<5;i++)setTimeout(function(){beep(170+Math.random()*300,0.05,'square',0.03)},i*72)}
function sfxStep(){beep(560,0.045,'triangle',0.045)}
function sfxCap(){beep(320,0.3,'sawtooth',0.06,90)}
function sfxHome(){beep(700,0.12,'sine',0.06);setTimeout(function(){beep(980,0.18,'sine',0.06)},110)}
function sfxWin(){[523,659,784,1046].forEach(function(f,i){setTimeout(function(){beep(f,0.26,'sine',0.07)},i*130)})}

/* ---------- rendering ---------- */
var PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function pieceEl(c,i){return document.querySelector('#ldPieces [data-c="'+c+'"][data-i="'+i+'"]')}
function layoutAll(){
  var groups={},k;
  PLAY.forEach(function(c){for(var i=0;i<4;i++){k=keyOf(c,i,disp[c][i]);(groups[k]=groups[k]||[]).push([c,i])}});
  PLAY.forEach(function(c){for(var i=0;i<4;i++){
    var p=disp[c][i],el=pieceEl(c,i);
    if(!el)return;
    var xy=centerOf(c,i,p),g=groups[keyOf(c,i,p)],n=g.length,idx=0,sc=1,dx=0;
    for(var j=0;j<n;j++)if(g[j][0]===c&&g[j][1]===i)idx=j;
    if(n>1){sc=.78;dx=(idx-(n-1)/2)*14}
    if(p===56)sc=.6;
    el.setAttribute('transform','translate('+(xy[0]+dx).toFixed(1)+','+xy[1].toFixed(1)+') scale('+sc+')');
  }});
}
function place(c,i,p){disp[c][i]=p;layoutAll()}
function renderDie(v){var el=$('ldDie');if(!el)return;var ch=el.children;for(var i=0;i<9;i++)ch[i].className='ld-pip'+(PIPS[v].indexOf(i)>=0?' on':'');if(el.classList)el.classList[v?'remove':'add']('q')}
function flash(t,to){var el=$(to||'ldHint');if(el)el.textContent=t||''}
function msg(t){var a=$('ldMsg'),b=$('ldMsg2');if(a)a.textContent=t||'';if(b)b.textContent=t||''}

function statusHtml(){
  if(!state)return '';
  if(state.win){
    var me=state.win===myMark;
    if(mode==='solo')return me?'مبروووك كسبت 🎉♥️<br>الموبايل خسر 😂':'الموبايل كسب الجولة دي 😅<br>جرب تاني 💜';
    return me?('مبروووك يا '+NM[state.win]+' كسبت 🎉♥️<br>'+(state.win==='O'?'أشطر شطورة يا روحي 😍':'كوكو لعيب مفيش مستوى 🥱😂'))
             :(NM[state.win]+' كسب الجولة دي 😅<br>'+(state.win==='O'?'شد حيلك أو هرد لك 😂':'شد حيلك يا روحي، كوكو لعيب مفيش مستوى 😂❤️'));
  }
  var c=state.turn,me=(c===myColor);
  if(state.phase==='move')return me?'دورك! اختار قطعة تحركها 🐎':'دور '+nmOf(c)+'… بيحرك قطعة 🐎';
  return me?'دورك، ارمي الزهر 🎲':'دور '+nmOf(c)+' 🎲';
}
function render(){
  if(!state)return;
  var h='';
  PLAY.forEach(function(c){
    var hc=homeCount(state,c),on=(state.turn===c&&!state.win);
    h+='<div class="ld-pl'+(on?' on':'')+'">'
      +'<div class="ld-av" style="background:linear-gradient(135deg,'+CLR[c].main+','+CLR[c].dark+')">♟</div>'
      +'<div class="ld-pn"><b>'+nmOf(c)+((OWNER[c]===myMark)?' (انت)':'')+'</b><span>'+(on?'دورو دلوقتي':'مستني')+'</span></div>'
      +'<div class="ld-home">🏠 '+ar(hc)+'/٤</div></div>';
  });
  $('ldHud').innerHTML=h;
  var st=$('ldStatus');
  st.className='ld-status'+(state.win?' win':((isMyTurn()&&!busy)?' my':''));
  st.innerHTML=statusHtml();
  var rollBtn=$('ldRoll'),die=$('ldDie');
  var canRoll=!busy&&!rolling&&isMyTurn()&&state.phase==='roll';
  if(rollBtn){
    var lbl='🎲 ارمي الزهر';
    if(state.win)lbl='خلصت الجولة 🎉';
    else if(!isMyTurn())lbl='⏳ استنى دورك';
    else if(state.phase==='move')lbl='👆 اختار قطعة';
    rollBtn.textContent=lbl;rollBtn.disabled=!canRoll;
  }
  if(!rolling)renderDie(state.die||0);
  // movable pieces
  var can=null;
  if(!busy&&isMyTurn()&&state.phase==='move'&&!state.win)can=legal(state,state.turn,state.die);
  PLAY.forEach(function(c){for(var i=0;i<4;i++){
    var el=pieceEl(c,i);if(!el)return;
    var ok=false;
    if(can&&c===state.turn)for(var j=0;j<can.length;j++)if(can[j].i===i)ok=true;
    el.classList.toggle('can',ok);
  }});
  if(state.phase==='move'&&isMyTurn()&&!state.win)flash('دوس على القطعة اللي عايز تحركها (فيها نور)');
  else if(!state.win&&!isMyTurn())flash(mode==='solo'?'الموبايل بيلعب…':'مستنيين دور '+nmOf(state.turn));
  else if(!state.win)flash('ارمي الزهر عشان تعرف تتحرك كام');
}

/* ---------- animation ---------- */
function animatePiece(c,i,fromP,toP,cb){
  var seq=[],k=0;
  if(fromP===-1)seq=[0];
  else for(var p=fromP+1;p<=toP;p++)seq.push(p);
  if(!seq.length){cb&&cb();return}
  busy=true;render();
  (function step(){
    if(k>=seq.length){busy=false;render();cb&&cb();return}
    place(c,i,seq[k]);k++;if(k%2===0)sfxStep();
    setTimeout(step,seq.length>1?108:120);
  })();
}
function syncState(s,snap){
  var prevDie=state?state.die:0,prevTurn=state?state.turn:null;
  state=s;
  var mover=null,backs=[];
  PLAY.forEach(function(c){for(var i=0;i<4;i++){
    var a=disp[c][i],b=s.pc[c][i];
    if(a===b)return;
    if(b<a){backs.push([c,i])}
    else{mover=[c,i,a,b]}
  }});
  if(snap||busy||!mover){
    PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=s.pc[c][i]});
    layoutAll();
    if(s.die!==prevDie&&s.die)renderDie(s.die);
    render();return;
  }
  backs.forEach(function(b){disp[b[0]][b[1]]=s.pc[b[0]][b[1]];var el=pieceEl(b[0],b[1]);if(el){el.classList.add('back');setTimeout(function(){el.classList.remove('back')},450)}});
  disp[mover[0]][mover[1]]=mover[2];
  layoutAll();
  animatePiece(mover[0],mover[1],mover[2],mover[3],function(){render()});
  if(s.die&&s.die!==prevDie)renderDie(s.die);
  render();
}

/* ---------- actions ---------- */
function doRoll(){
  if(!state||state.win||busy||rolling||state.phase!=='roll')return;
  if(mode==='solo'&&state.turn!==myColor)return;
  if(mode!=='solo'&&state.turn!==myColor)return;
  var c=state.turn,d=1+Math.floor(Math.random()*6);
  state.die=d;
  if(d===6)state.six=(state.six||0)+1;else state.six=0;
  var forfeit=(d===6&&state.six>=3);
  var mv=forfeit?[]:legal(state,c,d);
  state.phase=mv.length?'move':'roll';
  rolling=true;sfxDice();
  var el=$('ldDie');if(el)el.classList.add('rolling');
  var n=0,iv=setInterval(function(){
    n++;renderDie(1+Math.floor(Math.random()*6));
    if(n>=8){
      clearInterval(iv);rolling=false;
      if(el)el.classList.remove('rolling');
      renderDie(d);render();publish();
      if(forfeit){flash('تلات ستات ورا بعض! الدور عدّى 🎲');setTimeout(pass,1200);return}
      if(!mv.length){flash('مفيش حركة ممكنة، الدور عدّى 😅');setTimeout(pass,1200);return}
      if(mv.length===1&&!(mode==='solo'&&c!==myColor)){setTimeout(function(){doMove(mv[0].i)},420)}
    }
  },68);
  render();
}
function pass(){
  if(!state||state.win)return;
  nextTurn(state);state.n++;
  publish();render();
  if(mode==='solo'&&state.turn==='G')setTimeout(aiTurn,700);
}
function doMove(i){
  if(!state||state.win||busy)return;
  var c=state.turn;
  if(mode==='solo'&&c!==myColor)return;
  if(mode!=='solo'&&c!==myColor)return;
  var mv=null,list=legal(state,c,state.die);
  for(var k=0;k<list.length;k++)if(list[k].i===i)mv=list[k];
  if(!mv)return;
  var cap=applyMove(state,c,mv);
  var toHome=(mv.to===56),finished=(homeCount(state,c)===4);
  cap.forEach(function(j){var el=pieceEl((c==='R'?'G':'R'),j);if(el){el.classList.add('back');setTimeout(function(){el.classList.remove('back')},450)}});
  animatePiece(c,i,mv.from,mv.to,function(){
    if(finished){
      state.win=OWNER[c];state.phase='done';state.die=0;
      state.sc=state.sc||{X:0,O:0};state.sc[state.win]=(state.sc[state.win]||0)+1;
      state.n++;publish();render();celebrate();sfxWin();return;
    }
    var extra=(state.die===6)||cap.length>0||toHome;
    if(extra){
      state.die=0;state.phase='roll';state.n++;publish();render();
      if(mode==='solo'&&state.turn==='G')setTimeout(aiTurn,650);
      return;
    }
    nextTurn(state);state.n++;publish();render();
    if(mode==='solo'&&state.turn==='G')setTimeout(aiTurn,700);
  });
  if(cap.length){flash('أكلت قطعة! 💥');sfxCap()}
  else if(toHome){flash('وصلت البيت 🏠');sfxHome()}
}

/* ---------- solo AI ---------- */
function aiTurn(){
  if(mode!=='solo'||!state||state.win)return;
  if(state.turn!=='G')return;
  setTimeout(function(){
    if(!state||state.win||state.turn!=='G')return;
    var d=1+Math.floor(Math.random()*6);
    state.die=d;
    if(d===6)state.six=(state.six||0)+1;else state.six=0;
    var forfeit=(d===6&&state.six>=3);
    var mv=forfeit?[]:legal(state,'G',d);
    state.phase=mv.length?'move':'roll';
    rolling=true;
    var el=$('ldDie');if(el)el.classList.add('rolling');
    var n=0,iv=setInterval(function(){
      n++;renderDie(1+Math.floor(Math.random()*6));
      if(n>=6){
        clearInterval(iv);rolling=false;if(el)el.classList.remove('rolling');
        renderDie(d);render();publish();
        if(forfeit){flash('الموبايل رمى تلات ستات، الدور عدّى');setTimeout(pass,900);return}
        if(!mv.length){flash('الموبايل مفيش عنده حركة');setTimeout(pass,900);return}
        setTimeout(function(){aiMove(mv)},420);
      }
    },66);
    render();
  },520);
}
function aiMove(mv){
  if(!state||state.win)return;
  var best=mv[0];
  if(lvl!=='easy'){
    var score=function(m){
      var v=0,c='G';
      if(m.to===56)v+=90;
      else if(m.to>=51)v+=45;
      if(m.from===-1)v+=35;
      var ai=absIdx(c,m.to);
      if(m.to<=50&&SAFE.indexOf(ai)<0){
        var oc='R';
        for(var j=0;j<4;j++){var q=state.pc[oc][j];
          if(q>=0&&q<=50&&absIdx(oc,q)===ai)v+=100}
        for(var j2=0;j2<4;j2++){var q2=state.pc[oc][j2];
          if(q2>=0&&q2<=50){var dd=absIdx(oc,q2)-ai;if(dd>0&&dd<=6)v-=12}}
      } else if(m.to<=50)v+=18;
      if(lvl==='hard')v+=m.to*0.35;
      return v;
    };
    var bs=-1e9;
    for(var i=0;i<mv.length;i++){var s=score(mv[i]);if(s>bs){bs=s;best=mv[i]}}
  } else best=mv[Math.floor(Math.random()*mv.length)];
  doMove(best.i);
}

/* ---------- celebration ---------- */
function celebrate(){
  var w=$('ldWrap');if(!w)return;
  var cols=['#ffd86f','#ff6fa5','#9a5bff','#22d3ee','#7CFFB2'];
  for(var i=0;i<26;i++){
    var s=document.createElement('span');
    s.className='ld-conf';
    s.style.left=(Math.random()*100)+'%';
    s.style.background=cols[i%cols.length];
    s.style.animationDuration=(1.6+Math.random()*1.4)+'s';
    s.style.animationDelay=(Math.random()*.6)+'s';
    w.appendChild(s);
    setTimeout(function(el){return function(){if(el.parentNode)el.parentNode.removeChild(el)}}(s),3600);
  }
}

/* ---------- online (MQTT) ---------- */
var BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
var CID='ld'+Math.random().toString(36).slice(2,10);
var LOBBY='nor3in-loma-ludo/v1/lobby';
var client=null,clientOk=false,brokerTry=0,connTimer=null;
var code=null,host=false,subbed=false,pingT=null,lastPeer=0,presT=null,presHide=null,lastReply=0,dismissed={};
var who='X';

function topic(s){return 'nor3in-loma-ludo/v1/'+code+'/'+s}
function topHost(){var d=document.querySelectorAll('dialog[open]');return d.length?d[d.length-1]:document.body}
function toEn(v){return String(v).replace(/[٠-٩]/g,function(d){return String(ARD.indexOf(d))}).replace(/[^\d]/g,'')}
function store(){try{localStorage.setItem('ldLast',JSON.stringify({code:code,mark:myMark}))}catch(e){}}
function recall(){try{var v=JSON.parse(localStorage.getItem('ldLast')||'null');return v&&v.code?v:null}catch(e){return null}}
function forget(){try{localStorage.removeItem('ldLast')}catch(e){}}

function loadMqtt(cb){
  if(window.mqtt){cb();return}
  var s=document.createElement('script');
  s.src='mqtt.min.js';
  s.onload=function(){cb()};
  s.onerror=function(){msg('مش قادر أوصل لسيرفر اللعبة، اتأكد من النت وجرب تاني')};
  document.head.appendChild(s);
}
function ensureClient(onReady){
  if(!window.mqtt){loadMqtt(function(){ensureClient(onReady)});return}
  if(client&&clientOk){onReady();return}
  if(client){try{client.end(true)}catch(e){}client=null;clientOk=false}
  msg('بيوصل...');
  var url=BROKERS[brokerTry%BROKERS.length];brokerTry++;
  var c=mqtt.connect(url,{clientId:'nor3in-'+CID,reconnectPeriod:2500,connectTimeout:7000,clean:true});
  client=c;
  var fired=false;
  connTimer=setTimeout(function(){
    if(fired)return;fired=true;
    if(brokerTry<BROKERS.length*2)ensureClient(onReady);
    else msg('النت مش متظبط مع سيرفر اللعبة، جرب تاني بعد شوية');
  },9000);
  c.on('connect',function(){
    if(fired)return;fired=true;clearTimeout(connTimer);
    clientOk=true;msg('');onReady();
    try{c.subscribe(LOBBY,{qos:0});c.subscribe(LOBBY+'/last/'+(who==='X'?'O':'X'),{qos:0})}catch(e){}
    if(code&&subbed)subscribeRoom();
  });
  c.on('message',onMessage);
  c.on('error',function(){});
  c.on('close',function(){clientOk=false});
}
function subscribeRoom(){
  if(!client||!clientOk)return;
  subbed=false;
  client.subscribe([topic('state'),topic('ping')],{qos:0},function(err){
    if(!err){subbed=true;if(pingT)clearInterval(pingT);pingT=setInterval(sendPing,2500);sendPing()}
  });
}
function sendPing(){
  if(host&&Date.now()-lastPeer>12000)notifyPeer();
  if(client&&clientOk&&code){try{client.publish(topic('ping'),JSON.stringify({id:CID,st:state}),{qos:0})}catch(e){}}
}
function publish(){
  if(mode==='solo')return;
  if(client&&clientOk&&state&&code){
    try{
      var out=JSON.parse(JSON.stringify(state));out.cid=CID;
      client.publish(topic('state'),JSON.stringify(out),{qos:0,retain:true});
    }catch(e){}
  }
}
function notifyPeer(){
  if(!who||!code||!client||!clientOk)return;
  try{client.publish(LOBBY,JSON.stringify({from:who,code:code,id:CID,t:Date.now()}),{qos:0})}catch(e){}
}
function announce(){
  if(!who)return;
  ensureClient(function(){
    try{var hp=JSON.stringify({type:'here',from:who,id:CID,t:Date.now()});client.publish(LOBBY,hp,{qos:0});client.publish(LOBBY+'/last/'+who,hp,{qos:0,retain:true})}catch(e){}
  });
}
function hideInvite(){var b=$('ldInvite');if(b&&b.parentNode)b.parentNode.removeChild(b)}
function hidePres(){var b=$('ldPres');if(b&&b.parentNode)b.parentNode.removeChild(b);if(presHide){clearTimeout(presHide);presHide=null}}
function card(id,bg,text,btn1,btn2){
  hideInvite();
  var b=document.createElement('div');b.id=id;
  b.setAttribute('style','position:fixed;top:12px;left:12px;right:12px;z-index:2147483647;padding:14px;border-radius:18px;background:'+bg+';color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);font-weight:800;font-size:16px;font-family:Cairo,system-ui,sans-serif;direction:rtl');
  var tx=document.createElement('div');tx.textContent=text;
  var r=document.createElement('div');r.setAttribute('style','display:flex;gap:10px;margin-top:10px');
  var st='flex:1;padding:10px;border:0;border-radius:12px;font-weight:800;font-family:inherit;font-size:15px;';
  var j=document.createElement('button');j.type='button';j.textContent=btn1[0];j.setAttribute('style',st+'background:#fff;color:#6a2cc9');
  var x=document.createElement('button');x.type='button';x.textContent=btn2[0];x.setAttribute('style',st+'background:rgba(255,255,255,.25);color:#fff');
  r.appendChild(j);r.appendChild(x);b.appendChild(tx);b.appendChild(r);
  topHost().appendChild(b);
  return {box:b,go:j,no:x};
}
function showInvite(from,c){
  var o=card('ldInvite','linear-gradient(135deg,#ff6fa5,#9a5bff)','🎲 '+NM[from]+(from==='O'?' بتستناك':' بيستناك')+' في لعبة لودو!',['ادخل دلوقتي 💜'],['لاحقا']);
  o.go.onclick=function(){hideInvite();openOv();startJoin(c)};
  o.no.onclick=function(){dismissed[c]=1;hideInvite()};
}
function showPres(from){
  var o=card('ldPres','linear-gradient(135deg,#34c38f,#2a8cff)','🎲 '+NM[from]+' في لعبة لودو دلوقتي!',['ادخل اللعبة 💜'],['تمام']);
  o.go.onclick=function(){hidePres();openOv()};
  o.no.onclick=hidePres;
  presHide=setTimeout(hidePres,16000);
}
function onLobby(str){
  var d;try{d=JSON.parse(str)}catch(e){return}
  if(d&&d.type==='here'){
    if(d.id===CID||d.from===who)return;
    if(Date.now()-(d.t||0)>60000)return;
    if(code)return;
    showPres(d.from);
    if(!ovOpen()&&Date.now()-lastReply>5000){lastReply=Date.now();announce()}
    return;
  }
  if(!d||!d.code||d.from===who||d.id===CID)return;
  if(Date.now()-(d.t||0)>60000)return;
  if(code===d.code||dismissed[d.code])return;
  showInvite(d.from,String(d.code));
}
function onSticky(str){
  var d;try{d=JSON.parse(str)}catch(e){return}
  if(!d||d.type!=='here'||d.from===who||!d.t)return;
  var age=Date.now()-d.t;if(age<0)age=0;if(age>600000)return;
  var k='ldSeen';try{if(+localStorage.getItem(k)>=d.t)return;localStorage.setItem(k,String(d.t))}catch(e){}
  if(!code&&!ovOpen())showPres(d.from);
}
function onMessage(t,payload){
  var str=payload.toString();
  if(t.indexOf(LOBBY+'/last/')===0){onSticky(str);return}
  if(t===LOBBY){onLobby(str);return}
  if(!code)return;
  if(t.indexOf('nor3in-loma-ludo/v1/'+code+'/')!==0)return;
  var d;try{d=JSON.parse(str)}catch(e){return}
  if(t===topic('ping')){
    if(d.id&&d.id!==CID){lastPeer=Date.now();if(!state&&d.st&&d.st.pc)syncState(d.st,true);renderPeer()}
    return;
  }
  if(t===topic('state')){
    if(!d||!d.pc)return;
    if(d.cid&&d.cid===CID)return;
    var first=!state;
    syncState(d,first);
    lastPeer=Date.now();renderPeer();
  }
}
function renderPeer(){
  var e=$('ldPeer');if(!e)return;
  var on=Date.now()-lastPeer<12000;
  var nm=NM[who==='X'?'O':'X'];
  e.textContent=on?('🟢 '+nm+(nm==='كتكوتي'?' متصلة':' متصل')+' دلوقتي'):('🔴 '+nm+' مش '+(nm==='كتكوتي'?'متصلة':'متصل'));
}

/* ---------- flow ---------- */
function ovOpen(){var o=$('ldOv');return !!(o&&o.open)}
function showOnly(id){
  ['ldMenu','ldLvl','ldGame'].forEach(function(s){var e=$(s);if(e)e.style.display=(s===id)?'':'none'});
}
function resetDisp(){disp={R:[-1,-1,-1,-1],G:[-1,-1,-1,-1]}}
function enterGame(){
  showOnly('ldGame');
  var cc=$('ldCodeCard');if(cc)cc.style.display=(mode==='solo')?'none':'';
  if($('ldCodeShow'))$('ldCodeShow').textContent=code?ar(code):'';
  PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=state?state.pc[c][i]:-1});
  layoutAll();render();renderPeer();
}
function startCreate(){
  mode='online';host=true;
  myMark=who;myColor=(who==='X')?'R':'G';
  code=String(Math.floor(1000+Math.random()*9000));
  state=null;resetDisp();lastPeer=0;
  msg('بنعمل اللعبة...');
  ensureClient(function(){
    subscribeRoom();
    state=newGame(null,1);
    round=1;
    publish();store();enterGame();notifyPeer();msg('');
  });
}
function startJoin(c){
  mode='online';host=false;
  myMark=who;myColor=(who==='X')?'R':'G';
  code=String(c);state=null;resetDisp();lastPeer=0;
  msg('بندخل اللعبة...');
  ensureClient(function(){
    subscribeRoom();
    var waited=0;
    var iv=setInterval(function(){
      waited+=500;
      if(state){clearInterval(iv);enterGame();msg('')}
      else if(waited>=10000){clearInterval(iv);msg('ملقيناش لعبة بالكود ده، اتأكد من الكود وجرب تاني')}
    },500);
  });
}
function startSolo(l){
  mode='solo';lvl=l||'easy';
  myMark=who;myColor='R';
  code=null;round=1;state=newGame(null,1);resetDisp();
  enterGame();
  if(state.turn!=='R')setTimeout(aiTurn,700);
}
function leaveRoom(){
  if(pingT){clearInterval(pingT);pingT=null}
  code=null;state=null;host=false;lastPeer=0;
  resetDisp();layoutAll();
  showOnly('ldMenu');refreshResume();msg('');
}
function refreshResume(){
  var v=recall(),b=$('ldResume');
  if(!b)return;
  if(v){b.style.display='';b.textContent='🔁 ارجع لآخر لعبة (كود '+ar(v.code)+')'}
  else b.style.display='none';
}
function openOv(){
  var ov=$('ldOv');if(!ov)return;
  hidePres();announce();
  if(presT)clearInterval(presT);
  presT=setInterval(function(){if(ovOpen())announce();else{clearInterval(presT);presT=null}},22000);
  refreshResume();msg('');
  if(!state)showOnly('ldMenu');
  if(!ov.open){try{ov.showModal()}catch(e){ov.setAttribute('open','')}}
}
function closeOv(){
  var ov=$('ldOv');if(!ov)return;
  try{ov.close()}catch(e){ov.removeAttribute('open')}
  if(mode!=='solo')leaveRoom();
}
function ldAgain(){
  if(!state)return;
  round=(state.round||1)+1;
  var sc=state.sc||{X:0,O:0};
  state=newGame(sc,round);resetDisp();
  PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=-1});
  layoutAll();publish();render();
  if(mode==='solo'&&state.turn==='G')setTimeout(aiTurn,700);
}

/* ---------- wiring ---------- */
function readWho(){
  try{var s=JSON.parse(localStorage.getItem('nlSess')||'null');if(s&&(s.who==='X'||s.who==='O'))return s.who}catch(e){}
  try{var w=localStorage.getItem('xoWho');if(w==='X'||w==='O')return w}catch(e){}
  return 'X';
}
function bind(){
  document.addEventListener('click',function(e){
    var pg=e.target&&e.target.closest?e.target.closest('.ld-pc'):null;
    if(pg&&pg.classList&&pg.classList.contains('can')){doMove(+pg.getAttribute('data-i'));return}
    var t=e.target&&e.target.closest?e.target.closest('[id]'):null;
    if(!t)return;
    switch(t.id){
      case 'ldBtn':openOv();break;
      case 'ldX':closeOv();break;
      case 'ldCreate':startCreate();break;
      case 'ldJoinBtn':var b=$('ldJoinBox');if(b)b.style.display=(b.style.display==='none')?'':'none';break;
      case 'ldJoinGo':var c=toEn($('ldCodeIn').value).slice(0,4);if(c.length<3){msg('اكتب الكود الأول');break}startJoin(c);break;
      case 'ldResume':var v=recall();if(v)startJoin(v.code);break;
      case 'ldSoloM':showOnly('ldLvl');break;
      case 'ldLvlBack':showOnly('ldMenu');break;
      case 'ldEasy':startSolo('easy');break;
      case 'ldMid':startSolo('mid');break;
      case 'ldHard':startSolo('hard');break;
      case 'ldRoll':doRoll();break;
      case 'ldDie':doRoll();break;
      case 'ldAgain':ldAgain();break;
      case 'ldLeave':if(mode==='solo'){leaveRoom()}else{leaveRoom();forget()}break;
      case 'ldCopy':var txt=code||'';var ok=function(){msg('اتنسخ ✅')};var no=function(){msg('انسخه بإيدك: '+ar(txt))};
        try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,no);else no()}catch(err){no()}break;
    }
  });
  var ov=$('ldOv');
  if(ov)ov.addEventListener('close',function(){if(mode==='solo'){mode='menu';state=null;showOnly('ldMenu')}});
  setInterval(function(){if(code)renderPeer()},5000);
}
function boot(){
  var d=document.createElement('dialog');
  d.className='dn-ov';d.id='ldOv';d.setAttribute('aria-label','لعبة لودو');
  d.innerHTML=HTML;
  document.body.appendChild(d);
  $('ldBoardG').innerHTML=boardSvg();
  var pcs='';
  PLAY.forEach(function(c){for(var i=0;i<4;i++)pcs+=pieceSvg(c,i)});
  $('ldPieces').innerHTML=pcs;
  var die=$('ldDie');
  for(var k=0;k<9;k++){var p=document.createElement('div');p.className='ld-pip';die.appendChild(p)}
  who=readWho();
  myMark=who;myColor=(who==='X')?'R':'G';
  renderDie(0);layoutAll();
  bind();
  window.__ludoOpen=openOv;
  if(who)setTimeout(function(){try{announce()}catch(e){}},1800);
}

if(document.body)boot();
else document.addEventListener('DOMContentLoaded',boot);
})();
