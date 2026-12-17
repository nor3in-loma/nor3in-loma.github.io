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
var LET={R:'R',G:'G',B:'B',Y:'Y'};
var OWNER={R:'X',G:'O'};
var COLS=['R','G','Y','B'], cols={X:'R',O:'G'}, aiColor='G', pickColor='R', joinHostCol=null;
function otherOf(c){return (c===PLAY[0])?PLAY[1]:PLAY[0]}
function hideInactive(){COLS.forEach(function(c){var on=PLAY.indexOf(c)>=0;for(var i=0;i<4;i++){var el=pieceEl(c,i);if(el)el.style.display=on?'':'none'}})}
function setCols(a,b){
  if(!a||!b||a===b)return;
  cols={X:a,O:b};PLAY=[a,b];
  OWNER={};OWNER[a]='X';OWNER[b]='O';
  myColor=cols[myMark]||a;
  aiColor=cols[myMark==='X'?'O':'X'];
  hideInactive();
}
var CLR={
 R:{main:'#dd4060',dark:'#86182e',deep:'#bf2241',light:'#f7cfd7'},
 G:{main:'#4ed08a',dark:'#217d4c',deep:'#2fb16c',light:'#d3f3e2'},
 B:{main:'#3d72c9',dark:'#173d75',deep:'#2358ab',light:'#cddcf2'},
 Y:{main:'#d9a238',dark:'#82600f',deep:'#b8861a',light:'#f6e8cb'}
};
var YARD={R:[0,0],G:[9,0],Y:[9,9],B:[0,9]};
var FIN={R:[280,320],G:[320,280],Y:[360,320],B:[320,360]};
var NM={X:'كوكو',O:'كتكوتي'};
var ARD='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d]})}
function $(i){return document.getElementById(i)}

/* ---------- geometry ---------- */
function cellC(cx,cy){return [40+cx*40,40+cy*40]}
function yardC(c,i){var g=YARD[c];return [20+(g[0]+1.5+(i%2)*3)*40,20+(g[1]+1.5+((i/2)|0)*3)*40]}
function finC(c,i){var f=FIN[c];return [f[0]+[-9,9,-9,9][i],f[1]+[-8,-8,8,8][i]]}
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
function boardDefs(){
  var s='<defs>';
  s+='<linearGradient id="ldWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5344"/><stop offset=".3" stop-color="#7c6453"/><stop offset=".58" stop-color="#5f4a3d"/><stop offset="1" stop-color="#3b2d25"/></linearGradient>';
  s+='<pattern id="ldGrain" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(9)"><path d="M0 8 Q17 4 34 9" stroke="rgba(0,0,0,.16)" stroke-width="1.3" fill="none"/><path d="M0 19 Q17 15 34 20" stroke="rgba(255,240,210,.07)" stroke-width="1.1" fill="none"/><path d="M0 28 Q17 24 34 29" stroke="rgba(0,0,0,.11)" stroke-width="1" fill="none"/></pattern>';
  s+='<radialGradient id="ldFelt" cx="50%" cy="40%" r="74%"><stop offset="0" stop-color="#fdfbf7"/><stop offset=".55" stop-color="#f4efe6"/><stop offset="1" stop-color="#e2dbcf"/></radialGradient>';
  s+='<linearGradient id="ldTile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fbf8f2"/><stop offset="1" stop-color="#ece6da"/></linearGradient>';
  s+='<linearGradient id="ldGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".65"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>';
  s+='<radialGradient id="ldHalo"><stop offset="0" stop-color="#fffdf0" stop-opacity="1"/><stop offset=".3" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".55" stop-color="#ffc93c" stop-opacity=".55"/><stop offset="1" stop-color="#ffc93c" stop-opacity="0"/></radialGradient>';
  s+='<radialGradient id="ldVig" cx="50%" cy="50%" r="72%"><stop offset=".62" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".18"/></radialGradient>';
  ['R','G','Y','B'].forEach(function(c){
    var k=CLR[c];
    s+='<linearGradient id="ldYd'+c+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+k.main+'"/><stop offset="1" stop-color="'+k.deep+'"/></linearGradient>'
     +'<radialGradient id="ldPc'+c+'" cx="34%" cy="20%" r="86%"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".3" stop-color="'+k.light+'"/><stop offset=".64" stop-color="'+k.main+'"/><stop offset="1" stop-color="'+k.dark+'"/></radialGradient>'
     +'<radialGradient id="ldBase'+c+'" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="'+k.main+'"/><stop offset="1" stop-color="'+k.dark+'"/></radialGradient>';
  });
  s+='</defs>';
  return s;
}
function boardSvg(){
  var s=boardDefs();
  s+=rect(-20,-20,680,680,30,'url(#ldWood)');
  s+=rect(-20,-20,680,680,30,'url(#ldGrain)');
  s+=rect(-20,-20,680,680,30,'none','stroke="rgba(255,235,200,.22)" stroke-width="2"');
  s+=rect(-13,-13,666,666,25,'none','stroke="rgba(0,0,0,.35)" stroke-width="2"');
  s+=rect(-4,-4,648,648,18,'url(#ldFelt)','stroke="rgba(120,90,40,.35)" stroke-width="1.5"');
  s+=rect(2,2,636,636,15,'none','stroke="rgba(255,255,255,.7)" stroke-width="1"');
  ['R','G','Y','B'].forEach(function(c){
    var g=YARD[c],x=20+g[0]*40,y=20+g[1]*40,dim=(PLAY.indexOf(c)<0)?' opacity=".5"':'';
    s+='<g'+dim+'>';
    s+=rect(x+7,y+9,224,224,22,'rgba(70,40,10,.28)');
    s+=rect(x+4,y+4,232,232,22,'url(#ldYd'+c+')');
    s+=rect(x+4,y+4,232,232,22,'none','stroke="'+CLR[c].dark+'" stroke-width="2"');
    s+=rect(x+10,y+10,220,88,18,'url(#ldGloss)','opacity=".45"');
    s+=rect(x+34,y+34,172,172,16,'#fffdf6','opacity=".96"');
    s+=rect(x+34,y+34,172,172,16,'none','stroke="rgba(0,0,0,.12)" stroke-width="2"');
    for(var i=0;i<4;i++){var yc=yardC(c,i);
      s+='<circle cx="'+yc[0]+'" cy="'+(yc[1]+1.5)+'" r="19" fill="rgba(0,0,0,.13)"/>';
      s+='<circle cx="'+yc[0]+'" cy="'+yc[1]+'" r="19" fill="'+CLR[c].light+'" opacity=".5"/>';
      s+='<circle cx="'+yc[0]+'" cy="'+yc[1]+'" r="19" fill="none" stroke="'+CLR[c].main+'" stroke-opacity=".6" stroke-width="2.5"/>';
    }
    s+='</g>';
  });
  var tile=function(x,y,fill,extra){
    var o=rect(x+1,y+3,38,38,8,'rgba(60,35,5,.22)');
    o+=rect(x+1,y+1,38,38,8,fill,extra||'');
    o+=rect(x+3,y+2.5,34,15,6,'url(#ldGloss)','opacity=".7"');
    o+=rect(x+1,y+1,38,38,8,'none','stroke="rgba(120,90,40,.3)" stroke-width="1"');
    return o;
  };
  RING.forEach(function(q){s+=tile(20+q[0]*40,20+q[1]*40,'url(#ldTile)')});
  ['R','G','Y','B'].forEach(function(c){
    var k=CLR[c],st=RING[START[c]];
    s+=tile(20+st[0]*40,20+st[1]*40,'url(#ldYd'+c+')','stroke="'+k.dark+'" stroke-width="2"');
    HOMEC[c].forEach(function(q){s+=tile(20+q[0]*40,20+q[1]*40,k.light,'stroke="'+k.main+'" stroke-width="1.6"')});
  });
  SAFE.forEach(function(idx){
    var q=RING[idx],cx=40+q[0]*40,cy=40+q[1]*40;
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="#fff8e2" opacity=".85"/>';
    s+=star(cx,cy,12.5,'#d9a521');
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="none" stroke="#e8b53c" stroke-width="1.4" opacity=".8"/>';
  });
  s+='<polygon points="258,258 258,382 320,320" fill="'+CLR.R.main+'"/>'
   +'<polygon points="258,258 382,258 320,320" fill="'+CLR.G.main+'"/>'
   +'<polygon points="382,258 382,382 320,320" fill="'+CLR.Y.main+'"/>'
   +'<polygon points="258,382 382,382 320,320" fill="'+CLR.B.main+'"/>'
   +'<polygon points="258,258 320,320 258,382" fill="#000000" opacity=".08"/>'
   +'<polygon points="382,258 320,320 382,382" fill="#000000" opacity=".08"/>'
   +'<polygon points="258,258 382,258 320,320" fill="#ffffff" opacity=".07"/>'
   +'<circle cx="320" cy="320" r="27" fill="#fffdf7"/>'
   +'<circle cx="320" cy="320" r="27" fill="none" stroke="rgba(120,90,40,.35)" stroke-width="1.6"/>'
   +'<path d="M320,334 C304,322 299,313 304.5,306 C309,300.5 317.5,302.5 320,310 C322.5,302.5 331,300.5 335.5,306 C341,313 336,322 320,334 Z" fill="#ff6fa5"/>'
   +'<path d="M320,334 C304,322 299,313 304.5,306" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.6"/>';
  s+=rect(-4,-4,648,648,18,'url(#ldVig)');
  return s;
}
function pieceHtml(c,i){
  var k=CLR[c];
  return '<div class="ld-pc" data-c="'+c+'" data-i="'+i+'">'
   +'<i class="ld-glow"></i>'
   +'<svg class="ld-pcs" viewBox="-30 -46 60 66" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'
   +'<path class="ld-upb" d="M0,-42 L14,-27 M0,-42 L-14,-27" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'
   +'<path class="ld-up" d="M0,-42 L14,-27 M0,-42 L-14,-27" fill="none" stroke="#c0102e" stroke-width="5.5" stroke-linecap="round"/>'
   +'<g transform="translate(0,-1.5) scale(1.2)">'
   +'<ellipse cx="0" cy="13.2" rx="12.6" ry="3.6" fill="rgba(25,10,0,.30)"/>'
   +'<ellipse cx="0" cy="10.6" rx="11.6" ry="4.1" fill="url(#ldBase'+c+')" stroke="'+k.dark+'" stroke-width=".9"/>'
   +'<path d="M-11,10.4 C-11,2.6 -4.6,1 -3.9,-10.2 L3.9,-10.2 C4.6,1 11,2.6 11,10.4 Z" fill="url(#ldPc'+c+')" stroke="'+k.dark+'" stroke-width="1" stroke-linejoin="round"/>'
   +'<path d="M-7,8.6 C-7,2.6 -3.6,1 -2.9,-8.2" fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="2.6" stroke-linecap="round"/>'
   +'<circle cx="0" cy="-15.4" r="8.4" fill="url(#ldPc'+c+')" stroke="'+k.dark+'" stroke-width="1"/>'
   +'<ellipse cx="-3" cy="-18.4" rx="3.4" ry="2.4" fill="#ffffff" opacity=".9"/>'
   +'<ellipse cx="-5.4" cy="-16" rx="1.4" ry="1.05" fill="#ffffff" opacity=".55"/>'
   +'</g></svg></div>';
}

