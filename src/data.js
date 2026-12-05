export const counselors=[{id:'A',age:[13,17],topic:'学业适应',slots:['14:00–15:00'],authorized:true},{id:'B',age:[13,18],topic:'青少年适应',slots:['15:00–16:00'],authorized:true},{id:'C',age:[13,17],topic:'青少年支持',slots:null,authorized:true}];
export const seed=()=>['A-014','A-015'].map(id=>({id,age:'13–15 岁',topic:'学业适应',day:id==='A-014'?'2026-12-19（周六）':'2026-12-12（周六）',window:'14:00–16:00',verified:[false,false,false],status:'待核实',feedback:'未生成',invites:[],arrangement:null,receipt:null,updated:'2026-12-05 10:00',history:[]}));
export function matches(r,c){return c.authorized&&c.age[0]<=13&&c.age[1]>=15&&c.slots?.length>0;}
export const stamp=()=>new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});
// Confirmed arrangements are authoritative, including manual confirmations
// saved before an invitation existed. Do not manufacture an invitation in storage.
export function counselorRecords(records,person){return records.flatMap(r=>{
  const own=r.invites.filter(i=>i.who===person);
  if(r.arrangement?.who===person){
    return [{r,i:{...own[0],who:person,status:'已选定',slot:r.arrangement.slot}}];
  }
  return own.map(i=>({r,i}));
});}
export function load(){try{const x=JSON.parse(localStorage.getItem('care-demo-v1'));return Array.isArray(x)&&x.length===2?x.map(r=>({owner:'未分配',contacts:[],shortlist:[],shortlistReason:'',...r})):seed();}catch{return seed();}}

