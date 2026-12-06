import React, {useState,useEffect,useRef} from 'react';
const mins=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
export const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// Summaries keep the original records, including their individual time ranges.
export function summarizeEvents(events){
 const fixed=events.filter(e=>!['availability','invite'].includes(e.type));
 const buckets=new Map();
 for(const e of events.filter(e=>['availability','invite'].includes(e.type))){const key=e.type==='invite'?`invite:${e.appointmentId}`:'availability';if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(e)}
 for(const rows of buckets.values()){
  const groups=[];
  for(const row of [...rows].sort((a,b)=>mins(a.start)-mins(b.start))){let group=groups.at(-1);if(!group||mins(row.start)>=Math.max(...group.map(e=>mins(e.end)))){group=[];groups.push(group)}group.push(row)}
  for(const items of groups){const first=items[0],count=new Set(items.map(e=>e.counselorId)).size;fixed.push({...first,id:'summary-'+first.id,start:items.reduce((v,e)=>e.start<v?e.start:v,first.start),end:items.reduce((v,e)=>e.end>v?e.end:v,first.end),title:first.type==='availability'?`${count} 位咨询师参考可用`:`${count} 位愿意承接 · 待确认`,subtitle:first.type==='invite'?first.appointmentCode||first.title.split(' ')[0]:'点击查看人员与实际时间',items})}
 }
 return fixed;
}
export default function WeekCalendar({week,events,onEvent,start=480,end=1200,overview=false,wide=false}){
 const[view,setView]=useState('week'),[day,setDay]=useState(0),[kind,setKind]=useState('all'),[detail,setDetail]=useState(null);
 const calendarRef=useRef(null);const [fitHeight,setFitHeight]=useState(null);
 useEffect(()=>{if(!wide)return;const resize=()=>{const body=calendarRef.current?.querySelector('.sp-cal-body');setFitHeight(window.innerWidth>=1000&&body?Math.max(220,window.innerHeight-body.getBoundingClientRect().top-82):null)};resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[wide,view,start,end]);
 const all=Array.from({length:7},(_,i)=>{const d=new Date(week);d.setDate(d.getDate()+i);return d});
 const shown=view==='day'?[all[day]]:all,hours=Math.ceil((end-start)/60),hourHeight=fitHeight?fitHeight/hours:(overview?240:96),height=hours*hourHeight;
 const priority={confirmed:0,family:1,invite:2,pending:2,availability:3};
 return <div ref={calendarRef} className={'sp-calendar '+(wide?'sp-wide-calendar':'')+(overview?' sp-overview':'')} style={{'--hour-height':hourHeight+'px'}}>
  <div className="sp-cal-tools"><div className="sp-view"><button className={view==='day'?'selected':''} onClick={()=>setView('day')}>日</button><button className={view==='week'?'selected':''} onClick={()=>setView('week')}>周</button></div>{view==='day'&&<select aria-label="选择显示日期" value={day} onChange={e=>setDay(+e.target.value)}>{all.map((d,i)=><option value={i} key={i}>{dateKey(d)}</option>)}</select>}<label>显示状态 <select aria-label="日历显示状态" value={kind} onChange={e=>{setKind(e.target.value);setDetail(null)}}><option value="all">全部状态</option><option value="availability">参考可用</option><option value="confirmed">已确认安排</option><option value="pending">意向待确认</option><option value="family">家庭可约</option></select></label><span>色彩：按状态</span></div>
  <div className="sp-cal-scroll"><div className={'sp-cal-grid '+(view==='day'?'single':'')} style={{'--days':shown.length}}><div className="sp-cal-head"><div>时间</div>{shown.map(d=><button key={dateKey(d)} onClick={()=>{setDay(all.findIndex(x=>dateKey(x)===dateKey(d)));setView('day')}}><span>{['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}</span><strong>{d.getMonth()+1}/{d.getDate()}</strong></button>)}</div>
  <div className="sp-cal-body"><div className="sp-cal-axis">{Array.from({length:hours},(_,i)=><span style={{height:hourHeight}} key={i}>{String(Math.floor((start+i*60)/60)).padStart(2,'0')}:00</span>)}</div>{shown.map(d=>{
   const filtered=(events[dateKey(d)]||[]).filter(e=>(kind==='all'||(kind==='pending'?['pending','invite'].includes(e.type):e.type===kind))&&mins(e.end)>start&&mins(e.start)<end);
   const rows=(overview?summarizeEvents(filtered):filtered).sort((a,b)=>mins(a.start)-mins(b.start)||(priority[a.type]-priority[b.type]));
      const positions=new Map();
   if(overview&&fitHeight){
    const clusters=[];
    for(const row of rows){let cluster=clusters.at(-1);if(!cluster||mins(row.start)>=cluster.end){cluster={start:mins(row.start),end:mins(row.end),rows:[]};clusters.push(cluster)}cluster.rows.push(row);cluster.end=Math.max(cluster.end,mins(row.end))}
    for(const cluster of clusters){const top=(Math.max(start,cluster.start)-start)/60*hourHeight;const space=(Math.min(end,cluster.end)-Math.max(start,cluster.start))/60*hourHeight;const ordered=cluster.rows.sort((a,b)=>priority[a.type]-priority[b.type]||mins(a.start)-mins(b.start));const slot=space/ordered.length;ordered.forEach((e,i)=>positions.set(e.id,{top:top+i*slot,height:Math.max(16,Math.min(58,slot-2))}))}
   }
   let lastBottom=-1;
   return <div className="sp-cal-track" data-date={dateKey(d)} style={{height}} key={dateKey(d)}>{Array.from({length:hours*2},(_,i)=><i key={i} className={i%2?'half':''} style={{top:i*hourHeight/2}}/>)}{rows.map(e=>{
    const actualTop=(Math.max(start,mins(e.start))-start)/60*hourHeight;
    const top=positions.get(e.id)?.top??(overview?Math.max(actualTop,lastBottom+3):actualTop);
    const cardHeight=positions.get(e.id)?.height??(overview?54:Math.max(30,(Math.min(end,mins(e.end))-Math.max(start,mins(e.start)))/60*hourHeight-3));
    lastBottom=top+cardHeight;
    return <button key={e.id} className={'sp-event '+e.type+(e.items?' sp-summary':'')+(overview&&fitHeight&&cardHeight<36?' sp-compact-event':'')} data-appointment={e.appointmentId} title={`${e.title} · ${e.start}–${e.end} · ${e.subtitle||''}`} style={{top,height:cardHeight,left:0,width:'100%',zIndex:overview?2:e.type==='availability'?1:3}} onClick={()=>{if(e.items)setDetail({...e,date:dateKey(d)});else onEvent?.(e)}}><strong>{e.start}–{e.end}</strong><span>{overview&&fitHeight&&cardHeight<36?e.title.replace(/ /g,''):e.title}</span><small>{e.subtitle}</small></button>
   })}</div>
  })}</div></div></div>
  <div className="sp-cal-legend"><span className="available">参考可用</span><span className="booked">已确认安排</span><span className="waiting">意向待确认</span><span className="family">家庭可约</span>{overview&&<small>汇总按开始时间排列；实际起止时间见卡片与明细。点击汇总查看实际起止时间。</small>}</div>
  {detail&&<aside className="sp-summary-drawer" role="dialog" aria-label="时段汇总明细"><header><div><small>{detail.date}</small><h2>{detail.title}</h2></div><button aria-label="关闭时段明细" onClick={()=>setDetail(null)}>×</button></header><p>以下为每位咨询师的实际起止时间。参考可用不代表已确认承接。</p>{detail.items.map(e=><article key={e.id}><strong>咨询师 {e.counselorId}</strong><b>{e.start}–{e.end}</b><span>{e.type==='availability'?'每周参考可用':`${e.appointmentCode||e.title} · 愿意承接，待工作人员确认`}</span>{e.appointmentId&&<button onClick={()=>{setDetail(null);onEvent?.(e)}}>查看预约协调</button>}</article>)}</aside>}
 </div>
}