/* ---------- dialog markup ---------- */
var HTML=
'<div class="ld-top"><button class="ld-btn ld-x" id="ldX" type="button">✕ خروج</button><h2>لودو 🎲</h2></div>'
+'<div class="ld-body">'
 +'<div id="ldMenu">'
  +'<div class="ld-card"><div style="font-size:36px;line-height:1.3">🎲🐎</div>'
   +'<div class="ld-note">لودو حقيقي بأربع قطع — أول واحد يوصّل قطعه الأربعة للبيت يكسب. دوس «لعبة جديدة» عشان تبعت دعوة للجولة. تقدر كمان تنسخ اللينك وتبعته 💜</div></div>'
  +'<div class="ld-pick" id="ldPick"><span class="ld-picklbl">لونك:</span><button type="button" class="ld-col" data-c="R" aria-label="أحمر"></button><button type="button" class="ld-col" data-c="G" aria-label="أخضر"></button><button type="button" class="ld-col" data-c="Y" aria-label="أصفر"></button><button type="button" class="ld-col" data-c="B" aria-label="أزرق"></button></div>'
  +'<button class="ld-btn pri" id="ldCreate" type="button">✨ لعبة جديدة</button>'
  +'<button class="ld-btn" id="ldJoinBtn" type="button">🔗 عندي لينك دعوة</button>'
  +'<button class="ld-btn" id="ldSoloM" type="button">🤖 العب لوحدك ضد الموبايل</button>'
  +'<div id="ldJoinBox" style="display:none;margin-top:10px">'
   +'<input id="ldCodeIn" type="text" inputmode="text" autocapitalize="characters" spellcheck="false" autocomplete="off" placeholder="الصق اللينك أو اكتب الكود" style="width:100%;text-align:center;font-size:24px;font-weight:800;letter-spacing:6px;padding:11px;border-radius:14px;border:1px solid rgba(255,111,165,.35);background:rgba(255,255,255,.06);color:#fff;font-family:inherit">'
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
   +'<div class="ld-note" style="margin:0 0 6px">ابعت اللينك ده للي هتلعب معاه 💜</div>'
   +'<div class="ld-row"><button class="ld-btn pri" id="ldCopyLink" type="button" style="margin:0">📋 انسخ اللينك</button>'
   +'<button class="ld-btn" id="ldWa" type="button" style="margin:0">📤 واتساب</button></div>'
   +'<div id="ldInviteLink" dir="ltr" style="font-size:.66rem;color:#bfaee6;word-break:break-all;margin-top:6px;text-align:center;line-height:1.4"></div>'
   +'<div class="ld-note" id="ldPeer" style="margin:4px 0 0">🔴 لسه ما دخلش اللعبة</div>'
  +'</div>'
  +'<div class="ld-status" id="ldStatus" aria-live="polite"></div>'
  +'<div id="ldWinMoment" class="shared-win-moment" role="status" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12Z"/></svg><b>الجولة دي بتاعتك يا كتكوتي!</b><span aria-hidden="true" class="shared-win-spark">✦</span></div>'
  +'<div class="ld-hud" id="ldHud"></div>'
  +'<div class="ld-wrap" id="ldWrap"><img class="ld-board" id="ldBoardImg" alt="لوحة لودو" decoding="sync"><div class="ld-layer" id="ldLayer"></div></div>'
+'<svg id="ldDefs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"></svg>'
  +'<div class="ld-dock"><div class="ld-die" id="ldDie" role="button" aria-label="الزهر"><div class="ld-cube" id="ldCube"></div></div><button class="ld-btn pri" id="ldRoll" type="button" style="flex:1;margin:0">🎲 ارمي الزهر</button></div>'
  +'<div class="ld-hint" id="ldHint"></div>'
  +'<div class="ld-row" id="ldTakeRow" style="display:none;margin-top:8px"><button class="ld-btn pri" id="ldTakeOver" type="button" style="margin:0">🎮 كمّل الدور بدله</button></div>'
 +'<div class="ld-row" style="margin-top:8px"><button class="ld-btn pri" id="ldAgain" type="button" style="margin:0">🔄 جولة جديدة</button><button class="ld-btn" id="ldLeave" type="button" style="margin:0">🚪 خروج</button></div>'
  +'<div class="ld-msg" id="ldMsg2"></div>'
 +'</div>'
+'</div>';

/* ---------- state ---------- */
var gid=0;
function later(fn,ms){var g=gid;return setTimeout(function(){if(g!==gid)return;fn()},ms)}
var state=null, disp={R:[-1,-1,-1,-1],G:[-1,-1,-1,-1],Y:[-1,-1,-1,-1],B:[-1,-1,-1,-1]}, busy=false, rolling=false, busyAt=0, rollAt=0;
var mode='menu', lvl='easy', myMark='X', myColor='R', round=1, animId=0, fillIn=false;

function newGame(sc,r){
  return {v:1,n:1,turn:cols.X,die:0,phase:'roll',six:0,
    cols:{X:cols.X,O:cols.O},
    pc:{R:[-1,-1,-1,-1],G:[-1,-1,-1,-1],Y:[-1,-1,-1,-1],B:[-1,-1,-1,-1]},win:null,sc:sc||{X:0,O:0},round:r||1};
}
function nmOf(c){return (mode==='solo'&&c===aiColor)?'الموبايل':NM[OWNER[c]]}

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
      var oc=otherOf(c);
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
  s.turn=otherOf(s.turn);
  s.die=0;s.phase='roll';s.six=0;
}
function isMyTurn(){
  if(!state||state.win)return false;
  if(mode==='solo')return state.turn===myColor;
  return state.turn===myColor;
}

