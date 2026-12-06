import {hasConflict} from './scheduleRules';
import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, Trash2,
  Users, ArrowUpRight, CheckCircle2, SlidersHorizontal
} from 'lucide-react';
import { StaffInvites } from './Invites';

const pad = n => String(n).padStart(2, '0');
const timeToMin = value => { const [h, m] = (value || '00:00').split(':').map(Number); return h * 60 + m; };
const minToTime = value => `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;
const formatWindow = w => `${w.date} ${w.start}–${w.end}`;
const parseExactWindow = value => {
  const match = (value || '').match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})[–-](\d{2}:\d{2})/);
  return match ? { date: match[1], start: match[2], end: match[3] } : null;
};
const parseLegacy = value => {
  if (!value) return null;
  const exact = parseExactWindow(value);
  if (exact) return exact;
  const match = value.match(/(\d{4}-\d{2}-\d{2})\s*(上午|下午|晚上)/);
  if (!match) return null;
  const ranges = { '上午': ['09:00', '12:00'], '下午': ['14:00', '18:00'], '晚上': ['18:00', '20:00'] };
  return { date: match[1], start: ranges[match[2]][0], end: ranges[match[2]][1] };
};
const windowsFor = a => (a?.preferredWindows?.length ? a.preferredWindows : (a?.preferredSlots || []).map(parseLegacy).filter(Boolean));
const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const startOfWeek = date => { const d = new Date(date); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const addDays = (date, n) => { const d = new Date(date); d.setDate(d.getDate() + n); return d; };
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const prettyDate = d => `${d.getMonth() + 1}月${d.getDate()}日`;
const jsDay = date => new Date(`${date}T12:00:00`).getDay();
const mondayIndex = date => (jsDay(date) + 6) % 7;

function getIntersections(appointment, counselor) {
  const familyWindows = windowsFor(appointment);
  const result = [];
  familyWindows.forEach(w => {
    (counselor.weeklyAvailability || []).filter(b => Number(b.day) === jsDay(w.date)).forEach(b => {
      const start = Math.max(timeToMin(w.start), timeToMin(b.start));
      const end = Math.min(timeToMin(w.end), timeToMin(b.end));
      if (end-start >= 60) result.push({ date: w.date, start: minToTime(start), end: minToTime(end) });
    });
  });
  return result;
}

function assignLanes(events) {
  const lanes = [];
  const sorted = [...events].sort((a, b) => timeToMin(a.start) - timeToMin(b.start) || timeToMin(b.end) - timeToMin(a.end));
  const placed = sorted.map(event => {
    const start = timeToMin(event.start);
    let lane = lanes.findIndex(end => end <= start);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = timeToMin(event.end);
    return { ...event, lane };
  });
  const count = Math.max(1, lanes.length);
  return placed.map(event => ({ ...event, laneCount: count }));
}

export default function TimeManagement({
  appointments, counselors, invitations = [], setInvitations, selectedId,
  onOpenAppointment, onUpdateAppointment, notify
}) {
  const activeAppointments = appointments.filter(a => !['已取消', '已确认'].includes(a.status));
  const selectableAppointments = appointments.filter(a => a.status !== '已取消');
  const firstActive = activeAppointments.find(a => a.id === selectedId) || activeAppointments.find(a => a.candidateShortlist?.length) || activeAppointments[0] || appointments[0];
  const [targetId, setTargetId] = useState(firstActive?.id || '');
  const [counselorFilter, setCounselorFilter] = useState('全部咨询师');
  const [week, setWeek] = useState(() => startOfWeek(new Date('2026-12-07T12:00:00')));
  const [dateValue, setDateValue] = useState('2026-12-07');
  const [timeRange, setTimeRange] = useState('08:00-20:00');
  const [draftWindows, setDraftWindows] = useState([]);
  const [showInvitePanel, setShowInvitePanel] = useState(true);

  const target = appointments.find(a => a.id === targetId) || firstActive;
  const savedWindows = useMemo(() => windowsFor(target), [target]);
  useEffect(() => setDraftWindows(savedWindows.map(w => ({ ...w }))), [target?.id, target?.preferredWindows, target?.preferredSlots]);
  useEffect(() => {
    if (selectedId && appointments.some(a => a.id === selectedId && !['已取消', '已确认'].includes(a.status))) setTargetId(selectedId);
  }, [selectedId]);

  const [rangeStart, rangeEnd] = timeRange.split('-');
  const startMinute = timeToMin(rangeStart);
  const endMinute = timeToMin(rangeEnd);
  const hourCount = Math.max(1, (endMinute - startMinute) / 60);
  const hourHeight = 54;
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const weekLabel = `${prettyDate(week)} – ${prettyDate(addDays(week, 6))}`;

  const updateDraftWindow = (index, patch) => setDraftWindows(prev => prev.map((w, i) => i === index ? { ...w, ...patch } : w));
  const addDraftWindow = () => setDraftWindows(prev => [...prev, { date: savedWindows[0]?.date || iso(week), start: '09:00', end: '12:00' }]);
  const removeDraftWindow = index => setDraftWindows(prev => prev.filter((_, i) => i !== index));
  const saveWindows = () => {
    if (!target) return;
    if (draftWindows.some(w => !w.date || !w.start || !w.end || timeToMin(w.end) <= timeToMin(w.start))) {
      notify?.('请检查日期和时间范围，结束时间必须晚于开始时间');
      return;
    }
    const unique = new Set(draftWindows.map(formatWindow));
    if (unique.size !== draftWindows.length) { notify?.('存在重复时间段，请检查'); return; }
    onUpdateAppointment(target.id, a => ({
      ...a,
      preferredWindows: draftWindows,
      preferredSlots: draftWindows.map(formatWindow),
      preferredDate: draftWindows[0]?.date || '',
      events: [...(a.events || []), { title: '家庭可接受时间已更新', detail: '工作人员根据最新沟通更新了可接受时间范围', time: '刚刚', done: true }],
      logs: [...(a.logs || []), { time: '刚刚', type: '更新家庭可接受时间', result: draftWindows.map(formatWindow).join('；') || '已清空时间偏好' }]
    }));
    notify?.('家庭可接受时间已更新，时间表与交集将同步刷新');
  };

  const eventsByDay = useMemo(() => {
    const map = Object.fromEntries(weekDays.map(d => [iso(d), []]));
    const add = (date, event) => { if (map[date]) map[date].push(event); };
    const visibleCounselors = counselors.filter(c => counselorFilter === '全部咨询师' || c.id === counselorFilter);

    visibleCounselors.forEach(c => {
      if (c.accepting === false) return;
      weekDays.forEach(d => {
        const date = iso(d);
        (c.weeklyAvailability || []).filter(b => Number(b.day) === d.getDay()).forEach((b, i) => {
          add(date, { id: `avail-${c.id}-${date}-${i}`, type: 'availability', counselorId: c.id, start: b.start, end: b.end, title: `${c.id} 可用`, subtitle: '每周参考时间' });
        });
      });
    });

    appointments.forEach(a => {
      if(a.status==='已取消')return;const w = a.confirmedWindow || parseExactWindow(a.confirmedTime);
      if (!w || !map[w.date]) return;
      if (counselorFilter !== '全部咨询师' && a.confirmedCounselor !== counselorFilter) return;
      add(w.date, { id: `appt-${a.id}`, type: a.status === '已确认' ? 'confirmed' : 'pending', appointmentId: a.id, start: w.start, end: w.end, title: `${a.shortId} ${a.status === '已确认' ? '已确认' : '待确认'}`, subtitle: a.confirmedCounselor || a.counselor || '咨询师待定' });
    });

    invitations.filter(i => i.status === '愿意承接' && i.slot).forEach(i => {
      const w = parseExactWindow(i.slot);
      if (!w || !map[w.date]) return;
      if (counselorFilter !== '全部咨询师' && i.counselorId !== counselorFilter) return;
      add(w.date, { id: `invite-${i.id}`, type: 'invite', appointmentId: i.appointmentId, counselorId: i.counselorId, start: w.start, end: w.end, title: `${i.card?.code || '预约'} · 待确认`, subtitle: i.counselorId });
    });

    if (target && !['已确认', '已取消'].includes(target.status)) {
      savedWindows.forEach((w, i) => add(w.date, { id: `family-${target.id}-${i}`, type: 'family', appointmentId: target.id, start: w.start, end: w.end, title: `${target.shortId} 家庭意向`, subtitle: '可接受时间范围' }));
    }

    Object.keys(map).forEach(date => { map[date] = assignLanes(map[date]); });
    return map;
  }, [week, counselors, appointments, invitations, counselorFilter, target?.id, savedWindows]);

  const visibleEvents = eventsByDay;
  const candidates = [...new Set([...(target?.candidateShortlist || []).map(x => x.counselor), ...(target?.matchingRecords || []).map(x => x.counselor)])]
    .map(id => counselors.find(c => c.id === id)).filter(Boolean);
  const inviteRows = invitations.filter(i => i.appointmentId === target?.id);
  const inviteAppointment = target ? { ...target, preferredWindows: draftWindows, preferredSlots: draftWindows.map(formatWindow) } : null;

  const overlaps = (appointment, counselor) => getIntersections(appointment, counselor).map(formatWindow);

  const confirmInvitation = invitation => {
    if (!target || invitation.status !== '愿意承接' || !invitation.slot || ['已取消', '已确认'].includes(target.status)) return;
    const window = parseExactWindow(invitation.slot);
    if (!window) { notify?.('咨询师反馈的时间格式无法识别，请人工核对后再确认'); return; }
    const conflict = hasConflict(appointments,target.id,invitation.counselorId,invitation.slot);
    if (conflict) { notify?.('该咨询师在此时段已有确认预约，请重新协调'); return; }
    onUpdateAppointment(target.id, a => ({
      ...a,
      status: '已确认', publicStatus: '预约已确认', nextAction: '无需处理',
      counselor: `咨询师 ${invitation.counselorId}`, confirmedCounselor: invitation.counselorId,
      confirmedTime: invitation.slot, confirmedWindow: window,
      events: [...(a.events || []), { title: '预约最终确认', detail: `工作人员确认咨询师 ${invitation.counselorId} 及服务时间`, time: '刚刚', done: true }],
      logs: [...(a.logs || []), { time: '刚刚', type: '最终确认', result: `确认咨询师 ${invitation.counselorId}，时间 ${invitation.slot}` }]
    }));
    setInvitations?.(prev => prev.map(i => i.appointmentId === target.id ? { ...i, status: i.id === invitation.id ? '已选定' : '未选定' } : i));
    notify?.('预约已确认，家庭端可以查询最终安排');
  };

  const handleInviteSent = () => {
    if (!target) return;
    onUpdateAppointment(target.id, a => ({
      ...a,
      preferredWindows: draftWindows,
      preferredSlots: draftWindows.map(formatWindow),
      preferredDate: draftWindows[0]?.date || '',
      status: a.status === '待人工匹配' ? '咨询师协调中' : a.status,
      publicStatus: a.status === '待人工匹配' ? '正在协调服务安排' : a.publicStatus,
      nextAction: '等待受邀咨询师回复实际可接时段',
      events: [...(a.events || []), { title: '已向咨询师发送邀约', detail: '工作人员发送脱敏服务邀约，等待咨询师反馈', time: '刚刚', done: true }],
      logs: [...(a.logs || []), { time: '刚刚', type: '发送咨询师邀约', result: '已发送脱敏服务摘要，等待受邀咨询师回复。' }]
    }));
  };

  const setWeekFromDate = value => {
    if (!value) return;
    setDateValue(value);
    setWeek(startOfWeek(new Date(`${value}T12:00:00`)));
  };
  const shiftWeek = amount => {
    const next = addDays(week, amount * 7);
    setWeek(next);
    setDateValue(iso(next));
  };

  return <div className="time-management-page">
    <div className="page-intro tm-page-intro">
      <div><div className="eyebrow">TIME & SCHEDULING</div><h1>时间管理</h1><p>在同一张周时间表中查看咨询师可用时间、家庭时间意向和预约安排。</p></div>
      <div className="tm-date-controls">
        <label><span>选择日期</span><input type="date" value={dateValue} onChange={e => setWeekFromDate(e.target.value)}/></label>
        <div className="tm-week-nav"><button aria-label="上一周" onClick={() => shiftWeek(-1)}><ChevronLeft size={16}/></button><strong>{weekLabel}</strong><button aria-label="下一周" onClick={() => shiftWeek(1)}><ChevronRight size={16}/></button><button className="tm-today" onClick={() => setWeekFromDate('2026-12-07')}>本周</button></div>
      </div>
    </div>

    <div className="tm-main-layout">
      <section className="panel tm-schedule-panel">
        <div className="tm-schedule-toolbar">
          <div><div className="eyebrow">WEEKLY TIMETABLE</div><h2>周时间表</h2><p>点击预约查看该条记录；点击咨询师可用时段可筛选资源。</p></div>
          <div className="tm-schedule-filters">
            <label><Users size={14}/><select value={counselorFilter} onChange={e => setCounselorFilter(e.target.value)}><option value="全部咨询师">全部咨询师</option>{counselors.map(c => <option key={c.id} value={c.id}>咨询师 {c.id}</option>)}</select></label>
            <label><Clock3 size={14}/><select aria-label="显示时间范围" value={timeRange} onChange={e => setTimeRange(e.target.value)}><option value="08:00-20:00">08:00–20:00</option><option value="09:00-18:00">09:00–18:00</option><option value="10:00-20:00">10:00–20:00</option><option value="13:00-20:00">13:00–20:00</option></select></label>
          </div>
        </div>
        <div className="tm-calendar-legend">
          <span><i className="tm-legend-swatch availability"/>咨询师参考可用</span>
          <span><i className="tm-legend-swatch family"/>当前预约家庭意向</span>
          <span><i className="tm-legend-swatch confirmed"/>已确认预约</span>
          <span><i className="tm-legend-swatch pending"/>咨询师已反馈待确认</span>
        </div>
        <div className="tm-grid-scroll">
          <div className="tm-week-grid" style={{ '--hour-height': `${hourHeight}px`, '--grid-height': `${hourCount * hourHeight}px` }}>
            <div className="tm-week-header"><div className="tm-time-head">时间</div>{weekDays.map(d => {
              const date = iso(d); const count = (visibleEvents[date] || []).length;
              return <div className="tm-day-header" key={date}><span>{dayNames[mondayIndex(date)]}</span><strong>{d.getDate()}</strong><small>{count} 个时段</small></div>;
            })}</div>
            <div className="tm-week-body">
              <div className="tm-time-axis">{Array.from({ length: hourCount }, (_, i) => <div className="tm-hour-label" key={i} style={{ height: hourHeight }}>{minToTime(startMinute + i * 60)}</div>)}</div>
              {weekDays.map(d => {
                const date = iso(d);
                const events = (visibleEvents[date] || []).filter(e => timeToMin(e.end) > startMinute && timeToMin(e.start) < endMinute);
                const lanes = assignLanes(events);
                return <div className="tm-day-track" key={date} style={{ height: hourCount * hourHeight }}>
                  {Array.from({ length: hourCount }, (_, i) => <div className="tm-hour-line" key={i} style={{ top: i * hourHeight }}/>) }
                  {lanes.map(event => {
                    const clippedStart = Math.max(timeToMin(event.start), startMinute);
                    const clippedEnd = Math.min(timeToMin(event.end), endMinute);
                    const top = ((clippedStart - startMinute) / 60) * hourHeight;
                    const height = Math.max(25, ((clippedEnd - clippedStart) / 60) * hourHeight - 2);
                    const width = 100 / event.laneCount;
                    return <button
                      key={event.id}
                      className={`tm-grid-event ${event.type}`}
                      style={{ top, height, left: `${event.lane * width}%`, width: `${width}%` }}
                      title={`${event.title} · ${event.start}–${event.end}`}
                      onClick={() => {
                        if (event.counselorId) setCounselorFilter(event.counselorId);
                        if (event.appointmentId) setTargetId(event.appointmentId);
                      }}
                    ><strong>{event.start}–{event.end}</strong><span>{event.title}</span>{height > 48 && <small>{event.subtitle}</small>}</button>;
                  })}
                </div>;
              })}
            </div>
          </div>
        </div>
        <div className="tm-schedule-foot"><span>时间轴按小时显示；具体承接以咨询师回复和工作人员最终确认为准。</span><button className="btn btn-ghost btn-sm" onClick={() => { setCounselorFilter('全部咨询师'); setTimeRange('08:00-20:00'); }}>重置视图</button></div>
      </section>

      <aside className="tm-coordination-panel">
        <section className="panel tm-current-appointment">
          <div className="tm-side-heading"><div><div className="eyebrow">QUICK COORDINATION</div><h2>当前预约协调</h2><p>从时间表选择预约，直接在这里调整家庭时间。</p></div><CalendarDays size={20}/></div>
          <label className="tm-appointment-select">选择预约<select value={target?.id || ''} onChange={e => setTargetId(e.target.value)}>{selectableAppointments.map(a => <option key={a.id} value={a.id}>{a.shortId} · {a.status}</option>)}</select></label>
          {target ? <>
            <div className="tm-target-summary"><div><strong>{target.shortId}</strong><span>{target.name} · {target.age}</span></div><span className="tm-target-status">{target.status}</span></div>
            <div className="tm-family-edit-head"><strong>家庭可接受时间</strong><small>电话沟通后可更新</small></div>
            {draftWindows.length ? <div className="tm-draft-windows">{draftWindows.map((w, i) => <div className="tm-draft-window" key={`${target.id}-${i}`}>
              <div className="tm-draft-window-top"><span>{i === 0 ? '首选时间' : `备选 ${i}`}</span><button aria-label="删除时间段" onClick={() => removeDraftWindow(i)}><Trash2 size={13}/></button></div>
              <input aria-label="家庭可接受日期" type="date" value={w.date} onChange={e => updateDraftWindow(i, { date: e.target.value })}/>
              <div className="tm-time-pair"><label>开始<input type="time" value={w.start} onChange={e => updateDraftWindow(i, { start: e.target.value })}/></label><label>结束<input type="time" value={w.end} onChange={e => updateDraftWindow(i, { end: e.target.value })}/></label></div>
            </div>)}</div> : <div className="tm-no-family-windows">家庭尚未提供可接受时间。工作人员可在电话沟通后添加。</div>}
            <div className="tm-window-actions"><button className="btn btn-outline btn-sm" onClick={addDraftWindow}><Plus size={13}/>添加时间</button><button className="btn btn-primary btn-sm" onClick={saveWindows}>保存时间</button></div>
            <div className="tm-candidate-quick-list">
              <div className="tm-family-edit-head"><strong>已选候选咨询师</strong><small>{candidates.length} 位</small></div>
              {candidates.length ? candidates.map(c => {
                const common = getIntersections({ ...target, preferredWindows: draftWindows }, c);
                const reply = inviteRows.find(i => i.counselorId === c.id);
                return <div className="tm-quick-candidate" key={c.id}><div><strong>{c.id}</strong><span>{common.length ? common.map(formatWindow).join('；') : '暂无时间交集'}</span></div><small className={reply?.status === '愿意承接' ? 'accepted' : ''}>{reply?.status || '待邀约'}</small></div>;
              }) : <div className="tm-no-family-windows">尚未完成人工筛选。<button className="tm-text-link" onClick={() => onOpenAppointment?.(target.id)}>进入预约详情，筛选咨询师 <ArrowUpRight size={13}/></button></div>}
            </div>
            {candidates.length > 0 && <details className="tm-invite-details" open={showInvitePanel} onToggle={e => setShowInvitePanel(e.currentTarget.open)}>
              <summary>发送邀约与查看回复</summary>
              <StaffInvites
                appointment={inviteAppointment}
                counselors={counselors}
                invitations={invitations}
                setInvitations={setInvitations || (() => {})}
                overlaps={overlaps}
                notify={notify}
                onSent={handleInviteSent}
                confirm={confirmInvitation}
              />
            </details>}
            <div className="tm-privacy-note">时间交集仅供工作人员参考。家庭时间变化后需重新核对候选咨询师反馈；已确认预约不在此处直接修改。</div>
          </> : <div className="tm-no-family-windows">当前没有待协调预约。</div>}
        </section>
      </aside>
    </div>
  </div>;
}
