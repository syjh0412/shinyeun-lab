/* 학생 진행 기록: 선생님의 기존 구글 시트(data 탭)에 종류 atom(방탈출), atomnote(빈칸 노트)로만 저장 */
(function(){
  if(/[?&]teacher/.test(location.search))return; /* 선생님 미리보기는 기록하지 않음 */
  var API='https://script.google.com/macros/s/AKfycbxbvXQSs2h9tIhctngXsC4tdaWXCe8lGf3iz2iLqOJQBaazbtuyjCnONKZuI2IJFWVUMg/exec';
  function rd(){try{return JSON.parse(localStorage.getItem('atom_me')||'null')}catch(e){return null}}
  var me=rd();if(me&&!(me.cls>=1&&me.cls<=5))me=null;var last={},wait={},timer={};
  var tag=document.createElement('div');
  tag.style.cssText='position:fixed;left:8px;bottom:8px;z-index:98;font:13px sans-serif;background:#fff;color:#333;border:1px solid #bbb;border-radius:999px;padding:4px 10px;cursor:pointer;pointer-events:none';

  var hide;function label(s){tag.textContent=(me?me.cls+'반 '+me.num+'번 '+me.name:'기록 안 함 · 이름 넣기')+(s?' · '+s:'');tag.style.display='';clearTimeout(hide);if(!s||s==='저장됨 ✓')hide=setTimeout(function(){tag.style.display='none'},2500)}
  function send(key){
    if(!me||!wait[key])return;var val=wait[key];delete wait[key];
    fetch(API,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({cls:me.cls,num:me.num,name:me.name,key:key,val:val})})
      .then(function(r){return r.json()}).then(function(r){if(r&&r.error){wait[key]=val;label('저장 안 됨: '+r.error)}else label('저장됨 ✓')})
      .catch(function(){wait[key]=val;label('저장 안 됨(인터넷 확인)')});
  }
  window.atomRec=function(key,val){
    var s=JSON.stringify(val);if(last[key]===s)return;last[key]=s;val.t=Date.now();wait[key]=val;
    clearTimeout(timer[key]);timer[key]=setTimeout(function(){send(key)},1500);
  };
  function ask(){
    if(document.getElementById('atomAsk'))return;
    var d=document.createElement('div');d.id='atomAsk';
    d.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;font:18px sans-serif';
    d.innerHTML='<form style="background:#fff;color:#222;border-radius:16px;padding:22px;width:100%;max-width:340px;display:grid;gap:10px"><b>누구인지 알려 주세요</b><small>반·번호·이름과 활동 진행이 선생님께 전해져요.</small>'
      +'<select name="cls" required style="font:inherit;padding:10px;border:1px solid #bbb;border-radius:8px"><option value="">반 고르기</option>'+[1,2,3,4,5].map(function(n){return '<option value="'+n+'">'+n+'반</option>'}).join('')+'</select>'
      +['num|번호|numeric','name|이름|text'].map(function(x){var a=x.split('|');return '<input name="'+a[0]+'" placeholder="'+a[1]+'" inputmode="'+a[2]+'" required style="font:inherit;padding:10px;border:1px solid #bbb;border-radius:8px">'}).join('')
      +'<button style="font:inherit;padding:11px;border:0;border-radius:8px;background:#ff8fb3;color:#3d1f35">시작하기 🐣</button><button type="button" id="atomSkip" style="font:14px sans-serif;border:0;background:none;color:#666">기록 없이 하기</button></form>';
    document.body.appendChild(d);
    d.addEventListener('keydown',function(e){e.stopPropagation()});
    d.querySelector('#atomSkip').onclick=function(){d.remove()};
    d.querySelector('form').onsubmit=function(e){e.preventDefault();var f=e.target.elements;
      var m={cls:String(parseInt(f.namedItem('cls').value,10)||''),num:String(parseInt(f.namedItem('num').value,10)||''),name:f.namedItem('name').value.trim().slice(0,10)};
      if(!m.cls||!m.num||!m.name)return;me=m;try{localStorage.setItem('atom_me',JSON.stringify(m))}catch(x){}
      d.remove();label();last={};if(window.atomNow)window.atomNow();};
  }
  document.body.appendChild(tag);label();if(!me)ask();else setTimeout(function(){if(window.atomNow)window.atomNow()},300);
  addEventListener('pagehide',function(){Object.keys(wait).forEach(send)});
})();