/* ---------- sound: real audio files (iOS plays these even with the silent switch on) ---------- */
var SFX={};
var sfxPrimed=false,sfxPool={},sfxIdx={};
function mkAudio(src){
  var a=new Audio();
  a.src=src;a.preload='auto';a.setAttribute('playsinline','');a.volume=1;
  try{a.load()}catch(e){}
  return a;
}
function sfxInit(){
  if(sfxPrimed)return;sfxPrimed=true;
  var src=window.LDSFX||{};
  Object.keys(src).forEach(function(k){
    var cnt=(k==='step'||k==='dice')?3:2;
    sfxPool[k]=[];
    for(var j=0;j<cnt;j++){
      try{sfxPool[k].push(mkAudio(src[k]))}catch(e){}
    }
    sfxIdx[k]=0;
  });
}
/* silent warm-up: decodes every sound so the first real play is instant */
function sfxPrime(){
  sfxInit();
  Object.keys(sfxPool).forEach(function(k){
    sfxPool[k].forEach(function(a){
      if(a.__p)return;
      a.__p=1;
      try{
        a.volume=0;
        var pr=a.play();
        var done=function(){try{a.pause();a.currentTime=0;a.volume=1}catch(e){}};
        if(pr&&pr.then)pr.then(done).catch(function(){try{a.volume=1}catch(e){}});
        else setTimeout(done,90);
      }catch(e){try{a.volume=1}catch(e2){}}
    });
  });
}
function playSfx(k,vol){
  var pool=sfxPool[k];
  if(!pool||!pool.length){sfxInit();pool=sfxPool[k]}
  if(!pool||!pool.length)return;
  var i=sfxIdx[k]%pool.length;sfxIdx[k]=i+1;
  var a=pool[i];
  try{
    if(a.readyState===0)try{a.load()}catch(e){}
    a.currentTime=0;a.volume=(vol==null?1:vol);
    var pr=a.play();
    if(pr&&pr.catch)pr.catch(function(){});
  }catch(e){}
}
function sfxUnlock(){sfxPrime()}
function sfxDice(){playSfx('dice',1)}
function sfxStep(){playSfx('step',0.32)}
function sfxLand(){playSfx('land',0.6)}
function sfxCap(){playSfx('cap',0.75)}
function sfxHome(){playSfx('home',0.8)}
function sfxWin(){playSfx('win',0.9)}
function sfxLose(){playSfx('lose',0.85)}

/* ---------- rendering ---------- */
var PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function pieceEl(c,i){return document.querySelector('#ldLayer [data-c="'+c+'"][data-i="'+i+'"]')}
/* board is a static image 680x680 user units; pieces are HTML layers positioned in px */
var U=0;
function measure(){
  var w=$('ldWrap');if(!w)return;
  var r=w.getBoundingClientRect(),size=Math.min(r.width,r.height);
  if(size>10)U=size/680;
  var L=$('ldLayer');if(L&&U)L.style.setProperty('--u',U.toFixed(5));
}
function px(u){if(!U)measure();return (u+20)*U}
function layoutAll(){
  var groups={},k;
  PLAY.forEach(function(c){for(var i=0;i<4;i++){k=keyOf(c,i,disp[c][i]);(groups[k]=groups[k]||[]).push([c,i])}});
  PLAY.forEach(function(c){for(var i=0;i<4;i++){
    var p=disp[c][i],el=pieceEl(c,i);
    if(!el)return;
    var xy=centerOf(c,i,p),g=groups[keyOf(c,i,p)],n=g.length,idx=0,sc=1,dx=0;
    for(var j=0;j<n;j++)if(g[j][0]===c&&g[j][1]===i)idx=j;
    if(n>1){sc=.72;dx=(idx-(n-1)/2)*15}
    if(p===56)sc=.48;
    el.style.transform='translate3d('+px(xy[0]+dx).toFixed(1)+'px,'+px(xy[1]).toFixed(1)+'px,0) scale('+sc+')';
  }});
}
function place(c,i,p){disp[c][i]=p;layoutAll()}
var FACE={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]},dieSpin=0,TX=-12,TY=12;
function renderDie(v,anim,ms){
  var cube=$('ldCube'),box=$('ldDie');if(!cube)return;
  if(box)box.classList.toggle('q',!v);
  if(!v){cube.style.transition='none';cube.style.transform='translateY(0px) rotateX('+(TX-4)+'deg) rotateY('+(TY-4)+'deg)';return}
  var b=FACE[v]||FACE[1];
  if(anim){
    /* tumble + small bounce, then settle on the number that was already decided */
    dieSpin++;
    var dur=ms||950;
    var ex=b[0]+TX+720*dieSpin,ey=b[1]+TY+1080*dieSpin;
    cube.style.transition='none';
    cube.style.transform='translateY(0px) rotateX('+ex+'deg) rotateY('+ey+'deg)';
    if(cube.animate){
      try{
        cube.animate([
          {transform:'translateY(0px) rotateX('+TX+'deg) rotateY('+TY+'deg)',offset:0},
          {transform:'translateY(-15px) rotateX('+(ex-420)+'deg) rotateY('+(ey-620)+'deg)',offset:0.32,easing:'ease-out'},
          {transform:'translateY(0px) rotateX('+(ex-170)+'deg) rotateY('+(ey-240)+'deg)',offset:0.62,easing:'ease-in'},
          {transform:'translateY(-8px) rotateX('+(ex+18)+'deg) rotateY('+(ey+22)+'deg)',offset:0.78,easing:'ease-out'},
          {transform:'translateY(0px) rotateX('+(ex-5)+'deg) rotateY('+(ey-7)+'deg)',offset:0.9,easing:'ease-in-out'},
          {transform:'translateY(0px) rotateX('+ex+'deg) rotateY('+ey+'deg)',offset:1}
        ],{duration:dur,easing:'linear'});
      }catch(e){}
    }
  }else{
    cube.style.transition='transform .26s ease-out';
    cube.style.transform='translateY(0px) rotateX('+(b[0]+TX)+'deg) rotateY('+(b[1]+TY)+'deg)';
  }
}
var hintHold=0,hintTxt='';
function setHint(el,t){
  if(!el||el.textContent===t)return;
  el.textContent=t;
  try{if(el.animate)el.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})}catch(e){}
}
function flash(t,to){
  var el=$(to||'ldHint');if(!el)return;
  if((to||'ldHint')==='ldHint'&&Date.now()<hintHold){if(el.textContent!==hintTxt)setHint(el,hintTxt);return}
  setHint(el,t||'');
}
/* a message keeps its place for a moment instead of being wiped by the next render */
function flashSticky(t,ms){
  hintTxt=t||'';hintHold=Date.now()+(ms||1700);
  var el=$('ldHint');if(el)setHint(el,hintTxt);
  var u=hintHold;
  later(function(){if(Date.now()>=u){hintHold=0;var e2=$('ldHint');if(e2&&e2.textContent===hintTxt)setHint(e2,'')}},ms+40);
}
function msg(t){var a=$('ldMsg'),b=$('ldMsg2');if(a)a.textContent=t||'';if(b)b.textContent=t||''}

