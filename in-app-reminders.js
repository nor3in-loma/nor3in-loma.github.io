(function(){
  'use strict';
  var fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  var labels={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
  var root, note, sig='';
  function get(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(_){return null;}}
  function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
  function who(){var s=get('nlSess');return s&&(s.who==='X'||s.who==='O')?s.who:null;}
  function clock(){var p={};fmt.formatToParts(new Date()).forEach(function(x){p[x.type]=x.value;});return {day:p.year+'-'+p.month+'-'+p.day,minute:+p.hour*60 + +p.minute};}
  function minutes(t){var p=String(t||'').match(/^([01]\d|2[0-3]):([0-5]\d)$/);return p?+p[1]*60 + +p[2]:null;}
  function action(id){
    if(id==='am'||id==='pm'){if(window.nlOpenAdhkar)window.nlOpenAdhkar(id==='am'?'m':'e');else document.getElementById('adhkarBtn').click();}
    else if(id==='wird')document.getElementById('wirdBtn').click();
    else {var b=document.getElementById('prMore'); if(b&&b.getAttribute('aria-expanded')!=='true') b.click();var pr=document.getElementById('prCard');if(pr)pr.scrollIntoView({block:'center'});}
  }
  function render(){
    var current=document.getElementById('appReminderList');
    var shell=document.getElementById('appReminderCard');note=document.getElementById('appReminderNote');
    if(!current||!shell||!note)return;
    if(current!==root){root=current;sig='';}
    var a=who(), now=clock(), available=!!a;shell.hidden=!available;
    if(!available)return;
    var saved=get(a==='X'?'prCal_v4_assiut':'prCal_v4_menoufia');var times=saved&&saved.days&&saved.days[now.day]&&saved.days[now.day].t;
    var stored=get('nlAppReminders_v1_'+a);var hidden=stored&&stored.day===now.day?stored.keys:[]; if(!Array.isArray(hidden))hidden=[];
    var schedule=[['am','أذكار الصباح','07:00'],['wird','ورد القرآن','09:00'],['pm','أذكار المساء','17:00']];
    if(times){Object.keys(labels).forEach(function(p){if(minutes(times[p])!==null)schedule.push([p,'صلاة '+labels[p],times[p]]);});}
    var due=schedule.filter(function(v){var d=now.minute-minutes(v[2]);return d>=0&&!hidden.includes(v[0])&&(!labels[v[0]]||d<=15);}).sort(function(x,y){return minutes(y[2])-minutes(x[2]);});
    var next=schedule.filter(function(v){return minutes(v[2])>now.minute;}).sort(function(x,y){return minutes(x[2])-minutes(y[2]);})[0];
    var hint=times?'':(navigator.onLine?'مواقيت الصلاة بتتحمّل لما النت يبقى متاح.':'مواقيت الصلاة محتاجة تتفتح بالنت الأول عشان تتحفظ.');
    var stamp=JSON.stringify([a,now.day,due,next,hint]);if(stamp===sig)return;sig=stamp;root.textContent='';
    function node(tag,text,cls){var n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
    if(!due.length)root.appendChild(node('p',next?'مفيش تذكير دلوقتي. الجاي: '+next[1]+' · '+next[2]:'مفيش تذكيرات تانية دلوقتي.','nl-rm-empty'));
    due.forEach(function(v){var row=node('div','','nl-rm-row'), info=node('div','','nl-rm-info');info.append(node('strong',v[1]),node('span',v[2]+' بتوقيت القاهرة'));var open=node('button',labels[v[0]]?'المواقيت':'افتح','nl-rm-open');open.type='button';open.onclick=function(){action(v[0]);};var hide=node('button','×','nl-rm-hide');hide.type='button';hide.setAttribute('aria-label','اخفِ تذكير '+v[1]+' اليوم');hide.onclick=function(){if(who()!==a)return;hidden.push(v[0]);put('nlAppReminders_v1_'+a,{day:now.day,keys:hidden});render();};row.append(info,open,hide);root.appendChild(row);});
    note.hidden=!hint;note.textContent=hint;
  }
  render();var count=0,boot=setInterval(function(){render();if((root&&root.childNodes.length)||++count===20)clearInterval(boot);},350);setInterval(function(){if(!document.hidden)render();},15000);document.addEventListener('visibilitychange',render);window.addEventListener('pageshow',render);window.addEventListener('online',render);window.addEventListener('offline',render);window.addEventListener('storage',render);
})();
