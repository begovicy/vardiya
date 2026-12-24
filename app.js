'use strict';
const $=x=>document.getElementById(x),V=Vardiya,KEY='begovic.vardiya.v1',days=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
let state=V.demo(),result=null,seq=9,stored=null,blocked=false;
function el(tag,t,cls){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e}
function say(t){$('status').textContent=t}
try{const raw=localStorage.getItem(KEY);stored=raw;if(raw){state=V.validate(JSON.parse(raw));seq=Math.max(0,...state.staff.map(p=>Number(p.id.slice(1))))+1}}catch{blocked=true;say('Yerel kayıt okunamadı; örnek açıldı.')}
function store(){
 try{
  if(blocked||localStorage.getItem(KEY)!==stored)return false;
  const raw=JSON.stringify(state);localStorage.setItem(KEY,raw);stored=raw;return true;
 }catch{return false}
}
function invalidate(){result=null;const ok=store();renderResult();say(ok?'Plan değişti. Yeniden hesapla.':'Depolama engellendi veya başka sekmede değişti. Yenilemeden JSON yedeği al.')}
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){blocked=true;say('Başka sekmede kayıt değişti. Yenilemeden JSON yedeği al.')}})
function number(value,max,callback,label){const i=el('input');i.type='number';i.min='0';i.max=String(max);i.step='1';i.value=value;i.setAttribute('aria-label',label);i.onchange=()=>{if(Number.isInteger(i.valueAsNumber)&&i.valueAsNumber>=0&&i.valueAsNumber<=max){callback(i.valueAsNumber);invalidate()}else{i.value=value;say('Geçersiz sayı')}};return i}
function render(){
 const week=$('week');week.replaceChildren();
 days.forEach((d,k)=>{const col=el('section',undefined,'day');col.append(el('h3',d));for(let i=0;i<2;i++){const j=k*2+i,q=state.shifts[j],shift=el('div',undefined,'shift');shift.id='shift-'+j;shift.append(el('h4',i?'PM / AKŞAM':'AM / SABAH'));const demand=el('div',undefined,'demand');for(const [key,title] of [['general','Genel'],['lead','Sorumlu']]){const l=el('label',title);l.append(number(q[key],24-q[key==='general'?'lead':'general'],v=>{q[key]=v;render()},d+' '+i+' '+title));demand.append(l)}shift.append(demand,el('div',undefined,'assign'));col.append(shift)}week.append(col)});
 const head=el('tr');for(const t of ['Çalışan','Görev','Haftalık sınır','Atama',...['Pzt','Sal','Car','Per','Cum','Cmt','Paz'].flatMap(d=>[d+' AM',d+' PM']),'İşlem'])head.append(el('th',t));$('thead').replaceChildren(head);
 const tbody=$('staff');tbody.replaceChildren();
 for(const p of state.staff){const tr=el('tr'),name=el('input');name.type='text';name.maxLength=60;name.value=p.name;name.setAttribute('aria-label',p.id+' ad');name.onchange=()=>{if(name.value.trim()&&!/[\u0000-\u001f\u007f]/.test(name.value)){p.name=name.value.trim();invalidate()}else name.value=p.name};
 const role=el('select');role.setAttribute('aria-label',p.name+' görev');for(const [v,t] of [['general','Genel'],['lead','Sorumlu']]){const o=el('option',t);o.value=v;role.append(o)}role.value=p.role;role.onchange=()=>{p.role=role.value;invalidate()};
 for(const control of [name,role,number(p.cap,7,v=>p.cap=v,p.name+' sınır')]){const td=el('td');td.append(control);tr.append(td)}const load=el('td','—','load');load.id='load-'+p.id;tr.append(load);
 p.available.forEach((v,j)=>{const td=el('td'),box=el('input');box.type='checkbox';box.checked=v;box.setAttribute('aria-label',p.name+' '+days[Math.floor(j/2)]+' '+(j%2?'PM':'AM'));box.onchange=()=>{p.available[j]=box.checked;invalidate()};td.append(box);tr.append(td)});
 const td=el('td'),remove=el('button','Sil','remove');remove.onclick=()=>{state.staff=state.staff.filter(x=>x!==p);invalidate();render()};td.append(remove);tr.append(td);tbody.append(tr)}
 renderResult();
}
function renderResult(){
 $('score').textContent=result?(result.required?Math.round(100*result.filled/result.required)+'%':'—'):'—';$('score-bar').setAttribute('width',result&&result.required?280*result.filled/result.required:0);$('score-detail').textContent=result?result.filled+' / '+result.required+' atama · '+result.missing+' açık':'Plan hesaplanmadı';$('export').disabled=!result;
 for(let j=0;j<14;j++){const shift=$('shift-'+j);if(!shift)continue;const a=shift.querySelector('.assign');a.replaceChildren();shift.classList.toggle('gap',!!result?.coverage[j].missing);if(!result)continue;const c=result.coverage[j];for(const role of ['lead','general'])for(const id of c[role])a.append(el('span',state.staff.find(p=>p.id===id).name+(role==='lead'?' · Sorumlu':''),'person '+role));if(c.missing)a.append(el('p',c.missing+' açık görev','gaptext'))}
 for(const p of state.staff){const n=$('load-'+p.id);if(n)n.textContent=result?result.loads[p.id]+' / '+p.cap:'—'}
}
$('solve').onclick=()=>{try{result=V.solve(state);renderResult();say('Maksimum kapsama; toplam karesel iş yükü maliyeti en aza indirildi.')}catch(e){say(e.message)}};
$('add').onclick=()=>{if(state.staff.length>=24||seq>999999){say('Çalışan veya kimlik sınırı');return}state.staff.push({id:'P'+seq++,name:'Yeni çalışan',role:'general',cap:5,available:Array(14).fill(true)});invalidate();render()};
$('demo').onclick=()=>{if(!confirm('Mevcut çalışma alanı örnek veriyle değişsin mi?'))return;state=V.demo();seq=9;invalidate();render()};
function download(data,name,type){const u=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
$('backup').onclick=()=>download(JSON.stringify(state,null,2),'vardiya.json','application/json');
$('export').onclick=()=>{if(result)download(V.csv(state,result),'vardiya.csv','text/csv;charset=utf-8')};
$('restore').onchange=async()=>{const f=$('restore').files[0];try{if(!f)return;if(f.size>200000)throw Error('Dosya boyutu sınırı');const next=V.validate(JSON.parse(await f.text()));if(!confirm('Mevcut çalışma alanı değişsin mi?'))return;state=next;seq=Math.max(0,...state.staff.map(p=>Number(p.id.slice(1))))+1;invalidate();render()}catch(e){say(e.message)}finally{$('restore').value=''}};
render();