function statusHtml(){
  if(!state)return '';
  if(state.win){
    var me=(state.win===myMark),W=state.win;
    if(mode==='solo')return me?('مبروووك كسبت 🎉♥️<br>'+(myMark==='O'?'أشطر شطورة يا روحي 😍':'كوكو لعيب مفيش مستوى🥱😂'))
                           :('الموبايل كسب الجولة دي 😅<br>'+(myMark==='O'?'شد حيلك يا روحي 😂❤️':'شد حيلك أو هرد لك 😂'));
    return me?('خلّصت قطعك وكسبت 🎉♥️<br>'+(myMark==='O'?'أشطر شطورة يا روحي 😍':'كوكو لعيب مفيش مستوى🥱😂'))
             :(NM[W]+' خلّص قطعه وكسب 😅<br>'+(W==='O'?'شد حيلك أو هرد لك 😂':'شد حيلك يا روحي، كوكو لعيب مفيش مستوى 😂❤️'));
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
  $('ldWinMoment').hidden=!(mode==='online'&&who==='O'&&myMark==='O'&&state.win==='O');
  var rollBtn=$('ldRoll'),die=$('ldDie');
  var mine=isMyTurn()||(mode==='online'&&fillIn);
  var canRoll=!busy&&!rolling&&mine&&state.phase==='roll';
  if(rollBtn){
    var lbl='🎲 ارمي الزهر';
    if(state.win)lbl='خلصت الجولة 🎉';
    else if(!isMyTurn()&&!(mode==='online'&&fillIn))lbl='⏳ استنى دورك';
    else if(!isMyTurn())lbl='🎲 ارمي بدله';
    else if(state.phase==='move')lbl='👆 اختار قطعة';
    rollBtn.textContent=lbl;rollBtn.disabled=!canRoll;
  }
  if(!rolling)renderDie(state.die||0);
  // movable pieces
  var can=null;
  if(!busy&&mine&&state.phase==='move'&&!state.win)can=legal(state,state.turn,state.die);
  PLAY.forEach(function(c){for(var i=0;i<4;i++){
    var el=pieceEl(c,i);if(!el)return;
    var ok=false,fromYard=false;
    if(can&&c===state.turn)for(var j=0;j<can.length;j++)if(can[j].i===i){ok=true;if(can[j].from===-1)fromYard=true}
    el.classList.toggle('can',ok);
    el.classList.toggle('yrd',ok&&fromYard);
  }});
  var yardCan=false;
  if(can)for(var q=0;q<can.length;q++)if(can[q].from===-1)yardCan=true;
  if(state.phase==='move'&&mine&&!state.win)flash(yardCan?'طلعلك ٦! 🎉 دوس على القطعة اللي في البيت عشان تنزل':'دوس على القطعة اللي عايز تحركها (فيها نور)');
  else if(!state.win&&!isMyTurn())flash(mode==='solo'?'الموبايل بيلعب…':'مستنيين دور '+nmOf(state.turn));
  else if(!state.win)flash('ارمي الزهر عشان تعرف تتحرك كام');
}

/* ---------- animation ---------- */
function tf(x,y,s){return 'translate3d('+px(x).toFixed(1)+'px,'+px(y).toFixed(1)+'px,0) scale('+s+')'}
function hopTo(el,fromXY,toXY,ms,cb){
  var t0=null;
  function fr(ts){
    if(t0===null)t0=ts;
    var p=(ts-t0)/ms;if(p>1)p=1;
    var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    var x=fromXY[0]+(toXY[0]-fromXY[0])*e;
    var y=fromXY[1]+(toXY[1]-fromXY[1])*e;
    var lift=Math.sin(Math.PI*p)*10;
    var sc=1.1+Math.sin(Math.PI*p)*.2;
    el.setAttribute('transform','translate('+x.toFixed(1)+','+(y-lift).toFixed(1)+') scale('+sc.toFixed(3)+')');
    if(p<1)requestAnimationFrame(fr);else cb&&cb();
  }
  requestAnimationFrame(fr);
}
function renderBusy(){
  var rollBtn=$('ldRoll');
  if(rollBtn&&!rollBtn.disabled){rollBtn.disabled=true;rollBtn.textContent='🐎 بيتحرك…'}
  var st=$('ldStatus');
  if(st){var h=statusHtml();if(st.innerHTML!==h)st.innerHTML=h;if(st.className!=='ld-status')st.className='ld-status'}
  var lit=document.querySelectorAll('#ldLayer .ld-pc.can,#ldLayer .ld-pc.yrd');
  for(var i=0;i<lit.length;i++){lit[i].classList.remove('can');lit[i].classList.remove('yrd')}
}
var animObj=null,animWrap=null;
function stopAnim(){
  if(animObj){try{animObj.cancel()}catch(e){}animObj=null}
  if(animWrap){animWrap.classList.remove('ld-busy');animWrap=null}
}
/* a captured piece is knocked out of its square and drops back into its yard */
function knockHome(c,i,fromP){
  var el=pieceEl(c,i);
  if(!el||fromP===undefined||fromP<0)return;
  disp[c][i]=-1;
  var A=centerOf(c,i,fromP),B=yardC(c,i),an=null,ended=false;
  var kf=[{offset:0,transform:tf(A[0],A[1],1),opacity:1,easing:'ease-out'},
          {offset:0.34,transform:tf((A[0]+B[0])/2,Math.min(A[1],B[1])-30,1),opacity:.85,easing:'ease-in'},
          {offset:0.78,transform:tf(B[0],B[1]-7,1),opacity:.7,easing:'linear'},
          {offset:0.9,transform:tf(B[0],B[1],1),opacity:.9,easing:'ease-out'},
          {offset:1,transform:tf(B[0],B[1],1),opacity:1}];
  var dur=430;
  function end(){
    if(ended)return;ended=true;
    try{if(an&&an.cancel)an.cancel()}catch(e){}
    try{el.style.transform='';el.style.opacity=''}catch(e){}
    layoutAll();
  }
  if(el.animate){
    try{an=el.animate(kf,{duration:dur,easing:'linear'});an.onfinish=end}catch(e){an=null}
  }
  later(end,dur+90);
}

function animatePiece(c,i,fromP,toP,cb){
  var el=pieceEl(c,i);
  var seq=[],q,p;
  if(fromP===-1)seq=[0];
  else for(p=fromP+1;p<=toP;p++)seq.push(p);
  if(!el||!seq.length){cb&&cb();return}
  busy=true;busyAt=Date.now();renderBusy();
  el.classList.add('mv');
  var pts=[(fromP===-1)?yardC(c,i):centerOf(c,i,fromP)];
  for(q=0;q<seq.length;q++)pts.push(centerOf(c,i,seq[q]));
  var n=seq.length,per=Math.max(120,Math.min(140,Math.round(140-n*3))),dur=per*n;
  /* one short arc per square: rise (ease-out) -> fall (ease-in) -> tiny settle */
  var kf=[{offset:0,transform:tf(pts[0][0],pts[0][1],1),easing:'ease-out'}];
  for(q=1;q<=n;q++){
    var A=pts[q-1],B=pts[q],b=(q-1)/n;
    kf.push({offset:b+0.40/n,transform:tf((A[0]+B[0])/2,(A[1]+B[1])/2-18,1),easing:'ease-in'});
    kf.push({offset:b+0.82/n,transform:tf(B[0],B[1],1),easing:'linear'});
    kf.push({offset:b+0.92/n,transform:tf(B[0],B[1]-3,1),easing:'ease-out'});
    kf.push({offset:b+1.00/n,transform:tf(B[0],B[1],1)});
  }
  var done=false;
  function finish(){
    if(done)return;done=true;
    stopAnim();
    disp[c][i]=seq[seq.length-1];
    busy=false;
    try{el.classList.remove('mv')}catch(e){}
    try{el.style.transform=''}catch(e){}
    layoutAll();render();sfxLand();cb&&cb();
  }
  animWrap=$('ldWrap');
  if(animWrap)animWrap.classList.add('ld-busy');
  function rafAnim(){
    var t0=null;
    var fr=function(ts){
      if(done)return;
      if(t0===null)t0=ts;
      var pr=Math.min(1,(ts-t0)/dur),f=pr*n,seg=Math.min(n-1,Math.floor(f)),lt=f-seg;
      var a2=pts[seg],b2=pts[seg+1];
      el.style.transform=tf(a2[0]+(b2[0]-a2[0])*lt,a2[1]+(b2[1]-a2[1])*lt-Math.sin(Math.PI*lt)*9,1+Math.sin(Math.PI*lt)*.14);
      if(pr<1)requestAnimationFrame(fr);else finish();
    };
    requestAnimationFrame(fr);
  }
  if(el.animate){
    try{
      animObj=el.animate(kf,{duration:dur,easing:'linear'});
      animObj.onfinish=finish;
      animObj.oncancel=function(){if(animWrap)animWrap.classList.remove('ld-busy')};
      requestAnimationFrame(function(){
        if(done)return;
        var m='';
        try{m=getComputedStyle(el).transform||''}catch(e){}
        if(!m||m==='none'){try{animObj.cancel()}catch(e){}animObj=null;rafAnim()}
      });
    }catch(e){animObj=null;rafAnim()}
  }else{
    rafAnim();
  }
  /* step sound fires on contact with each square: scheduled up front, no per-frame work */
  for(var si=1;si<=n;si++){(function(k){later(function(){if(!done)sfxStep()},Math.round(((k-1)+0.82)*per))})(si)}
  setTimeout(finish,dur+450);
}

function syncState(s,snap){
  var prevDie=state?state.die:0,prevTurn=state?state.turn:null,prevWin=state?state.win:null;
  if(s.cols&&s.cols.X&&s.cols.O&&s.cols.X!==s.cols.O&&(s.cols.X!==cols.X||s.cols.O!==cols.O)){setCols(s.cols.X,s.cols.O)}
  state=s;
  if(s.win&&s.win!==prevWin){
    setTimeout(function(){celebrate();if(s.win===myMark)sfxWin();else sfxLose()},(snap||busy||!mover)?60:760);
  }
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
  if(state.turn!==myColor&&!(mode==='online'&&fillIn))return;
  sfxDice();
  var c=state.turn,d=1+Math.floor(Math.random()*6);
  state.die=d;
  if(d===6)state.six=(state.six||0)+1;else state.six=0;
  var forfeit=(d===6&&state.six>=3);
  var mv=forfeit?[]:legal(state,c,d);
  state.phase=mv.length?'move':'roll';
  rolling=true;rollAt=Date.now();
  var el=$('ldDie');if(el)el.classList.add('rolling');
  var dur=1000;
  renderDie(d,true,dur);
  later(function(){playSfx('land',0.45)},dur-140);
  later(function(){
    rolling=false;
    if(el)el.classList.remove('rolling');
    render();publish();
    if(forfeit){flashSticky('تلات ستات ورا بعض! الدور عدّى 🎲',1700);later(pass,900);return}
    if(!mv.length){flashSticky('مفيش حركة ممكنة، الدور عدّى 😅',1700);later(pass,900);return}
    if(mv.length===1&&!(mode==='solo'&&c!==myColor)){later(function(){doMove(mv[0].i)},420)}
  },dur+40);
  render();
}
function pass(){
  if(!state||state.win)return;
  nextTurn(state);state.n++;
  publish();render();
  if(mode==='solo'&&state.turn===aiColor)later(aiTurn,380);
}
function doMove(i,auto){
  if(!state||state.win||busy)return;
  var c=state.turn;
  if(c!==myColor&&!(mode==='solo'&&auto&&c===aiColor)&&!(mode==='online'&&fillIn))return;
  var mv=null,list=legal(state,c,state.die);
  for(var k=0;k<list.length;k++)if(list[k].i===i)mv=list[k];
  if(!mv)return;
  var oc0=otherOf(c),before=(state.pc[oc0]||[]).slice();
  var cap=applyMove(state,c,mv);
  var toHome=(mv.to===56),finished=(homeCount(state,c)===4);
  cap.forEach(function(j){knockHome(oc0,j,before[j])});
  animatePiece(c,i,mv.from,mv.to,function(){
    if(finished){
      state.win=OWNER[c];state.phase='done';state.die=0;
      state.sc=state.sc||{X:0,O:0};state.sc[state.win]=(state.sc[state.win]||0)+1;
      state.n++;publish();render();celebrate();if(c===myColor)sfxWin();else sfxLose();return;
    }
    var extra=(state.die===6)||cap.length>0||toHome;
    var hold=(cap.length||toHome)?320:130;
    busy=true;busyAt=Date.now();
    if(extra){
      later(function(){
        busy=false;state.die=0;state.phase='roll';state.n++;publish();render();
        if(mode==='solo'&&state.turn===aiColor)later(aiTurn,360);
      },hold);
      return;
    }
    later(function(){
      busy=false;nextTurn(state);state.n++;publish();render();
      if(mode==='solo'&&state.turn===aiColor)later(aiTurn,400);
    },hold);
  });
  if(cap.length){flashSticky('أكلت قطعة! 💥',1900);sfxCap()}
  else if(toHome){flashSticky('وصلت البيت 🏠',1900);sfxHome()}
}


/* ---------- safety watchdogs (never wait forever) ---------- */
var wSeenN=-1,wTick=0,peerStall=0;
function aiWatch(){
  if(mode!=='solo'||!state||state.win||state.turn!==aiColor){wSeenN=-1;wTick=0;return}
  var now=Date.now();
  if(state.n!==wSeenN){wSeenN=state.n;wTick=now;return}
  if(busy||rolling)return;
  if(now-wTick<1500)return;
  wTick=now;
  if(state.phase==='move'){
    var mv=legal(state,aiColor,state.die);
    if(mv.length){doMove(mv[0].i,true);return}
    pass();return;
  }
  if(state.phase==='roll'||state.phase==='move'){aiTurn();return}
}
function showTake(on){
  var r=$('ldTakeRow');if(r)r.style.display=on?'':'none';
}
function peerWatch(){
  if(mode!=='online'||!state||state.win){peerStall=0;showTake(false);return}
  if(state.turn===myColor||busy||rolling){peerStall=0;showTake(false);return}
  peerStall+=1000;
  if(peerStall===12000)flash('الخصم لسه بيفكر… لو ساب الدور دوس «كمّل الدور بدله»','ldHint');
  if(peerStall>=16000)showTake(true);
}
setInterval(aiWatch,700);
setInterval(peerWatch,1000);
/* ---------- solo AI ---------- */
function aiTurn(){
  if(mode!=='solo'||!state||state.win)return;
  if(state.turn!==aiColor)return;
  setTimeout(function(){
    if(!state||state.win||state.turn!==aiColor)return;
    var d=1+Math.floor(Math.random()*6);
    state.die=d;
    if(d===6)state.six=(state.six||0)+1;else state.six=0;
    var forfeit=(d===6&&state.six>=3);
    var mv=forfeit?[]:legal(state,aiColor,d);
    state.phase=mv.length?'move':'roll';
    rolling=true;rollAt=Date.now();
    var el=$('ldDie');if(el)el.classList.add('rolling');
    renderDie(d,true,950);
    later(function(){playSfx('land',0.45)},820);
    later(function(){
      rolling=false;if(el)el.classList.remove('rolling');
      render();publish();
      if(forfeit){flashSticky('الموبايل رمى تلات ستات، الدور عدّى',1500);later(pass,700);return}
      if(!mv.length){flashSticky('الموبايل مينفعش يتحرك',1500);later(pass,700);return}
      later(function(){aiMove(mv)},200);
    },990);
    render();
  },120);
}
function aiMove(mv){
  if(!state||state.win)return;
  var best=mv[0];
  if(lvl!=='easy'){
    var score=function(m){
      var v=0,c=aiColor;
      if(m.to===56)v+=90;
      else if(m.to>=51)v+=45;
      if(m.from===-1)v+=35;
      var ai=absIdx(c,m.to);
      if(m.to<=50&&SAFE.indexOf(ai)<0){
        var oc=otherOf(aiColor);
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
  doMove(best.i,true);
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

/* ============================================================
   ONLINE LAYER — swappable (encrypted link rooms over a public broker).
   Nothing readable goes on the broker: room id = hash(secret),
   every payload is AES-GCM with a key derived from the invite secret.
   To move to Supabase later, replace THIS block only:
   create/join/publish/onState keep the same names.
   ============================================================ */
var BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
var CID='ld'+Math.random().toString(36).slice(2,10);
var client=null,clientOk=false,clientBroker=-1,joinBroker=null,connTimer=null,mqttLoading=false,ldConnectWait=[],ldConnCycle=0,ldConnecting=false;
var code=null,roomId=null,cKey=null,secret=null,host=false,subbed=false,pingT=null,lastPeer=0,peerSeen=false;
var who='X';
var ldInvite=null,ldInviteSeen='',ldInviteRoom=null,ldInviteRenew=0,ldInviteWriting=false,ldHostStateReady=false;
var LLOBBY='nor3in-loma-ld/v1/lobby',ldPresHide=null,ldPresT=null,ldLastReply=0,ldShownT=0;
var AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function b64u8(u8){var s='';for(var i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u8b64u(str){str=str.replace(/-/g,'+').replace(/_/g,'/');var b=atob(str);var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function sha(str){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)).then(function(h){return new Uint8Array(h)})}
function newSecret(){
  var a=new Uint8Array(12),o='';
  crypto.getRandomValues(a);
  for(var i=0;i<a.length;i++)o+=AB[a[i]&31];
  return o;
}
function derive(sec){
  secret=sec;
  return sha('ld2-room:'+sec).then(function(r){
    roomId=b64u8(r.slice(0,12));
    return sha('ld2-key:'+sec);
  }).then(function(ek){
    return crypto.subtle.importKey('raw',ek,{name:'AES-GCM'},false,['encrypt','decrypt']);
  }).then(function(k){cKey=k});
}
function enc(obj){
  var iv=new Uint8Array(12);crypto.getRandomValues(iv);
  return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},cKey,new TextEncoder().encode(JSON.stringify(obj)))
    .then(function(ct){return b64u8(iv)+'.'+b64u8(new Uint8Array(ct))});
}
function dec(str){
  try{
    var q=str.split('.');if(q.length!==2)return Promise.resolve(null);
    return crypto.subtle.decrypt({name:'AES-GCM',iv:u8b64u(q[0])},cKey,u8b64u(q[1]))
      .then(function(pt){return JSON.parse(new TextDecoder().decode(pt))})
      .catch(function(){return null});
  }catch(e){return Promise.resolve(null)}
}
function topic(s){return 'nor3in-loma-ld2/'+roomId+'/'+s}
function inviteUrl(){
  var base=location.origin+location.pathname;
  return base+'#ludo='+encodeURIComponent(secret||'')+'.'+(cols[myMark]||'R');
}
function codeShow(){return (secret||'').replace(/(.{4})(?=.)/g,'$1-')}
function loadMqtt(done){
  if(window.mqtt){done();return}
  if(mqttLoading)return;
  mqttLoading=true;
  var s=document.createElement('script');s.src='mqtt.min.js';
  s.onload=function(){mqttLoading=false;done()};
  s.onerror=function(){mqttLoading=false;connectionFailed()};
  document.head.appendChild(s);
}
function connectionFailed(){
  ldConnecting=false;ldConnectWait=[];
  if(code){leaveNet();forget();showOnly('ldMenu')}
  if(mode!=='solo')msg('مش قادر أوصل لسيرفر الجولة. جرّب تاني لما النت يتحسن.');
}
function connect(cb){
  if(client&&clientOk&&(joinBroker===null||clientBroker===joinBroker)){if(cb)cb();return}
  if(cb)ldConnectWait.push(cb);
  if(ldConnecting&&(joinBroker===null||!client||clientBroker===joinBroker))return;
  var serial=++ldConnCycle;
  ldConnecting=true;if(mode!=='solo')msg('بيوصل...');
  loadMqtt(function(){if(serial===ldConnCycle)attempt(joinBroker===null?0:joinBroker,0)});
  function attempt(index,count){
    if(serial!==ldConnCycle)return;
    clearTimeout(connTimer);
    var previous=client;client=null;clientOk=false;subbed=false;
    if(previous)try{previous.end(true)}catch(e){}
    clientBroker=index;
    var c=mqtt.connect(BROKERS[index],{clientId:'nor3in-'+CID,reconnectPeriod:2500,connectTimeout:7000,clean:true});
    client=c;
    connTimer=setTimeout(function(){
      if(client!==c||clientOk)return;
      if(joinBroker===null&&(!code||host)&&count+1<BROKERS.length){attempt((index+1)%BROKERS.length,count+1);return}
      c.end(true);connectionFailed();
    },8500);
    c.on('connect',function(){
      if(client!==c)return;
      clearTimeout(connTimer);clientOk=true;ldConnecting=false;
      c.subscribe([LLOBBY,LLOBBY+'/last/'+otherMark()],{qos:0});
      var waiting=ldConnectWait;ldConnectWait=[];
      if(waiting.length){waiting.forEach(function(f){f()})}
      else if(code&&roomId){subscribeRoom();if(host)publish()}
    });
    c.on('message',function(t,p){if(client===c)onMessage(t,p)});
    c.on('error',function(){});
    c.on('close',function(){if(client===c){clientOk=false;subbed=false;ldHostStateReady=false}});
  }
}
function ensureClient(cb){connect(cb)}
function subscribeRoom(){
  if(!client||!clientOk||!roomId)return;
  subbed=false;
  client.subscribe([topic('s'),topic('p')],{qos:0},function(err){
    if(!err){subbed=true;if(pingT)clearInterval(pingT);pingT=setInterval(ping,3000);ping()}
  });
}
function ping(){
  if(!client||!clientOk||!roomId||!cKey)return;
  notifyPeer();
  enc({t:'hi',cid:CID}).then(function(s){try{client.publish(topic('p'),s,{qos:0})}catch(e){}});
}
function inviteReady(){return !!(document.querySelector('#home.on')&&window.__nlLocked&&!window.__nlLocked())}
function notifyPeer(){
  if(!host||!code||!state||!subbed||!ldHostStateReady||peerSeen||!inviteReady()||!window.__nlLudoInvitePut||ldInviteWriting||Date.now()<ldInviteRenew)return;
  var sec=code;ldInviteRenew=Date.now()+20000;ldInviteRoom=sec;ldInviteWriting=true;
  window.__nlLudoInvitePut(sec,cols[myMark],clientBroker).then(function(){
    if(code!==sec||peerSeen){window.__nlLudoInviteClear(sec).catch(function(){});return}
    msg('الدعوة جاهزة · مستنيين الطرف التاني');
  }).catch(function(){if(code===sec){ldInviteRenew=Date.now()+1500;msg('الدعوة ما وصلتش لسه. تقدر تبعت لينك الجولة.')}}).finally(function(){ldInviteWriting=false});
}
function clearRoomNotice(){
  var sec=ldInviteRoom;ldInviteRoom=null;ldInviteRenew=0;
  if(sec&&window.__nlLudoInviteClear)window.__nlLudoInviteClear(sec).catch(function(){});
}
window.__nlLudoInviteReceive=function(d){
  if(!inviteReady())return;
  who=readWho();
  if(!d||d.sender!==otherMark()||d.room===code||!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/.test(d.room)||COLS.indexOf(d.color)<0||!Number.isInteger(d.broker)||!BROKERS[d.broker]){
    if(ldInvite){ldInvite=null;hideLdPres()}
    return;
  }
  if(ldInviteSeen===d.room||code||mode==='solo')return;
  ldInvite=d;ldInviteSeen=d.room;showLdPres(d.sender,0,d);
};
function publish(){
  if(mode!=='online'||!code||!cKey||!client||!clientOk||!state)return;
  var snap=JSON.parse(JSON.stringify(state)),out=topic('s'),conn=client;
  enc({t:'st',cid:CID,st:snap}).then(function(s){
    if(!roomId||out!==topic('s')||client!==conn||!clientOk)return;
    try{conn.publish(out,s,{qos:host?1:0,retain:true},function(err){if(!err&&host&&roomId&&out===topic('s')&&conn===client){ldHostStateReady=true;notifyPeer()}})}catch(e){}
  });
}
function otherMark(){return who==='X'?'O':'X'}
function ldTopHost(){var d=document.querySelectorAll('dialog[open]');return d.length?d[d.length-1]:document.body}
function ldAgo(age){var m=Math.floor(age/60000);if(m<1)return 'دلوقتي';return 'من '+(m===1?'دقيقة':m===2?'دقيقتين':m+(m<=10?' دقايق':' دقيقة'))}
function announceLd(r){
  ensureClient(function(){
    try{var hp=JSON.stringify({type:'here',from:who,id:CID,t:Date.now(),r:r?1:0});client.publish(LLOBBY,hp,{qos:0});client.publish(LLOBBY+'/last/'+who,hp,{qos:0,retain:true})}catch(e){}
  });
}
function hideLdPres(){var b=$('ldPres');if(b&&b.parentNode)b.parentNode.removeChild(b);if(ldPresHide){clearTimeout(ldPresHide);ldPresHide=null}}
function showLdPres(from,age,invite){
  if(!invite&&ldInvite)return;
  hideLdPres();
  var b=document.createElement('div');b.id='ldPres';
  b.setAttribute('style','position:fixed;top:12px;left:12px;right:12px;z-index:'+(invite?'2147483647':'2147483646')+';padding:14px;border-radius:18px;background:linear-gradient(135deg,'+(invite?'#ff6fa5,#9a5bff':'#34c38f,#2a8cff')+');color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);font-weight:800;font-size:16px;font-family:inherit;direction:rtl');
  var tx=document.createElement('div');
  tx.textContent=age>=60000?('🎮 '+NM[from]+(from==='X'&&invite?' مستنيكى':from==='X'?' مستنيك':' مستنياك')+' في لعبة اللودو '+ldAgo(age)+'!'):('🎮 '+NM[from]+(from==='X'&&invite?' مستنيكى':from==='X'?' مستنيك':' مستنياك')+' في لعبة اللودو!');
  var r=document.createElement('div');r.setAttribute('style','display:flex;gap:10px;margin-top:10px');
  var st='flex:1;padding:10px;border:0;border-radius:12px;font-weight:800;font-family:inherit;font-size:15px;';
  var j=document.createElement('button');j.type='button';j.id='ldPresGo';j.textContent=invite?(who==='O'?'ادخلي دلوقتي 💜':'ادخل دلوقتي 💜'):'ادخل اللعبة 💜';j.setAttribute('style',st+'background:#fff;color:'+(invite?'#6a2cc9':'#1b6fd1'));
  var x=document.createElement('button');x.type='button';x.id='ldPresX';x.textContent=invite?'لاحقا':'تمام';x.setAttribute('style',st+'background:rgba(255,255,255,.25);color:#fff');
  j.addEventListener('click',function(){hideLdPres();if(!invite){openOv();return}if(!inviteReady()||code)return;ldInvite=null;openOv(true);joinHostCol=invite.color;startJoin(invite.room,invite.broker)});
  x.addEventListener('click',function(){if(invite)ldInvite=null;hideLdPres()});
  r.appendChild(j);r.appendChild(x);b.appendChild(tx);b.appendChild(r);
  ldTopHost().appendChild(b);
  if(!invite)ldPresHide=setTimeout(hideLdPres,age>=60000?25000:15000);
}
function ldStickyOk(payload){
  var d;try{d=JSON.parse(payload.toString())}catch(e){return null}
  if(!d||d.type!=='here'||d.from===who||!d.t)return null;
  var age=Date.now()-d.t;if(age<0)age=0;if(age>600000)return null;
  if(d.t<=ldShownT)return null;
  try{if(+localStorage.getItem('ldLastSeen')>=d.t)return null;localStorage.setItem('ldLastSeen',String(d.t))}catch(e){}
  ldShownT=d.t;d.age=age;return d;
}
function ldOnSticky(payload){if(window.__nlLocked&&window.__nlLocked()){if(window.__nlQueue)window.__nlQueue(function(){ldOnSticky(payload)});return}if(!inviteReady())return;var d=ldStickyOk(payload);if(!d||code)return;showLdPres(d.from,d.age)}
function ldOnLobby(payload){if(window.__nlLocked&&window.__nlLocked()){if(window.__nlQueue)window.__nlQueue(function(){ldOnLobby(payload)});return}
  var d;try{d=JSON.parse(payload.toString())}catch(e){return}
  if(!inviteReady()||!d||d.type!=='here')return;
  if(d.id===CID||d.from===who)return;
  if(Date.now()-(d.t||0)>60000)return;
  if(code)return;
  ldShownT=Math.max(ldShownT,d.t||0);showLdPres(d.from);
  if(!d.r&&Date.now()-ldLastReply>5000){ldLastReply=Date.now();announceLd(true)}
}
function onMessage(t,payload){
  if(t===LLOBBY){ldOnLobby(payload);return}
  if(t.indexOf(LLOBBY+'/last/')===0){ldOnSticky(payload);return}
  if(!roomId||!cKey)return;
  if(t!==topic('s')&&t!==topic('p'))return;
  dec(payload.toString()).then(function(d){
    if(!d||d.cid===CID||!roomId||t!==topic(d.t==='st'?'s':'p'))return;
    lastPeer=Date.now();renderPeer();
    if(!peerSeen){peerSeen=true;clearRoomNotice();msg('');peerJoined()}
    if(d.t==='hi'){
      if(host&&state)publish();
      return;
    }
    if(d.t==='st'&&d.st){fillIn=false;showTake(false);syncState(d.st,false)}
  });
}
function peerJoined(){flash('الخصم دخل اللعبة 🎉','ldHint')}
function renderPeer(){
  var e=$('ldPeer');if(!e)return;
  var on=Date.now()-lastPeer<14000;
  var nm=NM[who==='X'?'O':'X'];
  e.textContent=on?('🟢 '+nm+(nm==='كتكوتي'?' متصلة':' متصل')+' دلوقتي'):('🔴 '+nm+' لسه ما دخلش اللعبة');
  var card=$('ldCodeCard');if(card&&mode==='online')card.classList.toggle('compact',on);
}
function recall(){try{var v=JSON.parse(localStorage.getItem('ldLast')||'null');return (v&&v.secret)?v:null}catch(e){return null}}
function remember(sec){try{localStorage.setItem('ldLast',JSON.stringify({secret:sec,t:Date.now()}))}catch(e){}}
function forget(){try{localStorage.removeItem('ldLast')}catch(e){}}
function leaveNet(){
  clearRoomNotice();ldHostStateReady=false;
  if(pingT){clearInterval(pingT);pingT=null}
  if(host&&client&&roomId){try{client.publish(topic('s'),'',{qos:0,retain:true})}catch(e){}}
  code=null;roomId=null;cKey=null;host=false;joinBroker=null;subbed=false;lastPeer=0;peerSeen=false;
}
/* ---------- colour picker ---------- */
function loadPick(){try{var v=localStorage.getItem('ldCol');if(v&&COLS.indexOf(v)>=0)pickColor=v}catch(e){}}
function savePick(){try{localStorage.setItem('ldCol',pickColor)}catch(e){}}
function paintPick(){
  var box=$('ldPick');if(!box)return;
  [].forEach.call(box.querySelectorAll('.ld-col'),function(b){
    var c=b.getAttribute('data-c');
    b.classList.toggle('on',c===pickColor);
    b.classList.toggle('off',c===joinHostCol);
  });
}
function chooseColor(c){
  if(c===joinHostCol){msg('اللون ده ماخوذ — اختار لون تاني');return}
  pickColor=c;savePick();paintPick();
  /* silent on purpose: no sound on a colour pick */
}
/* ---------- flow ---------- */
function ovOpen(){var o=$('ldOv');return !!(o&&o.open)}
function showOnly(id){
  var body=$('ldOv')?.querySelector('.ld-body');if(body)body.scrollTop=0;
  ['ldMenu','ldLvl','ldGame'].forEach(function(s){var e=$(s);if(e)e.style.display=(s===id)?'':'none'});
}
function resetDisp(){disp={R:[-1,-1,-1,-1],G:[-1,-1,-1,-1],Y:[-1,-1,-1,-1],B:[-1,-1,-1,-1]}}
function enterGame(){
  showOnly('ldGame');
  var cc=$('ldCodeCard');if(cc)cc.style.display=(mode==='solo')?'none':'';
  fillInvite();
  hideInactive();
  PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=state?state.pc[c][i]:-1});
  layoutAll();render();renderPeer();
}
function startCreate(){
  if(code)return;
  gid++;stopAnim();fillIn=false;showTake(false);mode='online';host=true;
  who=readWho();myMark=who;
  var free=COLS.filter(function(c){return c!==pickColor})[0];
  setCols(myMark==='X'?pickColor:free,myMark==='X'?free:pickColor);
  myColor=cols[myMark];
  state=null;resetDisp();lastPeer=0;peerSeen=false;
  var sec=newSecret();
  code=sec;
  msg('بنعمل اللعبة...');
  remember(sec);
  derive(sec).then(function(){
    if(code!==sec)return;
    state=newGame(null,1);round=1;
    enterGame();fillInvite();renderPeer();
    ensureClient(function(){if(code!==sec)return;subscribeRoom();publish();});
  }).catch(function(e){window.__lderr=String(e&&e.stack||e);msg('حصلت مشكلة في تشفير الغرفة، جرب تاني')});
}
function startJoin(sec,broker){
  gid++;stopAnim();fillIn=false;showTake(false);
  sec=String(sec||'').trim();
  if(sec.length<8){msg('اللينك أو الكود مش مظبوط');return}
  mode='online';host=false;
  joinBroker=Number.isInteger(broker)&&BROKERS[broker]?broker:null;
  if(joinBroker!==null&&clientBroker!==joinBroker&&client){var old=client;client=null;clientOk=false;ldConnecting=false;clearTimeout(connTimer);try{old.end(true)}catch(e){}}
  who=readWho();myMark=who;
  if(joinHostCol&&pickColor===joinHostCol){pickColor=COLS.filter(function(c){return c!==joinHostCol})[0];savePick();paintPick()}
  var hostCol=joinHostCol||COLS.filter(function(c){return c!==pickColor})[0];
  setCols(myMark==='X'?pickColor:hostCol,myMark==='X'?hostCol:pickColor);
  myColor=cols[myMark];
  paintPick();
  code=sec;state=null;resetDisp();lastPeer=0;peerSeen=false;
  msg('بندخل اللعبة...');
  remember(sec);
  derive(sec).then(function(){
    if(code!==sec)return;
    fillInvite();
    ensureClient(function(){
      if(code!==sec)return;
      subscribeRoom();
      var waited=0;
      var iv=setInterval(function(){
        if(code!==sec){clearInterval(iv);return}
        waited+=500;
        if(state){
          clearInterval(iv);
          var cc={X:(state.cols&&state.cols.X)||cols.X,O:(state.cols&&state.cols.O)||cols.O};
          cc[myMark]=pickColor;
          if(cc.X!==cc.O){setCols(cc.X,cc.O);state.cols={X:cc.X,O:cc.O}}
          enterGame();msg('');publish();
        }
        else if(waited>=12000){clearInterval(iv);leaveNet();forget();showOnly('ldMenu');msg('الجولة مش متاحة، اتأكد إن صاحب اللعبة لسه فاتحها')}
      },500);
    });
  }).catch(function(){msg('الكود مش مفهوم، جرب تاني')});
}
function startSolo(l){
  msg('');
  gid++;stopAnim();fillIn=false;showTake(false);mode='solo';lvl=l||'easy';
  myMark=(who==='O')?'O':'X';
  var free=COLS.filter(function(c){return c!==pickColor})[0];
  setCols(myMark==='X'?pickColor:free,myMark==='X'?free:pickColor);
  myColor=cols[myMark];
  code=null;round=1;state=newGame(null,1);resetDisp();
  enterGame();
  if(state.turn===aiColor)setTimeout(aiTurn,380);
}
function leaveRoom(){
  gid++;stopAnim();leaveNet();forget();
  state=null;mode='menu';joinHostCol=null;paintPick();
  resetDisp();layoutAll();
  showOnly('ldMenu');refreshResume();msg('');
}
function refreshResume(){
  var v=recall(),b=$('ldResume');
  if(!b)return;
  if(v){b.style.display='';b.textContent='🔁 ارجع لآخر لعبة'}
  else b.style.display='none';
}
function openOv(quiet){
  try{sfxPrime()}catch(e){}
  var ov=$('ldOv');if(!ov)return;
  refreshResume();msg('');
  if(!state)showOnly('ldMenu');
  hideLdPres();if(!quiet)announceLd(false);if(ldPresT)clearInterval(ldPresT);
  ldPresT=setInterval(function(){var o=$('ldOv');if(o&&o.open)announceLd(false);else{clearInterval(ldPresT);ldPresT=null}},20000);
  if(!ov.open){fitLudoViewport();try{ov.showModal()}catch(e){ov.setAttribute('open','')}}
  requestAnimationFrame(function(){measure();if(!busy)layoutAll()});
  if(code&&mode==='online'){fillInvite();ensureClient(function(){subscribeRoom();ping()})}
}
function secretFromInput(v){
  v=String(v||'').trim();
  var m=/ludo=([^&\s]+)/.exec(v);
  var raw=m?m[1]:v;
  try{raw=decodeURIComponent(raw)}catch(e){}
  var parts=String(raw).split('.');
  if(parts[1]&&COLS.indexOf(parts[1])>=0)joinHostCol=parts[1];
  if(m)return parts[0]||'';
  return String(parts[0]||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();
}
function copyInvite(){
  var u=inviteUrl();
  var ok=function(){msg('اتنسخ ✅ ابعتهوله')},no=function(){msg('اللينك: '+u)};
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,no);return}
  }catch(e){}
  try{
    var t=document.createElement('textarea');t.value=u;t.style.position='fixed';t.style.opacity='0';
    document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);ok();
  }catch(e){no()}
}
function shareWa(){
  var txt='يلا نلعب لودو 💜\n'+inviteUrl();
  try{window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}catch(e){copyInvite()}
}
function fillInvite(){
  var a=$('ldInviteLink'),b=$('ldCodeShow');
  if(a)a.textContent=inviteUrl();
  if(b)b.textContent=codeShow();
}
function fitLudoViewport(){
  var ov=$('ldOv'),v=window.visualViewport;if(!ov||!v)return;
  if(v.scale!==1){ov.style.removeProperty('--ld-vv-height');ov.style.removeProperty('--ld-vv-top');return}
  ov.style.setProperty('--ld-vv-height',v.height+'px');
  ov.style.setProperty('--ld-vv-top',Math.max(0,v.offsetTop)+'px');
}
function closeOv(){
  var ov=$('ldOv');if(!ov)return;
  if(ov.open){try{ov.close()}catch(e){ov.removeAttribute('open');leaveRoom()}}
}
function ldAgain(){
  if(!state)return;
  gid++;stopAnim();
  round=(state.round||1)+1;
  var sc=state.sc||{X:0,O:0};
  state=newGame(sc,round);resetDisp();
  PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=-1});
  layoutAll();publish();render();
  if(mode==='solo'&&state.turn===aiColor)later(aiTurn,380);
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
      case 'ldJoinGo':var c=secretFromInput($('ldCodeIn').value);if(c.length<8){msg('الصق اللينك أو اكتب الكود الأول');break}startJoin(c);break;
      case 'ldResume':var v=recall();if(v)startJoin(v.secret);break;
      case 'ldSoloM':showOnly('ldLvl');break;
      case 'ldLvlBack':showOnly('ldMenu');break;
      case 'ldEasy':startSolo('easy');break;
      case 'ldMid':startSolo('mid');break;
      case 'ldHard':startSolo('hard');break;
      case 'ldRoll':doRoll();break;
      case 'ldDie':doRoll();break;
      case 'ldTakeOver':fillIn=true;showTake(false);flash('كمّل الدور بدله 🎮');render();break;
      case 'ldAgain':ldAgain();break;
      case 'ldLeave':closeOv();break;
      case 'ldCopyLink':copyInvite();break;
      case 'ldWa':shareWa();break;
    }
  });
  var ov=$('ldOv');
  if(ov){
    ov.addEventListener('close',function(){if(ov.open)return;if(ldPresT){clearInterval(ldPresT);ldPresT=null}leaveRoom()});
    if(window.visualViewport){['resize','scroll'].forEach(function(ev){window.visualViewport.addEventListener(ev,function(){if(ov.open)fitLudoViewport()},{passive:true})})}
  }
  setInterval(function(){if(code)renderPeer();if(ldInvite&&!inviteReady()){ldInviteSeen='';ldInvite=null;hideLdPres()}},1000);
  document.addEventListener('pointerdown',function(){
    var now=Date.now();
    if(busy&&now-busyAt>1200){
      busy=false;
      if(state&&state.pc)PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=state.pc[c][i]});
      layoutAll();render();
    }
    if(rolling&&now-rollAt>1500){rolling=false;render()}
  },true);
  setInterval(function(){
    var now=Date.now();
    if(rolling&&now-rollAt>1800){rolling=false;var el=$('ldDie');if(el)el.classList.remove('rolling');render()}
    if(busy&&now-busyAt>1900){
      busy=false;
      if(state&&state.pc)PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=state.pc[c][i]});
      layoutAll();render();
    }
  },700);
}
function boot(){
  var d=document.createElement('dialog');
  d.className='dn-ov';d.id='ldOv';d.setAttribute('aria-label','لعبة لودو');
  d.innerHTML=HTML;
  document.body.appendChild(d);
  var defs=$('ldDefs');if(defs)defs.innerHTML=boardDefs();
  var bi=$('ldBoardImg');
  if(bi)bi.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 680 680" width="680" height="680">'+boardSvg()+'</svg>');
  var pcs='';
  COLS.forEach(function(c){for(var i=0;i<4;i++)pcs+=pieceHtml(c,i)});
  var lay=$('ldLayer');if(lay)lay.innerHTML=pcs;
  measure();layoutAll();
  window.addEventListener('resize',function(){measure();if(!busy)layoutAll()});
  if(window.ResizeObserver){try{new ResizeObserver(function(){measure();if(!busy)layoutAll()}).observe($('ldWrap'))}catch(e){}}
  var cube=$('ldCube');
  if(cube){
    var fh='';
    for(var f=1;f<=6;f++){
      fh+='<div class="ld-face f'+f+'">';
      for(var q=0;q<9;q++)fh+='<i class="ld-dot'+(PIPS[f].indexOf(q)>=0?' on':'')+'"></i>';
      fh+='</div>';
    }
    cube.innerHTML=fh;
  }
  who=readWho();
  setTimeout(function(){if(who)ensureClient(function(){})},1800);
  loadPick();paintPick();
  myMark=who;myColor=cols[who];
  renderDie(0);layoutAll();
  bind();
  var pb=$('ldPick');
  if(pb)pb.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('.ld-col'):null;
    if(!b)return;
    chooseColor(b.getAttribute('data-c'));
  });
  hideInactive();
  window.__ludoOpen=openOv;
  var hm=/[#&]ludo=([^&\s]+)/.exec(location.hash||'');
  if(hm){
    setTimeout(function(){openOv();startJoin(secretFromInput('ludo='+hm[1]));paintPick()},420);
  }
}

