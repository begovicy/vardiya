(function(root){
'use strict';
const roles=['general','lead'];
function validate(s){
 if(!s||!Array.isArray(s.staff)||s.staff.length>24||!Array.isArray(s.shifts)||s.shifts.length!==14)throw Error('Invalid workspace');
 const ids=new Set();
 for(const p of s.staff){if(!p||typeof p.id!=='string'||!/^P[0-9]{1,6}$/.test(p.id)||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>60||/[\u0000-\u001f\u007f]/.test(p.name)||!roles.includes(p.role)||!Number.isInteger(p.cap)||p.cap<0||p.cap>7||!Array.isArray(p.available)||p.available.length!==14||p.available.some(x=>typeof x!=='boolean'))throw Error('Invalid worker');ids.add(p.id)}
 for(const q of s.shifts)if(!q||!Number.isInteger(q.general)||!Number.isInteger(q.lead)||q.general<0||q.lead<0||q.general+q.lead>24)throw Error('Invalid demand');return s;
}
function solve(state){
 const s=validate(state),g=[],node=()=>{g.push([]);return g.length-1},source=node(),sink=node(),people=s.staff.map(node),pd=s.staff.map(()=>Array.from({length:7},node)),slots=[];
 function edge(u,v,cap,cost){const a={to:v,rev:g[v].length,cap,cost},b={to:u,rev:g[u].length,cap:0,cost:-cost};g[u].push(a);g[v].push(b);return a}
 for(let i=0;i<s.staff.length;i++){for(let k=0;k<s.staff[i].cap;k++)edge(people[i],sink,1,2*k+1);for(let d=0;d<7;d++)edge(pd[i][d],people[i],1,0)}
 for(let j=0;j<14;j++)for(const role of roles){const demand=s.shifts[j][role];if(!demand)continue;const u=node(),refs=[];edge(source,u,demand,0);s.staff.forEach((p,i)=>{if(p.available[j]&&(role==='general'||p.role==='lead'))refs.push({i,e:edge(u,pd[i][Math.floor(j/2)],1,0)})});slots.push({j,role,demand,refs})}
 let flow=0,cost=0;
 while(true){const dist=Array(g.length).fill(Infinity),prev=Array(g.length).fill(null);dist[source]=0;
  for(let k=0;k<g.length-1;k++){let changed=false;for(let u=0;u<g.length;u++)if(Number.isFinite(dist[u]))for(let z=0;z<g[u].length;z++){const e=g[u][z];if(e.cap>0&&dist[e.to]>dist[u]+e.cost){dist[e.to]=dist[u]+e.cost;prev[e.to]=[u,z];changed=true}}if(!changed)break}
  if(!prev[sink])break;for(let v=sink;v!==source;){const [u,z]=prev[v],e=g[u][z];e.cap--;g[v][e.rev].cap++;v=u}flow++;cost+=dist[sink];
 }
 const loads=Object.fromEntries(s.staff.map(p=>[p.id,0])),coverage=Array.from({length:14},()=>({general:[],lead:[],missing:0}));let required=0;
 for(const slot of slots){required+=slot.demand;for(const {i,e} of slot.refs)if(e.cap===0){const id=s.staff[i].id;coverage[slot.j][slot.role].push(id);loads[id]++}coverage[slot.j].missing+=slot.demand-coverage[slot.j][slot.role].length}
 return {coverage,loads,filled:flow,required,missing:required-flow,cost};
}
function demo(){return {staff:['Deniz','Ece','Arda','Selin','Mert','Duru','Can','Elif'].map((name,i)=>({id:'P'+(i+1),name,role:i<3?'lead':'general',cap:i<3?5:4,available:Array.from({length:14},(_,j)=>(i+j)%11!==0)})),shifts:Array.from({length:14},(_,j)=>({general:j%2?1:2,lead:1}))}}
function csv(s,r){const quote=v=>{let t=String(v);if(/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'};const rows=[['Day','Shift','Role','Worker']];for(let j=0;j<14;j++)for(const role of roles)for(const id of r.coverage[j][role])rows.push([Math.floor(j/2)+1,j%2?'PM':'AM',role,s.staff.find(p=>p.id===id).name]);return '\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\r\n')}
const api={validate,solve,demo,csv};if(typeof module==='object'&&module.exports)module.exports=api;else root.Vardiya=api;
})(globalThis);