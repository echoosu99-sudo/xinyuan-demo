import MyGroupClaims from './MyGroupClaims';
import WeekCalendar,{dateKey} from './WeekCalendar';
import{exactWindow}from'./scheduleRules';
import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, ChevronRight, Clock3, Inbox, Plus, Save, ShieldCheck, UserRound, X } from 'lucide-react';
import { specialties } from './specialties';

const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const timeOptions = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00'];
const dateLabel = date => { if (!date) return ''; const d = new Date(`${date}T12:00:00`); return `${d.getMonth()+1}月${d.getDate()}日`; };

export default function CounselorPortal({ counselorId, setCounselorId, counselors, setCounselors, invitations, setInvitations, appointments, notify, onReply }) {
  const [weekOffset,setWeekOffset]=useState(0);const weekStart=new Date('2026-12-07T12:00:00');weekStart.setDate(weekStart.getDate()+weekOffset*7);const weekEnd=new Date(weekStart);weekEnd.setDate(weekEnd.getDate()+6);
  const [tab, setTab] = useState('服务邀约');
  const [activeInvite, setActiveInvite] = useState(null);
  const [replySlot, setReplySlot] = useState('');
  const [newDay, setNewDay] = useState('1');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('12:00');
  const [profileDraft, setProfileDraft] = useState(null);
  const counselor = counselors.find(c => c.id === counselorId) || counselors[0];
  const mine = invitations.filter(i => i.counselorId === counselor?.id);
  const myGroupClaims=appointments.flatMap(a=>(a.groupClaims||[]).filter(c=>c.counselorId===counselor?.id).map(c=>{const post=a.groupPosts?.at(-1);const status=a.status==='已取消'?'已取消':a.status==='已确认'?(c.status==='已选定'?'已选定':'未选定'):'待确认';return{id:a.id+':'+c.id,appointmentId:a.id,code:post?.fields?.includes('code')?a.shortId:'脱敏预约',summary:post?.summary||'',claimedSlot:c.date+' '+c.start+'–'+c.end,status,finalSlot:status==='已选定'?a.confirmedTime||'请联系工作人员核对':''}}));
  const invite = mine.find(i => i.id === activeInvite);
  const confirmed = appointments.filter(a => a.status === '已确认' && (a.confirmedCounselor === counselor?.id || a.counselor === `咨询师 ${counselor?.id}`));
  const profile = profileDraft || counselor || {};
  const updateCounselor = updater => setCounselors(prev => prev.map(c => c.id === counselor.id ? updater(c) : c));

  const reply = status => {
    const current = appointments.find(a => a.id === invite?.appointmentId);
    if (!invite || invite.status !== '待回复' || !current || ['已确认','已取消'].includes(current.status) || (status === '愿意承接' && !replySlot)) {
      notify('邀约当前不可回复，请返回列表核对'); return;
    }
    setInvitations(prev => prev.map(i => i.id === invite.id ? { ...i, status, slot: status === '愿意承接' ? replySlot : '' } : i));
    onReply?.(invite.appointmentId, counselor.id, status);
    setActiveInvite(null); setReplySlot('');
    notify('承接意向已提交，等待工作人员确认');
  };

  const addAvailability = () => {
    if ((counselor.weeklyAvailability||[]).some(w=>Number(w.day)===Number(newDay)&&w.start<newEnd&&w.end>newStart)){notify('与已有参考时段重叠，请先删除或调整原时段');return;}
    if (newEnd <= newStart) { notify('结束时间必须晚于开始时间'); return; }
    updateCounselor(c => {
      const next = [...(c.weeklyAvailability || []), { day: Number(newDay), start: newStart, end: newEnd }].sort((a,b) => a.day-b.day || a.start.localeCompare(b.start));
      return { ...c, weeklyAvailability: next, availability: next.map(x => `${days[x.day]} ${x.start}–${x.end}`).join('、'), updated: '刚刚' };
    });
    notify('每周参考可用时间已更新，工作人员端将同步显示');
  };
  const removeAvailability = index => updateCounselor(c => {
    const next = (c.weeklyAvailability || []).filter((_,i) => i !== index);
    return { ...c, weeklyAvailability: next, availability: next.map(x => `${days[x.day]} ${x.start}–${x.end}`).join('、'), updated: '刚刚' };
  });

  const saveProfile = () => {
    if (!profileDraft) return;
    updateCounselor(c => {
      const changedCredential = ['credentialName','credentialLevel','credentialIssuer'].some(k => profileDraft[k] !== c[k]);
      return { ...c, ...profileDraft, format: (profileDraft.formats || c.formats || []).join(' / '), credentialVerification: changedCredential ? '待机构核验' : c.credentialVerification, updated: '刚刚' };
    });
    setProfileDraft(null);
    notify('个人资料已更新；资质相关变更已标记为待机构核验');
  };

  const toggleArray = (key, value) => setProfileDraft(prev => {
    const base = prev || counselor;
    const arr = base[key] || [];
    return { ...base, [key]: arr.includes(value) ? arr.filter(x => x !== value) : [...arr, value] };
  });

  const calendarEvents={};for(let n=0;n<7;n++){const d=new Date(weekStart);d.setDate(d.getDate()+n);const key=dateKey(d);calendarEvents[key]=[];for(const [i,w]of(counselor.weeklyAvailability||[]).entries()){if(Number(w.day)===d.getDay())calendarEvents[key].push({id:'available-'+i,type:'availability',start:w.start,end:w.end,title:'参考可用',subtitle:counselor.id,availabilityIndex:i});}for(const a of confirmed){const w=a.confirmedWindow||exactWindow(a.confirmedTime);if(w?.date===key)calendarEvents[key].push({id:a.id,type:'confirmed',start:w.start,end:w.end,title:a.shortId+' · 已确认',subtitle:counselor.id});}for(const c of myGroupClaims.filter(c=>c.status==='待确认')){const w=exactWindow(c.claimedSlot);if(w?.date===key)calendarEvents[key].push({id:c.id,type:'pending',start:w.start,end:w.end,title:c.code+' · 认领待确认',subtitle:'本人微信群认领'});}for(const i of mine.filter(i=>i.status==='愿意承接')){const w=exactWindow(i.slot);if(w?.date===key&&!['已取消','已确认'].includes(appointments.find(a=>a.id===i.appointmentId)?.status))calendarEvents[key].push({id:i.id,type:'pending',start:w.start,end:w.end,title:i.card.code+' · 待确认',subtitle:'等待工作人员确认'});}}
  return <main className="main-content counselor-portal">
    <div className="cp-heading"><div><div className="eyebrow">COUNSELOR WORKSPACE</div><h1>咨询师工作台</h1><p>管理服务邀约、每周参考可用时间和个人专业档案。</p></div><label className="cp-switcher">当前账号<select value={counselor?.id || ''} onChange={e => { setCounselorId(e.target.value); setActiveInvite(null); setProfileDraft(null); }}>
      {counselors.map(c => <option key={c.id} value={c.id}>咨询师 {c.id}</option>)}
    </select></label></div>
    <nav className="cp-tabs"><button className={tab==='服务邀约'?'active':''} onClick={()=>{setTab('服务邀约');setActiveInvite(null)}}><Inbox size={16}/>服务邀约 <span>{mine.length+myGroupClaims.length}</span></button><button className={tab==='我的日历'?'active':''} onClick={()=>setTab('我的日历')}><CalendarDays size={16}/>我的日历</button><button className={tab==='个人主页'?'active':''} onClick={()=>{setTab('个人主页');setProfileDraft(null)}}><UserRound size={16}/>个人主页</button></nav>

    {tab === '服务邀约' && <section className="cp-content">
      {invite ? <div className="panel cp-invite-detail"><button className="cp-back" onClick={()=>{setActiveInvite(null);setReplySlot('')}}>← 返回邀约列表</button><div className="cp-invite-title"><div><span className="eyebrow">SERVICE INVITATION</span><h2>{invite.card.code}</h2></div><span className={`cp-status ${invite.status==='待回复'?'pending':invite.status==='愿意承接'?'accepted':'closed'}`}>{invite.status}</span></div><p className="cp-redacted-note"><ShieldCheck size={15}/>仅展示机构发送的脱敏服务摘要，不包含家庭姓名、电话或内部评估记录。</p><div className="cp-invite-facts"><div><small>服务对象年龄段</small><strong>{invite.card.age}</strong></div><div><small>已核实需求类别</small><strong>{invite.card.need}</strong></div><div><small>服务形式</small><strong>{invite.card.format}</strong></div></div><h3>家庭可接受时间</h3><div className="cp-time-options">{(invite.card.options||[]).map(x=><button key={x} className={replySlot===x?'selected':''} disabled={invite.status!=='待回复'} onClick={()=>setReplySlot(x)}>{x}</button>)}</div>{invite.status==='待回复' && <div className="cp-actions"><button className="cp-primary" disabled={!replySlot} onClick={()=>reply('愿意承接')}>确认可承接</button><button className="cp-secondary" onClick={()=>reply('暂无法承接')}>暂无法承接</button></div>}{invite.slot && <div className="cp-replied">已反馈可承接时间：{invite.slot}</div>}</div> : <>
        <div className="cp-summary"><div><strong>{mine.filter(i=>i.status==='待回复').length}</strong><span>待回复邀约</span></div><div><strong>{mine.filter(i=>i.status==='愿意承接').length+myGroupClaims.filter(c=>c.status==='待确认').length}</strong><span>已反馈可承接</span></div><div><strong>{mine.filter(i=>i.status==='已选定').length+myGroupClaims.filter(c=>c.status==='已选定').length}</strong><span>已被选定</span></div></div>
        <MyGroupClaims key={counselor.id} records={myGroupClaims}/><section className="panel cp-invite-list"><div className="cp-section-heading"><div><h2>收到的服务邀约</h2><p>查看脱敏需求，反馈是否愿意承接以及可用时间。</p></div></div>
          {mine.length ? mine.slice().reverse().map(i=><button className="cp-invite-row" key={i.id} onClick={()=>{setActiveInvite(i.id);setReplySlot(i.slot||'')}}><div className="cp-invite-icon"><Inbox size={18}/></div><div className="cp-invite-row-main"><strong>{i.card.code} · {i.card.need || '服务需求待确认'}</strong><span>{i.card.age} · {i.card.format}</span><small>{(i.card.options||[]).join('；') || '请工作人员补充时间范围'}</small></div><span className={`cp-status ${i.status==='待回复'?'pending':i.status==='愿意承接'?'accepted':'closed'}`}>{i.status}</span><ChevronRight size={17}/></button>) : <div className="cp-empty">{myGroupClaims.length?'暂无需要重复回复的站内邀约；本人微信群认领记录见上方。':'目前没有新的服务邀约或已登记的本人微信群认领。'}</div>}
        </section>
      </>}
    </section>}

    {tab === '我的日历' && <section className="cp-content cp-calendar-content">
      <div className="cp-calendar-intro"><div><h2>我的日历</h2><p>每周参考可用时间与本周实际服务安排放在同一张日历中维护。</p></div><span className="cp-calendar-note"><Clock3 size={14}/>可用时间不等于已承接</span></div>
      <section className="panel cp-availability-panel">
        <div className="cp-calendar-week-head"><button className="cp-secondary" onClick={()=>setWeekOffset(x=>x-1)}>上一周</button><strong>{weekStart.getFullYear()} 年 {weekStart.getMonth()+1} 月 {weekStart.getDate()} 日 – {weekEnd.getMonth()+1} 月 {weekEnd.getDate()} 日</strong><button className="cp-secondary" onClick={()=>setWeekOffset(x=>x+1)}>下一周</button><span>每周参考时间会重复显示；具体预约以邀约及最终确认结果为准。</span></div>
        <WeekCalendar wide week={weekStart} events={calendarEvents} onEvent={e=>{if(e.type==='availability'){if(window.confirm('删除这一每周参考可用时段？'))removeAvailability(e.availabilityIndex)}else{notify(e.title+' · '+e.start+'–'+e.end)}}}/><div className="cp-section-heading cp-add-heading"><div><h3>更新每周参考时间</h3><p>新增或删除时段会同步更新工作人员端咨询师资源档案。</p></div></div>
        <div className="cp-add-availability"><label>星期<select value={newDay} onChange={e=>setNewDay(e.target.value)}>{days.map((d,i)=><option value={i} key={d}>{d}</option>)}</select></label><label>开始<select value={newStart} onChange={e=>setNewStart(e.target.value)}>{timeOptions.map(t=><option key={t}>{t}</option>)}</select></label><label>结束<select value={newEnd} onChange={e=>setNewEnd(e.target.value)}>{timeOptions.map(t=><option key={t}>{t}</option>)}</select></label><button className="cp-primary" onClick={addAvailability}><Plus size={15}/>添加时段</button></div>
      </section>
    </section>}
    {tab === '个人主页' && <section className="cp-content cp-profile-content">
      <div className="cp-profile-heading"><div className="cp-avatar">{counselor.id}</div><div><h2>咨询师 {counselor.id}</h2><p>个人资料与专业服务档案</p><span className="cp-status accepted">工作人员端同步展示</span></div></div>
      <section className="panel cp-profile-form"><div className="cp-section-heading"><div><h3>基本介绍</h3><p>此处修改会同步更新工作人员端咨询师资源档案。</p></div></div>
        <label>专业介绍<textarea rows="3" value={profile.introduction || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,introduction:e.target.value}))} placeholder="介绍专业背景与服务经验，不填写个案信息"/></label>
        <div className="cp-form-grid"><label>资质名称<input value={profile.credentialName || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,credentialName:e.target.value}))}/></label><label>登记等级<input value={profile.credentialLevel || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,credentialLevel:e.target.value}))}/></label><label>资料来源 / 颁发机构<input value={profile.credentialIssuer || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,credentialIssuer:e.target.value}))}/></label><label>一线服务经验（年）<input type="number" min="0" value={profile.frontlineYears ?? ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,frontlineYears:Number(e.target.value)}))}/></label><label>青少年服务经验（年）<input type="number" min="0" value={profile.youthYears ?? ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,youthYears:Number(e.target.value)}))}/></label><label>持续学习记录<input value={profile.learning || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,learning:e.target.value}))}/></label><label>专业督导情况<input value={profile.supervision || ''} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,supervision:e.target.value}))}/></label></div>
        <div className="cp-profile-group"><strong>专业领域标签</strong><p>选择自己登记的服务领域；涉及专业边界的标签由机构审核后用于匹配。</p><div className="cp-specialty-options">{specialties.map(s=><label key={s.id}><input type="checkbox" checked={(profile.specialtyIds || []).includes(s.id)} onChange={()=>toggleArray('specialtyIds',s.id)}/><span>{s.label}{s.review&&<small>需机构核实</small>}</span></label>)}</div></div>
        <div className="cp-profile-group"><strong>服务对象范围</strong><div className="cp-check-row">{['6–11岁','12–15岁','16–18岁'].map(v=><label key={v}><input type="checkbox" checked={(profile.ageGroups||[]).includes(v)} onChange={()=>toggleArray('ageGroups',v)}/>{v}</label>)}</div></div>
        <div className="cp-profile-group"><strong>服务形式</strong><div className="cp-check-row">{['线下','线上'].map(v=><label key={v}><input type="checkbox" checked={(profile.formats||[]).includes(v)} onChange={()=>toggleArray('formats',v)}/>{v}</label>)}</div></div>
        <div className="cp-profile-group cp-accepting"><label><input type="checkbox" checked={profile.accepting !== false} onChange={e=>setProfileDraft(prev=>({...counselor,...prev,accepting:e.target.checked}))}/><span><strong>目前接受新的服务邀约</strong><small>关闭后，工作人员的候选筛选会显示暂停承接。</small></span></label></div>
        <div className="cp-profile-actions"><span><ShieldCheck size={14}/>修改资质信息后将自动进入待机构核验状态。</span><button className="cp-primary" onClick={saveProfile}><Save size={15}/>保存个人主页</button></div>
      </section>
    </section>}
  </main>;
}