/* ---- debug (only with ?lddebug in the url) ---- */
if(location.search.indexOf('lddebug')>=0){
  window.__ld={
    get:function(){return state},
    solo:function(l){startSolo(l||'easy')},
    set:function(s){mode=s.__mode||mode||'solo';myMark=who;myColor=cols[who];state=s;delete state.__mode;PLAY.forEach(function(c){for(var i=0;i<4;i++)disp[c][i]=s.pc[c][i]});layoutAll();render()},
    roll:doRoll,move:doMove,ai:aiTurn,code:function(){return code},secret:function(){return secret},url:function(){return inviteUrl()},
    celebrate:function(){celebrate()},xy:function(c,p,i){return centerOf(c,i===undefined?0:i,p)},my:function(){return myColor},absOf:function(c,p){return absIdx(c,p)},yard:function(c,i){return yardC(c,i)},disp:function(){return disp},busy:function(){return busy},pool:function(){return sfxPool}
  };
}
var sfxUnlocked=false,sfxWarm=false;
function firstGesture(e){
  if(!sfxWarm){sfxWarm=true;try{sfxPrime()}catch(err){}}
  if(sfxUnlocked)return;
  var t=e&&e.target;
  if(t&&t.closest&&t.closest('#ldPick'))return;   /* picking a colour stays silent */
  sfxUnlocked=true;
}
['pointerdown','touchstart','click','keydown'].forEach(function(ev){
  document.addEventListener(ev,firstGesture,{capture:true,passive:true});
});
try{sfxInit()}catch(e){}
if(document.body)boot();
else document.addEventListener('DOMContentLoaded',boot);
})();
