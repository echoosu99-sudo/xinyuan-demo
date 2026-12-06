import RoleEntry from './RoleEntry';
import {hasConflict} from './scheduleRules';
import CounselorDirectory from './CounselorDirectory';
import {useDemoStore} from './demoStore';
import StaffMatching from './StaffMatching';
import {StaffInvites} from './Invites';
import TimeManagement from './TimeManagement';
import CounselorPortal from './CounselorPortal';
import { specialtyProfiles } from './specialties';
import React, { useMemo, useState } from 'react';
import {
  Activity, AlertCircle, ArrowDownLeft, ArrowLeft, ArrowRight, Bell, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, ClipboardList,
  Clock3, FileText, Filter, HeartHandshake, History, Home, LayoutDashboard,
  ListChecks, LogOut, Menu, MessageSquareText, MoreHorizontal, Phone, Plus,
  Search, Settings, ShieldCheck, Smartphone, UserRound, Users, X, RefreshCw,
  CalendarClock, UserCheck, PanelLeftClose, CircleDot, ExternalLink
} from 'lucide-react';

const initialAppointments = [
  {
    id: 'XY20261204-001', shortId: 'A001', name: '王女士', relation: '母亲', phone: '138****1234', phoneLast4: '1234', age: '12–15岁', family: '双亲共同照护', history: '不方便填写', callbackTime: '14:00–18:00',
    preferredDate: '2026-12-10', preferredSlots: ['2026-12-10 下午', '2026-12-11 上午'], flexibility: '同日可调整', serviceNeed: '', serviceFormat: '线下', submittedAt: '2026-12-04 10:30', status: '待首次联系', owner: '林老师',
    publicStatus: '已收到预约意向', nextAction: '电话联系家长，核实服务需求与时间偏好', counselor: null, originalId: null,
    events: [{ title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-04 10:30', done: true }, { title: '工作人员首次联系', detail: '等待电话联系', time: '待处理', done: false }],
    logs: []
  },
  {
    id: 'XY20261204-002', shortId: 'A002', name: '陈女士', relation: '母亲', phone: '139****5678', phoneLast4: '5678', age: '16–18岁', family: '单亲照护', history: '有', callbackTime: '时间不限',
    preferredDate: '2026-12-09', preferredSlots: ['2026-12-09 上午', '2026-12-09 下午'], flexibility: '日期可调整', serviceNeed: '家庭关系与亲子沟通', serviceFormat: '线下 / 线上', submittedAt: '2026-12-03 16:20', status: '咨询师协调中', owner: '周老师',
    publicStatus: '正在协调服务安排', nextAction: '联系咨询师确认可用时间', counselor: '咨询师 C02', originalId: null,
    events: [
      { title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-03 16:20', done: true },
      { title: '工作人员已联系', detail: '电话核实基本需求与时间偏好', time: '12-03 17:10', done: true },
      { title: '需求核实完成', detail: '已完成初步需求核实', time: '12-03 17:35', done: true },
      { title: '咨询师协调', detail: '等待咨询师反馈可用时间', time: '进行中', done: false }
    ],
    logs: [{ time: '12-03 17:10', type: '电话联系家长', result: '已接通，核实预约时间偏好。' }]
  },
  {
    id: 'XY20261204-003', shortId: 'A003', name: '刘女士', relation: '母亲', phone: '137****9012', phoneLast4: '9012', age: '12–15岁', family: '祖辈或其他亲属主要照护', history: '没有',
    preferredDate: '2026-12-11', preferredSlots: ['2026-12-11 下午'], flexibility: '较灵活', serviceNeed: '青少年成长与适应', serviceFormat: '线下', submittedAt: '2026-12-04 09:15', status: '待家长确认', owner: '林老师',
    publicStatus: '等待您确认预约安排', nextAction: '电话联系家长确认协调后的时间', counselor: '咨询师 C01', originalId: null,
    events: [
      { title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-04 09:15', done: true },
      { title: '工作人员已联系', detail: '电话核实预约需求', time: '12-04 10:00', done: true },
      { title: '需求核实完成', detail: '已完成初步需求核实', time: '12-04 10:20', done: true },
      { title: '咨询师协调完成', detail: '工作人员已电话确认咨询师可用时间', time: '12-04 13:40', done: true },
      { title: '等待家长确认', detail: '等待家长确认最终安排', time: '进行中', done: false }
    ],
    logs: [{ time: '12-04 10:00', type: '电话联系家长', result: '已接通，确认服务需求。' }, { time: '12-04 13:40', type: '联系咨询师', result: '咨询师 C01 可提供周五下午时段。' }]
  },
  {
    id: 'XY20261204-004', shortId: 'A004', name: '赵女士', relation: '监护人', phone: '136****2468', phoneLast4: '2468', age: '6–11岁', family: '双亲共同照护', history: '不方便填写',
    preferredDate: '2026-12-12', preferredSlots: ['2026-12-12 上午'], flexibility: '固定时间', serviceNeed: '青少年情绪支持', serviceFormat: '线下', submittedAt: '2026-12-02 11:40', status: '已确认', owner: '周老师',
    publicStatus: '预约已确认', nextAction: '无需处理', counselor: '咨询师 C03', originalId: null,
    events: [
      { title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-02 11:40', done: true },
      { title: '工作人员已联系', detail: '电话核实基本需求', time: '12-02 14:00', done: true },
      { title: '需求核实完成', detail: '已完成初步需求核实', time: '12-02 14:20', done: true },
      { title: '咨询师协调完成', detail: '已确认服务时间', time: '12-03 09:30', done: true },
      { title: '家长确认', detail: '家长已通过电话确认', time: '12-03 10:00', done: true },
      { title: '预约最终确认', detail: '预约已确认', time: '12-03 10:15', done: true }
    ],
    logs: [{ time: '12-02 14:00', type: '电话联系家长', result: '完成需求与时间核实。' }, { time: '12-03 09:30', type: '联系咨询师', result: '咨询师 C03 确认可用。' }, { time: '12-03 10:00', type: '电话联系家长', result: '家长确认最终预约安排。' }]
  },
  {
    id: 'XY20261204-005', shortId: 'A005', name: '周女士', relation: '母亲', phone: '135****7890', phoneLast4: '7890', age: '16–18岁', family: '双亲共同照护', history: '没有',
    preferredDate: '2026-12-08', preferredSlots: ['下午'], flexibility: '同日可调整', submittedAt: '2026-12-04 08:50', status: '已取消', owner: '林老师',
    publicStatus: '原预约已取消', nextAction: '已结束', counselor: null, originalId: null,
    events: [{ title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-04 08:50', done: true }, { title: '预约已取消', detail: '家长提出时间变更，按机构流程取消原预约', time: '12-04 11:10', done: true }],
    logs: [{ time: '12-04 11:10', type: '电话联系家长', result: '家长提出更改时间，原预约取消，需重新提交预约。' }]
  },
  {
    id: 'XY20261204-006', shortId: 'A006', name: '周女士', relation: '母亲', phone: '135****7890', phoneLast4: '7890', age: '16–18岁', family: '双亲共同照护', history: '没有', callbackTime: '14:00–18:00',
    preferredDate: '2026-12-11', preferredSlots: ['2026-12-11 下午', '2026-12-12 上午'], flexibility: '日期可调整', submittedAt: '2026-12-04 12:05', status: '待首次联系', owner: '林老师',
    publicStatus: '已收到预约意向', nextAction: '电话联系家长，核实新的服务需求与时间偏好', counselor: null, originalId: 'XY20261204-005', serviceNeed: '', serviceFormat: '线下',
    events: [{ title: '重新预约意向已提交', detail: '家庭重新提交预约信息，关联原预约 XY20261204-005', time: '12-04 12:05', done: true }], logs: []
  },
  {
    id: 'XY20261204-007', shortId: 'A007', name: '陈女士', relation: '母亲', phone: '139****4321', phoneLast4: '4321', age: '12–15岁', family: '双亲共同照护', history: '不方便填写', callbackTime: '14:00–18:00',
    preferredDate: '2026-12-10', preferredSlots: ['2026-12-10 下午', '2026-12-11 上午'], flexibility: '日期可调整', serviceNeed: '家庭关系与亲子沟通', serviceFormat: '线下', submittedAt: '2026-12-04 14:10', status: '待人工匹配', owner: '林老师',
    publicStatus: '正在安排服务', nextAction: '根据已核实的需求筛选咨询师候选人', counselor: null, originalId: null,
    events: [
      { title: '预约意向已提交', detail: '家庭端提交预约信息', time: '12-04 14:10', done: true },
      { title: '工作人员已联系', detail: '已通过电话核实基本预约信息', time: '12-04 15:00', done: true },
      { title: '需求核实完成', detail: '工作人员已人工确认服务方向、服务对象及服务形式', time: '12-04 15:25', done: true },
      { title: '专业匹配辅助', detail: '等待工作人员查看候选咨询师', time: '待处理', done: false }
    ],
    logs: [{ time: '12-04 15:00', type: '电话联系家长', result: '已完成基本信息核实。服务需求由工作人员人工确认。' }]
  },
];

const seedTimeWindows = {
  A001: [{ date: '2026-12-10', start: '14:00', end: '17:00' }, { date: '2026-12-11', start: '09:00', end: '12:00' }],
  A002: [{ date: '2026-12-09', start: '09:00', end: '12:00' }, { date: '2026-12-09', start: '14:00', end: '17:00' }],
  A003: [{ date: '2026-12-11', start: '14:00', end: '17:00' }],
  A004: [{ date: '2026-12-12', start: '09:00', end: '12:00' }],
  A005: [{ date: '2026-12-08', start: '14:00', end: '17:00' }],
  A006: [{ date: '2026-12-11', start: '14:00', end: '17:00' }, { date: '2026-12-12', start: '09:00', end: '12:00' }],
  A007: [{ date: '2026-12-10', start: '14:00', end: '17:00' }, { date: '2026-12-11', start: '09:00', end: '12:00' }]
};
const formatSeedWindow = w => `${w.date} ${w.start}–${w.end}`;
const normalizedInitialAppointments = initialAppointments.map(a => ({
  ...a,
  preferredWindows: seedTimeWindows[a.shortId] || [],
  preferredSlots: (seedTimeWindows[a.shortId] || []).map(formatSeedWindow),
  ...(a.shortId === 'A004' ? { confirmedCounselor: 'C03', confirmedWindow: { date: '2026-12-12', start: '10:00', end: '11:00' } } : {}),
  ...(a.shortId === 'A003' ? { confirmedCounselor: 'C01', confirmedWindow: { date: '2026-12-11', start: '15:00', end: '16:00' } } : {}),
  ...(a.shortId === 'A007' ? { candidateShortlist: [
    { counselor: 'C02', timeOptions: ['2026-12-10 14:00–17:00'], status: '待工作人员电话联系' },
    { counselor: 'C05', timeOptions: ['2026-12-10 14:00–17:00'], status: '待工作人员电话联系' }
  ] } : {})
}));

const initialCounselors = [
  { id: 'C01', field: '青少年成长与适应', serviceAreas: ['青少年成长与适应', '情绪与心理适应'], formats: ['线下'], format: '线下', availability: '周三下午、周五下午', availabilitySlots: ['周三下午', '周五下午'], updated: '12-04 13:40', load: '正常', ageGroups: ['12–15岁', '16–18岁'], credentialName: '相关专业资质（示例）', credentialLevel: '二级（示例）', credentialIssuer: '示例资料来源（虚构）', credentialVerification: '待机构核验', frontlineYears: 5, youthYears: 3, learning: '2025 青少年成长支持专题培训', learningUpdated: '2025-10', supervision: '每月参加团体督导', accepting: true },
  { id: 'C02', field: '家庭关系与亲子沟通', serviceAreas: ['家庭关系与亲子沟通', '亲子沟通'], formats: ['线下', '线上'], format: '线下 / 线上', availability: '周四下午、周五上午', availabilitySlots: ['周四下午', '周五上午'], updated: '12-04 16:00', load: '正常', ageGroups: ['12–15岁', '16–18岁'], credentialName: '相关专业资质（示例）', credentialLevel: '三级（示例）', credentialIssuer: '示例资料来源（虚构）', credentialVerification: '已核验（模拟）', frontlineYears: 7, youthYears: 5, learning: '2025 家庭沟通与青少年支持培训', learningUpdated: '2025-11', supervision: '每月参加团体督导', accepting: true },
  { id: 'C03', field: '家庭关系与亲子沟通', serviceAreas: ['家庭关系与亲子沟通', '亲子沟通'], formats: ['线下'], format: '线下', availability: '周五上午、周六上午', availabilitySlots: ['周五上午', '周六上午'], updated: '12-03 09:30', load: '正常', ageGroups: ['6–11岁'], credentialName: '相关专业资质（示例）', credentialLevel: '二级（示例）', credentialIssuer: '示例资料来源（虚构）', credentialVerification: '资料待补充', frontlineYears: 2, youthYears: 1, learning: '培训记录待更新', learningUpdated: '2024-06', supervision: '资料待补充', accepting: true },
  { id: 'C04', field: '家庭关系与亲子沟通', serviceAreas: ['家庭关系与亲子沟通'], formats: ['线上'], format: '线上', availability: '周四下午、周六上午', availabilitySlots: ['周四下午', '周六上午'], updated: '12-02 11:20', load: '较满', ageGroups: ['12–15岁', '16–18岁'], credentialName: '相关专业资质（示例）', credentialLevel: '三级（示例）', credentialIssuer: '示例资料来源（虚构）', credentialVerification: '已核验（模拟）', frontlineYears: 4, youthYears: 4, learning: '2025 青少年家庭支持培训', learningUpdated: '2025-09', supervision: '每季度参加团体督导', accepting: true },
  { id: 'C05', field: '亲子沟通', serviceAreas: ['家庭关系与亲子沟通', '亲子沟通'], formats: ['线下'], format: '线下', availability: '周四下午', availabilitySlots: ['周四下午'], updated: '11-20 10:00', load: '正常', ageGroups: ['12–15岁'], credentialName: '资质类型待补充', credentialLevel: '未登记', credentialIssuer: '待补充', credentialVerification: '待机构核验', frontlineYears: 3, youthYears: 2, learning: '近期学习记录待更新', learningUpdated: '2024-03', supervision: '资料待补充', accepting: true }
].map(c => {
  const weeklyAvailability = ({
    C01: [{ day: 2, start: '14:00', end: '17:00' }, { day: 5, start: '14:00', end: '17:00' }],
    C02: [{ day: 4, start: '14:00', end: '17:00' }, { day: 5, start: '09:00', end: '12:00' }],
    C03: [{ day: 5, start: '09:00', end: '12:00' }, { day: 6, start: '09:00', end: '12:00' }],
    C04: [{ day: 4, start: '14:00', end: '17:00' }, { day: 6, start: '09:00', end: '12:00' }],
    C05: [{ day: 4, start: '14:00', end: '17:00' }]
  })[c.id];
  return {
    ...c,
    specialtyIds: specialtyProfiles[c.id] || [],
    introduction: `${c.field}相关公益服务经验（虚构演示资料）。`,
    weeklyAvailability,
    availability: weeklyAvailability.map(x => `${['周日','周一','周二','周三','周四','周五','周六'][x.day]} ${x.start}–${x.end}`).join('、')
  };
});

const statusStyles = {
  '待首次联系': 'amber', '需求核实中': 'blue', '待人工匹配': 'violet', '咨询师协调中': 'blue',
  '待家长确认': 'amber', '已确认': 'green', '已取消': 'gray'
};

const publicStatusMap = {
  '待首次联系': '已收到预约意向', '需求核实中': '工作人员正在联系您', '待人工匹配': '正在安排服务',
  '咨询师协调中': '正在协调服务安排', '待家长确认': '等待您确认预约安排', '已确认': '预约已确认', '已取消': '原预约已取消'
};

const waitingPartyMap = {
  '待首次联系': '工作人员', '需求核实中': '工作人员', '待人工匹配': '工作人员',
  '咨询师协调中': '咨询师（由工作人员跟进）', '待家长确认': '家长', '已确认': '已完成', '已取消': '已结束'
};

function waitingPartyFor(status) {
  return waitingPartyMap[status] || '工作人员';
}

function parsePreferredWindow(preference) {
  if (!preference) return null;
  const exact = preference.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})[–-](\d{2}:\d{2})$/);
  if (exact) return { date: exact[1], start: exact[2], end: exact[3] };
  const legacy = preference.match(/^(\d{4}-\d{2}-\d{2})\s*(上午|下午|晚上)$/);
  if (!legacy) return null;
  const range = { '上午': ['09:00', '12:00'], '下午': ['14:00', '18:00'], '晚上': ['18:00', '20:00'] }[legacy[2]];
  return { date: legacy[1], start: range[0], end: range[1] };
}

function counselorTimeMatches(appointment, counselor) {
  const windows = appointment.preferredWindows?.length
    ? appointment.preferredWindows
    : (appointment.preferredSlots || []).map(parsePreferredWindow).filter(Boolean);
  const blocks = counselor.weeklyAvailability || [];
  const toMin = value => { const [h, m] = value.split(':').map(Number); return h * 60 + m; };
  const fmt = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  return windows.flatMap(w => {
    const day = new Date(`${w.date}T12:00:00`).getDay();
    return blocks.filter(b => Number(b.day) === day).map(b => {
      const start = Math.max(toMin(w.start), toMin(b.start));
      const end = Math.min(toMin(w.end), toMin(b.end));
      return end-start >= 60 ? `${w.date} ${fmt(start)}–${fmt(end)}` : null;
    }).filter(Boolean);
  });
}

function parseExactWindow(value) {
  const match = (value || '').match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})[–-](\d{2}:\d{2})/);
  return match ? { date: match[1], start: match[2], end: match[3] } : null;
}

function assessCounselor(counselor, criteria) {
  const knownNeed = Boolean(criteria.serviceNeed) && criteria.serviceNeed !== '其他 / 待进一步判断';
  const specialtyMatch = knownNeed ? counselor.serviceAreas.includes(criteria.serviceNeed) : null;
  const ageMatch = criteria.age && criteria.age !== '其他' ? (counselor.ageGroups || []).includes(criteria.age) : null;
  const formatMatch = !criteria.format || criteria.format === '待确认'
    ? null
    : criteria.format === '线下 / 线上'
      ? (counselor.formats || []).length > 0
      : (counselor.formats || []).includes(criteria.format);
  const verified = counselor.credentialVerification === '已核验（模拟）';
  const hardReasons = [];
  if (counselor.accepting === false) hardReasons.push('当前暂停承接新服务');
  if (specialtyMatch === false) hardReasons.push('登记服务方向不符合本次筛选条件');
  if (ageMatch === false) hardReasons.push('登记服务对象范围不包含该年龄段');
  if (formatMatch === false) hardReasons.push('服务形式不符合');
  if (criteria.requireVerified && !verified) hardReasons.push('当前筛选要求资质已核验');
  const unknownReasons = [];
  if (specialtyMatch === null) unknownReasons.push('需求分类尚未明确，需人工核实');
  if (ageMatch === null) unknownReasons.push('服务对象年龄段尚未明确或需进一步核实');
  if (formatMatch === null) unknownReasons.push('服务形式尚未确认');
  if (!verified) unknownReasons.push(counselor.credentialVerification || '资质核验状态未知');
  if (!counselor.frontlineYears && counselor.frontlineYears !== 0) unknownReasons.push('一线经验资料缺失');
  if (!counselor.learning || counselor.learning.includes('待更新')) unknownReasons.push('持续学习记录需更新');
  if (!counselor.supervision || counselor.supervision.includes('待补充')) unknownReasons.push('督导资料待补充');
  let group = '符合已设条件';
  if (hardReasons.length) group = '暂不符合已设条件';
  else if (unknownReasons.length) group = '需人工核实';
  return { specialtyMatch, ageMatch, formatMatch, verified, hardReasons, unknownReasons, group };
}

function StatusPill({ status }) {
  return <span className={`status-pill ${statusStyles[status] || 'gray'}`}><span className="status-dot" />{status}</span>;
}

function localDateISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getFamilyProgress(appointment) {
  if (appointment.status === '已取消') {
    return [
      { title: '预约意向已提交', detail: appointment.submittedAt, done: true },
      { title: '原预约已取消', detail: '如仍有预约需求，可以重新提交预约意向。', done: true }
    ];
  }

  const stageByStatus = {
    '待首次联系': 0,
    '需求核实中': 0,
    '待人工匹配': 1,
    '咨询师协调中': 1,
    '待家长确认': 3,
    '已确认': 4
  };
  const stage = stageByStatus[appointment.status] ?? 0;
  const steps = [
    { title: '已收到预约意向', detail: appointment.submittedAt },
    { title: '工作人员联系与核实', detail: appointment.status === '需求核实中' ? '工作人员正在通过电话核实预约信息' : stage >= 1 ? '已完成联系与信息核实' : '工作人员将通过预留电话与您联系' },
    { title: '协调服务安排', detail: appointment.status === '待人工匹配' ? '机构正在安排服务' : appointment.status === '咨询师协调中' ? '机构正在协调服务安排' : stage >= 2 ? '已完成服务时间协调' : '等待前序环节完成' },
    { title: '预约结果反馈', detail: stage >= 4 ? '已完成最终安排确认' : appointment.status === '待家长确认' ? '工作人员已向您反馈安排，请按电话沟通确认' : '协调完成后，工作人员将向您反馈' },
    { title: '预约已确认', detail: appointment.status === '已确认' ? '请按照工作人员电话告知的安排参加服务' : '等待最终确认' }
  ];
  return steps.map((step, index) => ({ ...step, done: index <= stage, current: index === stage + 1 && stage < 4 }));
}

function App() {
  const [appointments,setAppointments,invitations,setInvitations,counselors,setCounselors]=useDemoStore(normalizedInitialAppointments, initialCounselors);
  const [counselorId,setCounselorId]=useState('C02');
  const [mode, setMode] = useState('entry');const [workAccount,setWorkAccount]=useState(null);
  const [page, setPage] = useState('overview');
  const [detailTab, setDetailTab] = useState('overview');
  const [timeTargetId, setTimeTargetId] = useState('XY20261204-007');
  
  const [selectedId, setSelectedId] = useState(initialAppointments[0].id);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('全部');
  const [waitingFilter, setWaitingFilter] = useState('全部');
  const [metricFilter, setMetricFilter] = useState('全部');
  const [logText, setLogText] = useState('');
  const [toast, setToast] = useState('');
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [familyTab, setFamilyTab] = useState('home');
  const [familyForm, setFamilyForm] = useState({ name: '', relation: '家长', callbackTime: '', callbackStart: '', callbackEnd: '', phone: '', age: '', family: '', history: '', date: '', startTime: '', endTime: '', alternatives: [], flexibility: '', consent: false });
  const [createdId, setCreatedId] = useState('');
  const [lookupId, setLookupId] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [familyRebookFrom, setFamilyRebookFrom] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [matchCounselor, setMatchCounselor] = useState('');
  const [matchTime, setMatchTime] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [counselorSearch, setCounselorSearch] = useState('');
  const [matchAppointmentId, setMatchAppointmentId] = useState('XY20261204-007');
  const [matchNeed, setMatchNeed] = useState('家庭关系与亲子沟通');
  const [matchAge, setMatchAge] = useState('12–15岁');
  const [matchFormat, setMatchFormat] = useState('线下');
  const [requireVerified, setRequireVerified] = useState(false);
  const [matchShortlist, setMatchShortlist] = useState([]);
  const [shortlistReason, setShortlistReason] = useState('服务方向、服务对象范围及服务形式符合；需电话确认承接意愿和具体时间。');
  const [expandedCounselor, setExpandedCounselor] = useState('C02');

  const selected = appointments.find(a => a.id === selectedId) || appointments[0];
  const filteredAppointments = useMemo(() => appointments.filter(a => {
    const matchesSearch = `${a.id} ${a.name} ${a.phone} ${a.shortId}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === '全部' || a.status === filter;
    const matchesWaiting = waitingFilter === '全部' || waitingPartyFor(a.status) === waitingFilter;
    const matchesMetric = metricFilter === '全部'
      || (metricFilter === '协调处理中' && ['待人工匹配', '咨询师协调中'].includes(a.status))
      || a.status === metricFilter;
    return matchesSearch && matchesFilter && matchesWaiting && matchesMetric;
  }), [appointments, search, filter, waitingFilter, metricFilter]);

  const applyMetricFilter = value => {
    setMetricFilter(value);
    setFilter('全部');
    setWaitingFilter('全部');
    setSearch('');
    window.setTimeout(() => document.getElementById('appointment-records')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__xinyuanToast);
    window.__xinyuanToast = window.setTimeout(() => setToast(''), 2600);
  };

  const updateAppointment = (id, updater) => {
    setAppointments(prev => prev.map(a => a.id === id ? updater(a) : a));
  };

  const addEvent = (appointment, status, detail) => {
    const now = new Date();
    const stamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return {
      ...appointment,
      status,
      publicStatus: publicStatusMap[status] || appointment.publicStatus,
      nextAction: nextActionFor(status),
      events: [...appointment.events, { title: status, detail, time: stamp, done: true }]
    };
  };

  const nextActionFor = (status) => ({
    '待首次联系': '电话联系家长，核实服务需求与时间偏好',
    '需求核实中': '完成需求核实并记录必要信息',
    '待人工匹配': '根据服务需求人工筛选咨询师',
    '咨询师协调中': '联系咨询师确认承接意愿与可用时间',
    '待家长确认': '联系家长确认协调后的预约安排',
    '已确认': '无需处理',
    '已取消': '已结束'
  })[status];

  const [matchingDrafts,setMatchingDrafts]=useState({});
  const advanceStatus = () => { if(!['待首次联系','需求核实中'].includes(selected.status)){if(selected.status==='待人工匹配'){setDetailTab('matching');notify('请筛选候选并预览脱敏卡后发出邀约')}else{notify('请先取得咨询师承接回复，再明确确认人选与时间')}return;} if(invitations.some(i=>i.appointmentId===selected.id)){notify('请在咨询师邀约区确认人选与时间');return;}
    const transitions = {
      '待首次联系': ['需求核实中', '已完成首次电话联系，进入需求核实。'],
      '需求核实中': ['待人工匹配', '已完成需求核实，进入人工匹配。'],

    };
    const transition = transitions[selected.status];
    if (!transition) return;
    updateAppointment(selected.id, a => addEvent(a, transition[0], transition[1]));
    notify(`预约状态已更新：${transition[0]}`);
  };

  const saveContactLog = () => {
    if (!logText.trim()) return;
    const now = new Date();
    const stamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    updateAppointment(selected.id, a => ({ ...a, logs: [...a.logs, { time: stamp, type: '电话联系记录', result: logText.trim() }] }));
    setLogText('');
    notify('电话联系记录已保存');
  };

  const saveMatch = () => {
    if (!matchCounselor) return;
    const candidate = counselors.find(c => c.id === matchCounselor);
    const overlap = candidate ? counselorTimeMatches(selected, candidate) : [];
    updateAppointment(selected.id, a => ({
      ...a,
      counselor: `咨询师 ${matchCounselor}`,
      matchingStatus: '待电话确认',
      matchingRecords: [...(a.matchingRecords || []), { counselor: matchCounselor, time: matchTime || overlap.join('、') || '待电话确认', status: '初步候选，待电话确认' }],
      logs: [...a.logs, { time: '刚刚', type: '人工匹配记录', result: `工作人员初步选择咨询师 ${matchCounselor}${matchTime ? `，拟协调时间：${matchTime}` : overlap.length ? `，时间初步交集：${overlap.join('、')}` : ''}。尚待电话最终确认。` }]
    }));
    notify('已保存初步候选记录，仍需工作人员电话确认');
  };

  const openMatching = (appointmentId = selected.id) => {
    const target = appointments.find(a => a.id === appointmentId) || selected;
    setSelectedId(target.id);
    setMatchAppointmentId(target.id);
    setMatchNeed(target.serviceNeed || '');
    setMatchAge(target.age || '');
    setMatchFormat(target.serviceFormat && target.serviceFormat !== '待确认' ? target.serviceFormat : '线下');
    setRequireVerified(false);
    setMatchShortlist([]);
    setShortlistReason('服务方向、服务对象范围及服务形式符合；需电话确认承接意愿和具体时间。');
    setDetailTab('matching');
    setPage('detail');
  };

  const saveCandidateShortlist = () => {
    const target = appointments.find(a => a.id === matchAppointmentId);
    if (!target || !matchShortlist.length || !shortlistReason.trim()) return;
    const records = matchShortlist.map(id => {
      const candidate = counselors.find(c => c.id === id);
      const overlap = candidate ? counselorTimeMatches({ ...target, preferredSlots: target.preferredSlots || [] }, candidate) : [];
      const assessment = candidate ? assessCounselor(candidate, { serviceNeed: matchNeed, age: matchAge, format: matchFormat, requireVerified }) : null;
      return { counselor: id, timeOptions: overlap, status: '待工作人员电话联系', group: assessment?.group || '需人工核实', criteria: { serviceNeed: matchNeed, age: matchAge, format: matchFormat }, savedAt: '刚刚' };
    });
    updateAppointment(target.id, a => ({
      ...a,
      serviceNeed: matchNeed,
      serviceFormat: matchFormat,
      candidateShortlist: [...(a.candidateShortlist || []), ...records.filter(r => !(a.candidateShortlist || []).some(existing => existing.counselor === r.counselor && existing.status === '待工作人员电话联系'))],
      matchingRecords: [...(a.matchingRecords || []), ...records],
      nextAction: '联系候选咨询师，核实承接意愿与可用时间',
      logs: [...a.logs, { time: '刚刚', type: '专业匹配候选名单', result: `工作人员依据已确认的结构化条件筛选并保存候选人：${matchShortlist.join('、')}。选择说明：${shortlistReason.trim()}。系统未自动分配咨询师。` }]
    }));
    setMatchShortlist([]);
    notify('候选名单已保存；尚未向咨询师发送任何信息');
  };

  const submitFamilyForm = (e) => {
    e.preventDefault();
    const requestedWindows = [{ date: familyForm.date, start: familyForm.startTime, end: familyForm.endTime }, ...familyForm.alternatives.filter(item => item.date).map(item => ({ date: item.date, start: item.start, end: item.end }))];
    if (requestedWindows.some(w => !w.date || !w.start || !w.end || w.end <= w.start)) { notify('请检查预约日期和时间范围，结束时间必须晚于开始时间'); return; }
    if ((familyForm.callbackStart && !familyForm.callbackEnd) || (!familyForm.callbackStart && familyForm.callbackEnd) || (familyForm.callbackStart && familyForm.callbackEnd <= familyForm.callbackStart)) { notify('请完整填写方便接听电话的起止时间'); return; }
    const requestedSlots = requestedWindows.map(formatSeedWindow);
    if (new Set(requestedSlots).size !== requestedSlots.length) {
      notify('首选时间与备选时间重复，请检查后再提交');
      return;
    }
    const nextNum = String(appointments.length + 1).padStart(3, '0');
    const id = `XY${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${nextNum}`;
    const phoneDigits = familyForm.phone.replace(/\D/g, '');
    const newAppt = {
      id, shortId: `A${nextNum}`, name: familyForm.name, relation: familyForm.relation,
      phone: phoneDigits.length >= 4 ? `${phoneDigits.slice(0, 3)}****${phoneDigits.slice(-4)}` : familyForm.phone,
      phoneLast4: phoneDigits.slice(-4), age: familyForm.age, family: familyForm.family || '未填写', history: familyForm.history || '未填写',
      callbackTime: familyForm.callbackStart && familyForm.callbackEnd ? `${familyForm.callbackStart}–${familyForm.callbackEnd}` : '未指定',
      preferredDate: familyForm.date,
      preferredWindows: requestedWindows,
      preferredSlots: requestedSlots,
      flexibility: familyForm.flexibility, serviceNeed: '', serviceFormat: '待确认',
      submittedAt: new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '-'), status: '待首次联系', owner: '待分配',
      publicStatus: '已收到预约意向', nextAction: '电话联系家长，核实服务需求与时间偏好', counselor: null, originalId: familyRebookFrom,
      events: [{ title: '预约意向已提交', detail: familyRebookFrom ? `重新预约，关联原预约 ${familyRebookFrom}` : '家庭端提交预约信息', time: '刚刚', done: true }], logs: []
    };
    setAppointments(prev => [newAppt, ...prev]);
    setSelectedId(id);
    setMatchCounselor('');
    setMatchTime('');
    setCreatedId(id);
    setFamilyRebookFrom(null);
    setFamilyTab('success');
    notify('预约意向已提交，工作人员端已收到');
  };

  const lookupAppointment = (e) => {
    e.preventDefault();
    const found = appointments.find(a => a.id.trim().toLowerCase() === lookupId.trim().toLowerCase() && a.phoneLast4 === lookupPhone.trim());
    setLookupResult(found || false);
  };

  const openRebookForm = (appointment) => {
    setFamilyRebookFrom(appointment.id);
    setFamilyForm(prev => ({
      ...prev,
      name: appointment.name,
      relation: appointment.relation,
      callbackTime: '',
      callbackStart: '', callbackEnd: '',
      phone: '',
      age: appointment.age || '',
      family: '',
      history: '',
      date: '',
      startTime: '', endTime: '',
      alternatives: [],
      flexibility: '',
      consent: false
    }));
    setLookupResult(null);
    setFamilyTab('form');
  };

  const confirmCancelAndRebook = () => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    updateAppointment(target.id, a => ({
      ...a,
      status: '已取消',
      publicStatus: '原预约已取消',
      nextAction: '已结束',
      events: [...a.events, { title: '原预约已取消', detail: '家庭提出时间变更，按机构流程取消原预约', time: '刚刚', done: true }]
    }));
    setCancelTarget(null);
    openRebookForm(target);
    notify('原预约已取消，请重新提交预约意向');
  };

  const renderStaffDetail = () => (
    <div className="detail-layout">
      <section className="panel detail-main">
        <div className="detail-heading">
          <div>
            <div className="eyebrow">预约详情 / {selected.shortId}</div>
            <h2>{selected.name} <span className="muted-name">· {selected.relation}</span></h2>
            <div className="detail-meta"><span><Phone size={14}/>{selected.phone}</span><span><CalendarDays size={14}/>{selected.submittedAt}</span><span><UserRound size={14}/>{selected.owner}</span></div>
          </div>
          <StatusPill status={selected.status}/>
        </div>
        <div className="workflow-summary">
          <div className="workflow-summary-item"><span>当前等待对象</span><strong>{waitingPartyFor(selected.status)}</strong></div>
          <div className="workflow-summary-item owner-control"><span>当前负责人</span><select value={selected.owner || '待分配'} onChange={e => updateAppointment(selected.id, a => ({ ...a, owner: e.target.value }))}><option>待分配</option><option>林老师</option><option>周老师</option></select></div>
          <div className="workflow-summary-item workflow-next"><span>下一步待办</span><strong>{selected.nextAction}</strong></div>
        </div>
        <div className="detail-section">
          <div className="section-title-row"><h3>处理进度</h3><span className="small-muted">按实际业务节点记录</span></div>
          <div className="timeline">
            {selected.events.map((event, i) => <div className={`timeline-item ${event.done ? 'done' : 'pending'}`} key={`${event.title}-${i}`}>
              <div className="timeline-marker">{event.done ? <Check size={13}/> : <CircleDot size={13}/>}</div>
              <div className="timeline-copy"><div className="timeline-title">{event.title}</div><div className="timeline-detail">{event.detail}</div></div>
              <div className="timeline-time">{event.time}</div>
            </div>)}
          </div>
        </div>
        <div className="detail-section info-grid-wrap">
          <div className="section-title-row"><h3>预约基本信息</h3><span className="small-muted">内部可见 · 按权限访问</span></div>
          <div className="info-grid">
            <div className="info-cell"><span>服务对象年龄段</span><strong>{selected.age}</strong></div>
            <div className="info-cell"><span>方便接听电话</span><strong>{selected.callbackTime || '未指定'}</strong></div>
            <div className="info-cell"><span>家庭基本结构</span><strong>{selected.family}</strong></div>
            <div className="info-cell"><span>既往相关就诊经历</span><strong>{selected.history}</strong></div>
            <div className="info-cell"><span>首选日期</span><strong>{selected.preferredDate || '待沟通'}</strong></div>
            <div className="info-cell"><span>可接受时段</span><strong>{(selected.preferredWindows || []).map(formatSeedWindow).join('；') || selected.preferredSlots?.join('、') || '待沟通'}</strong></div>
            <div className="info-cell"><span>时间灵活度</span><strong>{selected.flexibility || '待沟通'}</strong></div>
          </div>
          <div className="privacy-note"><ShieldCheck size={15}/> 家庭结构及既往就诊经历属于敏感信息，不自动进入咨询师摘要；仅由授权工作人员按服务需要查看。</div>
        </div>
        <div className="detail-section">
          <div className="section-title-row"><h3>电话联系记录</h3><span className="small-muted">不记录通话录音</span></div>
          <div className="log-list">
            {selected.logs.length ? selected.logs.map((log, i) => <div className="log-item" key={i}><div className="log-icon"><Phone size={14}/></div><div className="log-content"><div className="log-top"><strong>{log.type}</strong><span>{log.time}</span></div><p>{log.result}</p></div></div>) : <div className="empty-inline">暂时没有联系记录</div>}
          </div>
          <div className="log-entry"><textarea value={logText} onChange={e => setLogText(e.target.value)} placeholder="记录必要的联系结果、对方反馈及下一步待办……" rows={3}/><button className="btn btn-primary btn-sm" onClick={saveContactLog} disabled={!logText.trim()}><Plus size={15}/>添加记录</button></div>
        </div>
      </section>
      <aside className="detail-side">{selected.status==='已确认'&&(!selected.confirmedCounselor||!(selected.confirmedWindow||parseExactWindow(selected.confirmedTime)))&&<section className="panel confirmation-repair"><h3>请补全人选与时间确认</h3><p>这条记录尚无完整的最终人选与时间，不能作为有效安排。恢复协调后可继续发送邀约。</p><button className="btn btn-primary" onClick={()=>{updateAppointment(selected.id,a=>({...addEvent(a,'咨询师协调中','修正缺少人选和时间的确认记录，恢复邀约协调'),confirmedCounselor:null,confirmedWindow:null,confirmedTime:null}));notify('已恢复协调，请预览脱敏卡并发出邀约')}}>恢复邀约协调</button></section>}<StaffInvites appointment={selected} counselors={counselors} invitations={invitations} setInvitations={setInvitations} overlaps={counselorTimeMatches} notify={notify} onSent={()=>updateAppointment(selected.id,a=>({...addEvent(a,'咨询师协调中','已向咨询师发出脱敏邀约'),nextAction:'等待受邀咨询师回复实际可接时段'}))} confirm={(i)=>{if(i.status!=='愿意承接'||!i.slot||['已取消','已确认'].includes(selected.status))return;if(hasConflict(appointments,selected.id,i.counselorId,i.slot)){notify('时段冲突，请重新协调');return;}updateAppointment(selected.id,a=>({...addEvent(a,'已确认','工作人员核对并确认人选与时间'),counselor:'咨询师 '+i.counselorId,confirmedCounselor:i.counselorId,confirmedTime:i.slot,confirmedWindow:parseExactWindow(i.slot)}));setInvitations(prev=>prev.map(v=>v.appointmentId===selected.id?{...v,status:v.id===i.id?'已选定':'未选定'}:v));notify('已确认，家庭端可查询结果');}}/>
        <section className="panel action-card">
          <div className="side-card-title"><div><div className="eyebrow">NEXT ACTION</div><h3>下一步待办</h3></div><div className="side-icon"><ListChecks size={18}/></div></div>
          <p className="next-action-text">{selected.nextAction}</p>
          {selected.status !== '已确认' && selected.status !== '已取消' ? <button className="btn btn-primary full" onClick={advanceStatus}>{['待首次联系','需求核实中'].includes(selected.status)?'推进至下一阶段':selected.status==='待人工匹配'?'筛选咨询师候选':'查看邀约确认要求'}<ArrowRight size={16}/></button> : <div className="completed-banner"><CheckCircle2 size={16}/>{selected.status === '已确认' ? '预约流程已完成' : '该预约已结束'}</div>}
          <div className="action-hint">推进状态仅用于模拟业务操作。真实系统中应按角色权限和业务规则控制。</div>
        </section>
        <section className="panel match-card">
          <div className="side-card-title"><div><div className="eyebrow">COUNSELOR MATCHING</div><h3>咨询师匹配</h3></div><div className="side-icon lavender"><HeartHandshake size={18}/></div></div>
          <p className="side-description">需求由工作人员电话核实并结构化记录。系统按机构确认的规则筛选候选人，不读取家长原始描述，不使用 AI 推断病情或自动分配。</p>
          <div className="matching-preferences"><span>当前家庭可接受时间</span><div>{(selected.preferredWindows || []).length ? selected.preferredWindows.map((w, i) => <span className="preference-chip" key={i}>{formatSeedWindow(w)}</span>) : <small>尚未提供时间偏好</small>}</div></div>
          <button className="btn btn-primary full" onClick={() => openMatching(selected.id)}><Activity size={15}/>在本预约中筛选咨询师</button>
          <button className="btn btn-outline full tm-open-link" onClick={() => { setTimeTargetId(selected.id); setPage('time'); }}><CalendarClock size={15}/>查看时间交集与邀约反馈</button>
          {selected.candidateShortlist?.length > 0 && <div className="saved-shortlist"><strong>已加入待联系名单</strong>{selected.candidateShortlist.map((item,i)=><div key={`${item.counselor}-${i}`}><span>咨询师 {item.counselor}</span><em className="shortlist-state">{item.status}</em></div>)}</div>}
        </section>
        <section className="panel public-card">
          <div className="side-card-title"><div><div className="eyebrow">FAMILY VIEW</div><h3>家庭端可见状态</h3></div><Smartphone size={18} className="muted-icon"/></div>
          <div className="public-status-box"><span>当前反馈</span><strong>{selected.publicStatus}</strong></div>
          <p className="action-hint">内部评估、咨询师筛选和工作人员备注不会展示给家庭。</p>
        </section>
      </aside>
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="page-intro"><div><div className="eyebrow">WORKSPACE / OVERVIEW</div><h1>预约工作台</h1><p>集中查看预约进度，及时处理待办事项。</p></div><button className="btn btn-primary" onClick={() => setShowNewAppointment(true)}><Plus size={17}/>新建预约记录</button></div>
      <div className="metric-grid">
        <button className={`metric-card metric-card-button ${metricFilter === '待首次联系' ? 'active' : ''}`} onClick={() => applyMetricFilter('待首次联系')}><div className="metric-top"><span>待首次联系</span><div className="metric-icon amber-bg"><Phone size={17}/></div></div><strong>{appointments.filter(a => a.status === '待首次联系').length.toString().padStart(2, '0')}</strong><small>需要工作人员电话联系 · 点击查看</small></button>
        <button className={`metric-card metric-card-button ${metricFilter === '协调处理中' ? 'active' : ''}`} onClick={() => applyMetricFilter('协调处理中')}><div className="metric-top"><span>协调处理中</span><div className="metric-icon blue-bg"><RefreshCw size={17}/></div></div><strong>{appointments.filter(a => ['待人工匹配', '咨询师协调中'].includes(a.status)).length.toString().padStart(2, '0')}</strong><small>人工匹配及时间协调 · 点击查看</small></button>
        <button className={`metric-card metric-card-button ${metricFilter === '待家长确认' ? 'active' : ''}`} onClick={() => applyMetricFilter('待家长确认')}><div className="metric-top"><span>待家长确认</span><div className="metric-icon violet-bg"><MessageSquareText size={17}/></div></div><strong>{appointments.filter(a => a.status === '待家长确认').length.toString().padStart(2, '0')}</strong><small>需要反馈最终安排 · 点击查看</small></button>
        <button className={`metric-card metric-card-button ${metricFilter === '已确认' ? 'active' : ''}`} onClick={() => applyMetricFilter('已确认')}><div className="metric-top"><span>已确认预约</span><div className="metric-icon green-bg"><CheckCircle2 size={17}/></div></div><strong>{appointments.filter(a => a.status === '已确认').length.toString().padStart(2, '0')}</strong><small>已完成预约确认 · 点击查看</small></button>
      </div>
      {metricFilter !== '全部' && <div className="metric-filter-banner"><span>当前查看：<strong>{metricFilter}</strong>（{filteredAppointments.length} 条）</span><button onClick={() => setMetricFilter('全部')}>查看全部预约 <X size={13}/></button></div>}
      <section className="panel dashboard-calendar">
        <div className="dashboard-calendar-head"><div><div className="eyebrow">THIS WEEK</div><h2>本周预约概况</h2><p>只统计已形成明确日期和时间的安排；家庭意向不计入已预约。</p></div><button className="btn btn-outline btn-sm" onClick={() => setPage('time')}><CalendarDays size={14}/>打开时间管理</button></div>
        <div className="dashboard-week">{Array.from({length:7},(_,i)=>{const d=new Date('2026-12-07T12:00:00');d.setDate(d.getDate()+i);const date=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const count=appointments.filter(a=>a.confirmedWindow?.date===date).length;return <button key={date} onClick={()=>{setTimeTargetId(selectedId);setPage('time')}}><small>{['一','二','三','四','五','六','日'][i]}</small><strong>{d.getDate()}</strong><span>{count} 条</span></button>})}</div>
      </section>
      <section className="panel table-panel" id="appointment-records">
        <div className="table-heading"><div><h2>预约记录</h2><p>选择一条预约，查看完整处理进度与操作记录。</p></div><div className="table-heading-actions"><button className="btn btn-ghost btn-sm" onClick={() => {setSelectedId(selectedId);setDetailTab('history');setPage('detail')}}><History size={14}/>取消与重新预约历史</button><button className="btn btn-ghost btn-sm" onClick={() => {setSearch('');setFilter('全部');setWaitingFilter('全部');setMetricFilter('全部')}}><RefreshCw size={14}/>重置筛选</button></div></div>
        <div className="table-tools"><div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索预约编号、联系人" /></div><div className="filter-box"><Filter size={15}/><select value={filter} onChange={e => setFilter(e.target.value)}><option value="全部">全部状态</option>{Object.keys(statusStyles).map(s => <option key={s}>{s}</option>)}</select></div><div className="filter-box waiting-filter"><Users size={14}/><select value={waitingFilter} onChange={e => setWaitingFilter(e.target.value)}><option value="全部">全部等待对象</option><option>工作人员</option><option>咨询师（由工作人员跟进）</option><option>家长</option><option>已完成</option><option>已结束</option></select></div></div>
        <div className="appointment-table-wrap"><table className="appointment-table"><thead><tr><th>预约编号</th><th>联系人</th><th>提交时间</th><th>当前状态</th><th>负责人</th><th>下一步</th><th></th></tr></thead><tbody>
          {filteredAppointments.map(a => <tr key={a.id} className={selectedId === a.id ? 'selected-row' : ''} onClick={() => {setSelectedId(a.id);setMatchCounselor(a.counselor ? a.counselor.replace('咨询师 ', '') : '');setMatchTime('');setDetailTab('overview');setPage('detail')}}><td><strong>{a.shortId}</strong><span className="sub-cell">{a.id}</span></td><td><strong>{a.name}</strong><span className="sub-cell">{a.relation} · {a.age}</span></td><td>{a.submittedAt}</td><td><StatusPill status={a.status}/></td><td>{a.owner}</td><td className="next-cell"><strong>{a.nextAction}</strong><span className="sub-cell">当前等待：{waitingPartyFor(a.status)}</span></td><td><ChevronRight size={17}/></td></tr>)}
          {!filteredAppointments.length && <tr><td colSpan="7"><div className="empty-state">没有找到符合条件的预约</div></td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>共 {filteredAppointments.length} 条记录</span><span>演示数据 · 不含真实个案信息</span></div>
      </section>
      <div className="bottom-note"><ShieldCheck size={16}/><span>隐私提醒：家庭结构及既往就诊经历属于敏感信息，仅授权工作人员可见；向咨询师提供信息前需人工审核脱敏摘要。</span></div>
    </>
  );

  const renderMatching = () => {
    const target = appointments.find(a => a.id === matchAppointmentId) || appointments.find(a => a.status === '待人工匹配') || appointments[0];
    const criteria = { serviceNeed: matchNeed, age: matchAge, format: matchFormat, requireVerified };
    const assessments = counselors.map(c => ({ counselor: c, assessment: assessCounselor(c, criteria), timeMatches: counselorTimeMatches(target, c) }));
    const qualified = assessments.filter(item => item.assessment.group === '符合已设条件');
    const review = assessments.filter(item => item.assessment.group === '需人工核实');
    const excluded = assessments.filter(item => item.assessment.group === '暂不符合已设条件');
    const toggleCandidate = (id) => setMatchShortlist(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    const candidateCard = ({ counselor: c, assessment, timeMatches }) => {
      const isSelected = matchShortlist.includes(c.id);
      const isExpanded = expandedCounselor === c.id;
      const canShortlist = assessment.group !== '暂不符合已设条件';
      return <article className={`rule-candidate-card ${isSelected ? 'is-selected' : ''}`} key={c.id}>
        <div className="rule-candidate-head">
          <div className="rule-candidate-identity">
            <div className="rule-avatar">{c.id.slice(-1)}</div>
            <div><strong>咨询师 {c.id}</strong><span>{c.field}</span></div>
          </div>
          <span className={`rule-result-tag ${assessment.group === '符合已设条件' ? 'good' : assessment.group === '需人工核实' ? 'review' : 'excluded'}`}>{assessment.group}</span>
        </div>
        <div className="rule-check-grid">
          <div><span>专业方向</span><strong className={assessment.specialtyMatch === true ? 'match-ok' : assessment.specialtyMatch === false ? 'match-no' : 'match-pending'}>{assessment.specialtyMatch === true ? '符合' : assessment.specialtyMatch === false ? '不符合' : '待核实'}</strong></div>
          <div><span>服务对象范围</span><strong className={assessment.ageMatch === true ? 'match-ok' : assessment.ageMatch === false ? 'match-no' : 'match-pending'}>{assessment.ageMatch === true ? '符合' : assessment.ageMatch === false ? '不符合' : '待核实'}</strong></div>
          <div><span>服务形式</span><strong className={assessment.formatMatch === true ? 'match-ok' : assessment.formatMatch === false ? 'match-no' : 'match-pending'}>{assessment.formatMatch === true ? '符合' : assessment.formatMatch === false ? '不符合' : '待核实'}</strong></div>
          <div><span>资质核验</span><strong className={assessment.verified ? 'match-ok' : 'match-pending'}>{c.credentialVerification}</strong></div>
        </div>
        <div className="rule-candidate-facts">
          <span><UserCheck size={13}/>一线经验：{c.frontlineYears ?? '未提供'}{c.frontlineYears != null ? ' 年' : ''}</span>
          <span><Users size={13}/>青少年服务经验：{c.youthYears ?? '未提供'}{c.youthYears != null ? ' 年' : ''}</span>
          <span><CalendarDays size={13}/>当前承接：{c.load}</span>
        </div>
        {timeMatches.length > 0 ? <div className="rule-time-overlap"><CheckCircle2 size={14}/><span>登记时间初步交集：{timeMatches.join('、')}</span></div> : <div className="rule-time-empty"><Clock3 size={14}/><span>当前家庭时间偏好暂无登记交集；仍可由工作人员电话协调其他时间。</span></div>}
        {assessment.hardReasons.length > 0 && <div className="rule-reason-list"><strong>未满足条件</strong>{assessment.hardReasons.map((reason, i) => <span key={i}>· {reason}</span>)}</div>}
        {assessment.unknownReasons.length > 0 && <div className="rule-review-list"><strong>需要核实</strong>{assessment.unknownReasons.map((reason, i) => <span key={i}>· {reason}</span>)}</div>}
        <button className="profile-expand" onClick={() => setExpandedCounselor(isExpanded ? '' : c.id)}>{isExpanded ? '收起专业档案' : '查看专业档案'}<ChevronDown size={14} className={isExpanded ? 'rotate' : ''}/></button>
        {isExpanded && <div className="rule-profile-details">
          <div><span>资质类型</span><strong>{c.credentialName}</strong></div>
          <div><span>登记等级</span><strong>{c.credentialLevel}</strong></div>
          <div><span>资料来源</span><strong>{c.credentialIssuer}</strong></div>
          <div><span>登记服务对象</span><strong>{(c.ageGroups || []).join('、') || '待补充'}</strong></div>
          <div className="wide"><span>持续学习记录</span><strong>{c.learning} · 最近更新 {c.learningUpdated}</strong></div>
          <div className="wide"><span>专业督导</span><strong>{c.supervision}</strong></div>
          <div className="wide"><span>登记服务方向</span><strong>{c.serviceAreas.join('、')}</strong></div>
        </div>}
        <div className="rule-candidate-actions">
          <span className="rule-updated">资料更新：{c.updated} · 时间使用前需再次电话确认</span>
          <button className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}`} disabled={!canShortlist} onClick={() => toggleCandidate(c.id)}>{isSelected ? '已加入待联系' : canShortlist ? '加入待联系名单' : '不符合筛选条件'}</button>
        </div>
      </article>;
    };
    return <>
      <div className="page-intro"><div><div className="eyebrow">RULE-BASED DECISION SUPPORT</div><h1>专业匹配辅助</h1><p>根据工作人员人工确认的结构化需求，筛选咨询师候选人；最终决定由工作人员作出。</p></div><button className="btn btn-outline" onClick={() => setPage('counselors')}><Users size={16}/>管理咨询师资源</button></div>
      <div className="matching-principle-banner"><ShieldCheck size={19}/><div><strong>规则筛选，不使用 AI</strong><p>系统不读取家长原始描述、家庭结构、就诊经历或电话备注；不推断病情、不评估严重程度、不自动分配咨询师。资质等级、实践经验、持续学习和督导信息仅供工作人员核对，不生成综合分数。</p></div></div>
      <div className="matching-top-grid">
        <section className="panel matching-criteria-panel">
          <div className="panel-heading-inline"><div><div className="eyebrow">STAFF-CONFIRMED INPUT</div><h2>本次服务需求</h2><p>仅使用工作人员电话核实后确认的字段。</p></div><span className="criteria-lock"><ShieldCheck size={14}/>人工确认</span></div>
          <label className="field-label">选择预约记录</label>
          <select value={target.id} onChange={e => { const a = appointments.find(item => item.id === e.target.value); if (a) { setMatchAppointmentId(a.id); setMatchNeed(a.serviceNeed || ''); setMatchAge(a.age || ''); setMatchFormat(a.serviceFormat && a.serviceFormat !== '待确认' ? a.serviceFormat : '线下'); setMatchShortlist([]); } }}>
            {appointments.filter(a => !['已取消', '已确认'].includes(a.status)).map(a => <option key={a.id} value={a.id}>{a.shortId} · {a.id} · {a.status}</option>)}
          </select>
          <div className="matching-target-meta"><span>联系人</span><strong>{target.name} · {target.relation}</strong><span>预约年龄段</span><strong>{target.age || '待核实'}</strong><span>预约编号</span><strong>{target.id}</strong></div>
          <label className="field-label">电话核实后的服务需求分类</label>
          <select value={matchNeed} onChange={e => { setMatchNeed(e.target.value); setMatchShortlist([]); }}>
            <option value="">请选择已核实的需求分类</option>
            <option>青少年成长与适应</option><option>家庭关系与亲子沟通</option><option>青少年情绪支持</option><option>情绪与心理适应</option><option>学习与学校适应</option><option>其他 / 待进一步判断</option>
          </select>
          <label className="field-label">服务对象年龄段</label>
          <select value={matchAge} onChange={e => { setMatchAge(e.target.value); setMatchShortlist([]); }}>
            <option value="">待核实</option><option>6–11岁</option><option>12–15岁</option><option>16–18岁</option><option>其他</option>
          </select>
          <label className="field-label">服务形式</label>
          <select value={matchFormat} onChange={e => { setMatchFormat(e.target.value); setMatchShortlist([]); }}>
            <option>线下</option><option>线上</option><option>线下 / 线上</option><option>待确认</option>
          </select>
          <div className="matching-family-times"><span>家庭可接受时间（来自预约表单）</span><div>{(target.preferredSlots || []).length ? target.preferredSlots.map((slot, i) => <i key={`${slot}-${i}`}>{slot}</i>) : <small>尚未提供，需工作人员电话核实</small>}</div><small>这些时间仅用于比较时间交集，不参与专业能力判断。</small></div>
          <label className="verified-filter"><input type="checkbox" checked={requireVerified} onChange={e => { setRequireVerified(e.target.checked); setMatchShortlist([]); }}/>将“资质已核验”设为本次硬性筛选条件</label>
        </section>
        <section className="panel matching-rules-panel">
          <div className="eyebrow">MATCHING LOGIC</div><h2>筛选规则说明</h2>
          <div className="rule-block"><span className="rule-number">01</span><div><strong>硬性条件</strong><p>登记服务方向、服务对象范围、服务形式。只有满足已设置条件的咨询师才进入候选范围。</p></div></div>
          <div className="rule-block"><span className="rule-number">02</span><div><strong>人工核对信息</strong><p>资质类型与核验状态、一线经验、青少年服务经验、持续学习、专业督导、当前承接情况。</p></div></div>
          <div className="rule-block"><span className="rule-number">03</span><div><strong>时间协调</strong><p>家庭偏好与咨询师登记时间只展示初步交集；工作人员仍需电话确认是否承接及具体时间。</p></div></div>
          <div className="matching-rules-foot"><AlertCircle size={15}/><span>证书体系、等级门槛及服务能力标准尚待机构负责人确认。当前示例不把二级、三级换算成分数或排名。</span></div>
        </section>
      </div>
      <div className="matching-result-heading"><div><div className="eyebrow">CANDIDATE REVIEW</div><h2>候选咨询师</h2><p>结果按条件状态分组，不按分数排名。</p></div><div className="matching-counts"><span><b>{qualified.length}</b>符合条件</span><span><b>{review.length}</b>需核实</span><span><b>{excluded.length}</b>暂不符合</span></div></div>
      {!matchNeed || !matchAge ? <div className="resource-callout"><AlertCircle size={18}/><div><strong>请先补齐人工确认条件</strong><p>选择需求分类和服务对象年龄段后，系统才会运行结构化筛选。选择“其他 / 待进一步判断”时，不会自动推断专业方向。</p></div></div> : <>
        {qualified.length > 0 && <section className="matching-group"><div className="matching-group-title"><div><span className="group-dot good"/><strong>符合已设条件</strong><small>专业方向、服务对象范围及服务形式均符合当前筛选</small></div><b>{qualified.length}</b></div><div className="rule-candidate-grid">{qualified.map(candidateCard)}</div></section>}
        {review.length > 0 && <section className="matching-group"><div className="matching-group-title"><div><span className="group-dot review"/><strong>需要人工核实</strong><small>核心筛选条件未发现冲突，但部分档案信息尚未核验或补充</small></div><b>{review.length}</b></div><div className="rule-candidate-grid">{review.map(candidateCard)}</div></section>}
        {excluded.length > 0 && <section className="matching-group"><div className="matching-group-title"><div><span className="group-dot excluded"/><strong>暂不符合已设条件</strong><small>系统列明具体原因，不进入默认候选名单</small></div><b>{excluded.length}</b></div><div className="rule-candidate-grid">{excluded.map(candidateCard)}</div></section>}
      </>}
      <section className="panel shortlist-panel">
        <div className="panel-heading-inline"><div><div className="eyebrow">STAFF DECISION</div><h2>待联系名单</h2><p>加入名单仅表示工作人员准备进一步联系，不代表已分配或已承接。</p></div><span className="shortlist-count">{matchShortlist.length} 位候选人</span></div>
        {matchShortlist.length ? <div className="shortlist-chips">{matchShortlist.map(id => <span key={id}>咨询师 {id}<button onClick={() => toggleCandidate(id)} aria-label={`移除 ${id}`}><X size={12}/></button></span>)}</div> : <div className="shortlist-empty">尚未选择候选人。请从符合条件或需要人工核实的分组中加入。</div>}
        <label className="field-label">工作人员选择说明 <small>请勿填写患者原始描述或敏感个案细节</small></label>
        <textarea value={shortlistReason} onChange={e => setShortlistReason(e.target.value)} rows={2} placeholder="例如：服务方向和对象范围符合，资质资料需补充核验，拟电话确认承接意愿。"/>
        <div className="shortlist-actions"><span><ShieldCheck size={14}/>保存后仅记录在工作人员内部，不向家庭或咨询师自动发送。</span><button className="btn btn-primary" disabled={!matchShortlist.length || !shortlistReason.trim()} onClick={saveCandidateShortlist}>保存候选名单<ArrowRight size={15}/></button></div>
        {target.candidateShortlist?.length > 0 && <div className="saved-shortlist"><strong>已保存的候选记录</strong>{target.candidateShortlist.map((item, i) => <div key={`${item.counselor}-${i}`}><span>咨询师 {item.counselor}</span><em className="shortlist-state">{item.status}</em><small>{item.timeOptions?.length ? `时间初步交集：${item.timeOptions.join('、')}` : '暂无时间交集，需电话协调'}</small></div>)}</div>}
      </section>
      <div className="bottom-note"><ShieldCheck size={16}/><span>本模块为确定性规则筛选，不调用生成式 AI。所有咨询师资料均为虚构示例；正式使用前需由机构核验资质体系、服务边界、筛选规则和数据权限。</span></div>
    </>;
  };

  const renderCounselors = () => (
    <>
      <div className="page-intro"><div><div className="eyebrow">RESOURCE MANAGEMENT</div><h1>咨询师资源</h1><p>维护机构已有的服务范围、服务形式与时间信息，辅助工作人员人工筛选。</p></div><button className="btn btn-primary" onClick={() => notify('新增咨询师功能将在下一版加入')}><Plus size={17}/>新增咨询师</button></div>
      <div className="resource-callout"><ShieldCheck size={18}/><div><strong>人工匹配原则</strong><p>系统仅核对机构确认的服务方向、对象范围与服务形式；资质、实践经验、持续学习和督导信息供工作人员核实，不计算分数、不自动分配。实际可用时间需再次电话确认。</p></div></div>
      <section className="panel table-panel"><div className="table-heading"><div><h2>咨询师列表</h2><p>以下为虚构资源数据；服务方向和可用时间字段需由机构确认。</p></div><div className="search-box compact"><Search size={15}/><input value={counselorSearch} onChange={e => setCounselorSearch(e.target.value)} placeholder="搜索专业方向或编号"/></div></div>
        <div className="counselor-grid">{counselors.filter(c => `${c.id}${c.field}${c.credentialLevel}`.toLowerCase().includes(counselorSearch.toLowerCase())).map(c => <div className="counselor-card" key={c.id}><div className="counselor-head"><div className="avatar-circle">{c.id.slice(-1)}</div><div><strong>咨询师 {c.id}</strong><span>{c.field}</span></div><span className={`load-pill ${c.load === '较满' ? 'busy' : ''}`}>{c.load}</span></div><div className="counselor-meta"><span><CalendarDays size={14}/>可用时间</span><strong>{c.availability}</strong></div><div className="counselor-meta"><span><HeartHandshake size={14}/>服务形式</span><strong>{c.format}</strong></div><div className="counselor-specialties"><span>登记服务方向</span><div>{c.serviceAreas.map(area => <i key={area}>{area}</i>)}</div></div><div className="resource-profile-grid"><div><span>资质登记</span><strong>{c.credentialLevel}</strong><small>{c.credentialVerification}</small></div><div><span>一线经验</span><strong>{c.frontlineYears} 年</strong><small>青少年服务 {c.youthYears} 年</small></div><div><span>持续学习</span><strong>{c.learning}</strong><small>更新：{c.learningUpdated}</small></div><div><span>专业督导</span><strong>{c.supervision}</strong><small>需按机构资料核实</small></div></div><div className="counselor-foot"><span>最近更新时间：{c.updated}</span><span className="resource-stale">使用前需再次确认</span></div></div>)}</div>
      </section>
    </>
  );

  const renderHistory = () => {
    const getDescendants = (parentId) => appointments.filter(a => a.originalId === parentId).flatMap(child => [child, ...getDescendants(child.id)]);
    const roots = appointments.filter(a => !a.originalId && (a.status === '已取消' || appointments.some(child => child.originalId === a.id)));
    const chains = roots.map(root => [root, ...getDescendants(root.id)]);
    return <>
      <div className="page-intro"><div><div className="eyebrow">CHANGE & HISTORY</div><h1>取消与重新预约</h1><p>以预约链展示原预约与后续重新提交记录，避免历史信息断裂。</p></div></div>
      <div className="history-summary"><div><strong>{appointments.filter(a => a.status === '已取消').length}</strong><span>已取消原预约</span></div><div><strong>{appointments.filter(a => a.originalId).length}</strong><span>关联重新预约</span></div><div><strong>{chains.length}</strong><span>预约历史链</span></div></div>
      <section className="panel table-panel"><div className="table-heading"><div><h2>预约历史链</h2><p>每次重新提交都会生成新编号，原预约记录不会被覆盖。</p></div></div>
        <div className="history-chain-list">{chains.map((chain, index) => <div className="history-chain" key={chain[0].id}><div className="history-chain-heading"><div><span>历史链 {String(index + 1).padStart(2, '0')}</span><strong>{chain[0].name} · {chain.length} 条关联记录</strong></div><span className="history-chain-id">起始编号 {chain[0].shortId}</span></div><div className="history-chain-items">{chain.map((a, i) => <div className="history-chain-item" key={a.id}><div className="history-chain-marker"><span className={a.status === '已取消' ? 'cancelled' : 'active'}>{a.status === '已取消' ? <X size={12}/> : <Check size={12}/>}</span>{i < chain.length - 1 && <i/>}</div><div className="history-chain-content"><div className="history-row"><strong>{a.shortId} · {a.id}</strong><StatusPill status={a.status}/></div><p>{a.status === '已取消' ? '原预约已取消' : a.originalId ? `重新预约，关联上一条记录 ${a.originalId}` : '原始预约记录'}</p><small>提交时间：{a.submittedAt} · 当前负责人：{a.owner}</small><div className="history-chain-action"><span>{a.nextAction}</span><button className="text-button" onClick={() => {setSelectedId(a.id);setMatchCounselor(a.counselor ? a.counselor.replace('咨询师 ', '') : '');setMatchTime('');setDetailTab('overview');setPage('detail')}}>查看预约详情<ChevronRight size={14}/></button></div></div></div>)}</div></div>)}{!chains.length && <div className="empty-state">暂无取消或重新预约记录</div>}</div>
      </section>
    </>;
  };

  const renderFamily = () => {
    const activeLookup = lookupResult && lookupResult !== false ? appointments.find(a=>a.id===lookupResult.id) : null;
    return <div className="family-app">
      <div className="family-topbar"><div className="brand-mark small"><HeartHandshake size={19}/></div><div><strong>心能源</strong><span>青少年心理成长支持服务</span></div><button className="family-help" onClick={() => notify('如需帮助，请通过机构公布的官方联系方式联系工作人员。')}><CircleHelp size={18}/></button></div>
      {familyTab === 'home' && <>
        <div className="family-hero"><div className="hero-kicker">CARE · CONNECTION · SUPPORT</div><h1>让每一次求助，<br/>都得到及时回应。</h1><p>提交预约意向后，工作人员将通过电话与您联系，进一步了解服务需求。</p><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-sun"/><div className="art-leaf leaf-one"/><div className="art-leaf leaf-two"/></div></div>
        <div className="family-action-list"><button className="family-action-card primary-action" onClick={() => {setFamilyTab('form');setCreatedId('');setFamilyRebookFrom(null)}}><div className="family-action-icon"><CalendarDays size={21}/></div><div><strong>预约服务</strong><span>填写预约意向，等待工作人员联系</span></div><ChevronRight size={19}/></button><button className="family-action-card" onClick={() => {setFamilyTab('lookup');setLookupResult(null)}}><div className="family-action-icon soft"><ClipboardList size={21}/></div><div><strong>查询预约进度</strong><span>查看当前处理状态及后续安排</span></div><ChevronRight size={19}/></button></div>
        <div className="family-info-note"><ShieldCheck size={17}/><p>我们仅收集预约联系和服务协调所需的信息。请勿在表单中填写详细心理经历、诊断或病历。</p></div>
        <div className="family-footer">成都高新区心能源青少年发展中心<br/>公益心理支持服务</div>
      </>}
      {familyTab === 'form' && <div className="family-form-page"><button className="back-link" onClick={() => {setFamilyTab('home');setFamilyRebookFrom(null)}}><ArrowLeft size={16}/>返回首页</button><div className="family-page-title"><div className="eyebrow">APPOINTMENT REQUEST</div><h1>预约意向登记</h1><p>请填写以下基本信息，工作人员将在收到后与您联系。</p></div>
        {familyRebookFrom && <div className="rebook-banner"><RefreshCw size={17}/><div><strong>重新预约</strong><span>原预约 {familyRebookFrom} 已取消，请填写新的预约意向。</span></div></div>}
        <form className="family-form" onSubmit={submitFamilyForm}>
          <div className="form-section-title"><span>01</span><div><strong>联系人信息</strong><small>用于工作人员联系与预约确认</small></div></div>
          <label>联系人姓名 <em>*</em><input required value={familyForm.name} onChange={e => setFamilyForm({...familyForm, name: e.target.value})} placeholder="请输入联系人姓名"/></label>
          <label>与服务对象的关系<select value={familyForm.relation} onChange={e => setFamilyForm({...familyForm, relation: e.target.value})}><option>家长</option><option>其他监护人</option><option>本人</option><option>其他</option></select></label>
          <label>联系电话 <em>*</em><input required inputMode="tel" pattern="[0-9+() -]{7,20}" value={familyForm.phone} onChange={e => setFamilyForm({...familyForm, phone: e.target.value})} placeholder="请输入可联系的电话号码"/></label>
          <fieldset className="family-callback-field"><legend>方便接听电话的时间 <small className="optional-label">选填</small></legend><div className="family-time-pair"><label><span>开始时间</span><input type="time" value={familyForm.callbackStart} onChange={e => setFamilyForm({...familyForm, callbackStart: e.target.value})}/></label><label><span>结束时间</span><input type="time" value={familyForm.callbackEnd} onChange={e => setFamilyForm({...familyForm, callbackEnd: e.target.value})}/></label></div></fieldset>

          <div className="form-section-title"><span>02</span><div><strong>服务对象基本情况</strong><small>部分信息为选填，仅用于服务准备</small></div></div>
          <label>服务对象年龄段 <em>*</em><select required value={familyForm.age} onChange={e => setFamilyForm({...familyForm, age: e.target.value})}><option value="">请选择年龄段</option><option>6–11岁</option><option>12–15岁</option><option>16–18岁</option><option>其他</option></select></label>
          <label>家庭基本结构 <small className="optional-label">选填</small><select value={familyForm.family} onChange={e => setFamilyForm({...familyForm, family: e.target.value})}><option value="">暂不填写</option><option>双亲共同照护</option><option>单亲照护</option><option>祖辈或其他亲属主要照护</option><option>其他</option></select></label>
          <label>是否有过心理咨询或精神心理科就诊经历 <small className="optional-label">选填</small><select value={familyForm.history} onChange={e => setFamilyForm({...familyForm, history: e.target.value})}><option value="">暂不填写</option><option>有</option><option>没有</option><option>不方便填写</option></select></label>
          <div className="sensitive-note"><ShieldCheck size={16}/><p>家庭结构及既往就诊经历属于敏感信息，均为选填。不会自动向咨询师展示，工作人员仅在必要时按权限查看。</p></div>

          <div className="form-section-title"><span>03</span><div><strong>预约时间偏好</strong><small>提供多个可接受时间，有助于工作人员协调安排</small></div></div>
          <label>首选预约日期 <em>*</em><input required type="date" min={localDateISO()} value={familyForm.date} onChange={e => setFamilyForm({...familyForm, date: e.target.value})}/></label>
          <div className="family-time-pair"><label>首选开始时间 <em>*</em><input required type="time" value={familyForm.startTime} onChange={e => setFamilyForm({...familyForm, startTime: e.target.value})}/></label><label>首选结束时间 <em>*</em><input required type="time" value={familyForm.endTime} onChange={e => setFamilyForm({...familyForm, endTime: e.target.value})}/></label></div>
          <div className="alternative-times-field">
            <div className="alternative-times-heading"><div><strong>其他可接受时间</strong><small>选填 · 最多添加 2 个备选时间范围</small></div>{familyForm.alternatives.length < 2 && <button type="button" className="add-alternative" onClick={() => setFamilyForm(prev => ({...prev, alternatives: [...prev.alternatives, {date: '', start: '', end: ''}]}))}><Plus size={14}/>添加时间</button>}</div>
            {familyForm.alternatives.map((item, index) => <div className="alternative-time-row exact-time-row" key={index}>
              <div><small>备选日期 {index + 1}</small><input aria-label={`备选时间 ${index + 1} 日期`} required type="date" min={localDateISO()} value={item.date} onChange={e => setFamilyForm(prev => ({...prev, alternatives: prev.alternatives.map((alt, i) => i === index ? {...alt, date: e.target.value} : alt)}))}/></div>
              <div><small>开始</small><input aria-label={`备选时间 ${index + 1} 开始时间`} required type="time" value={item.start} onChange={e => setFamilyForm(prev => ({...prev, alternatives: prev.alternatives.map((alt, i) => i === index ? {...alt, start: e.target.value} : alt)}))}/></div>
              <div><small>结束</small><input aria-label={`备选时间 ${index + 1} 结束时间`} required type="time" value={item.end} onChange={e => setFamilyForm(prev => ({...prev, alternatives: prev.alternatives.map((alt, i) => i === index ? {...alt, end: e.target.value} : alt)}))}/></div>
              <button type="button" className="remove-alternative" aria-label="删除备选时间" onClick={() => setFamilyForm(prev => ({...prev, alternatives: prev.alternatives.filter((_, i) => i !== index)}))}><X size={16}/></button>
            </div>)}
            {familyForm.alternatives.length === 0 && <p className="field-hint">可以补充其他日期及具体起止时间，方便工作人员比较时间交集。</p>}
          </div>
          <label>时间灵活程度 <em>*</em><select required value={familyForm.flexibility} onChange={e => setFamilyForm({...familyForm, flexibility: e.target.value})}><option value="">请选择</option><option>固定时间</option><option>同日可调整</option><option>日期可调整</option><option>较灵活，可协商</option></select></label>
          <div className="consent-box"><label className="consent-label"><input type="checkbox" required checked={familyForm.consent} onChange={e => setFamilyForm({...familyForm, consent: e.target.checked})}/><span>我已阅读信息使用说明，并同意机构为预约联系及服务协调处理上述必要信息。</span></label><small>请勿提交详细心理经历、诊断、用药或病历资料。</small></div>
          <button className="btn btn-primary family-submit" type="submit">提交预约意向<ArrowRight size={17}/></button>
        </form>
      </div>}
      {familyTab === 'success' && <div className="family-result-page"><div className="success-illustration"><div><Check size={34}/></div></div><div className="eyebrow">REQUEST RECEIVED</div><h1>预约意向已提交</h1><p>工作人员将在核实信息后通过电话与您联系，请留意来电。</p><div className="request-number"><span>预约编号</span><strong>{createdId}</strong><button onClick={() => {navigator.clipboard?.writeText(createdId);notify('预约编号已复制')}}>复制</button></div><div className="public-progress-card"><div className="progress-line"><span className="progress-check"><Check size={13}/></span><div><strong>已收到预约意向</strong><small>工作人员将尽快联系您</small></div></div><div className="progress-line inactive"><span className="progress-hollow"/><div><strong>工作人员联系与核实</strong><small>工作人员将通过预留电话与您联系</small></div></div><div className="progress-line inactive"><span className="progress-hollow"/><div><strong>协调服务安排</strong><small>后续进度将在查询页面更新</small></div></div></div><button className="btn btn-primary full" onClick={() => {setLookupId(createdId);setLookupPhone(familyForm.phone.slice(-4));setFamilyTab('lookup');setLookupResult(null)}}>查看预约进度</button><button className="btn btn-text full" onClick={() => setFamilyTab('home')}>返回首页</button></div>}
      {familyTab === 'lookup' && <div className="family-form-page"><button className="back-link" onClick={() => setFamilyTab('home')}><ArrowLeft size={16}/>返回首页</button><div className="family-page-title"><div className="eyebrow">REQUEST TRACKING</div><h1>查询预约进度</h1><p>请输入预约编号及预留手机号后四位进行查询。</p></div><form className="family-form lookup-form" onSubmit={lookupAppointment}><label>预约编号<input required value={lookupId} onChange={e => setLookupId(e.target.value)} placeholder="例如：XY20261204-001"/></label><label>预留手机号后四位<input required maxLength={4} inputMode="numeric" pattern="[0-9]{4}" value={lookupPhone} onChange={e => setLookupPhone(e.target.value)} placeholder="请输入后四位数字"/></label><button className="btn btn-primary family-submit" type="submit">查询进度<ArrowRight size={17}/></button><div className="demo-hint">演示查询：A001 对应编号 XY20261204-001，手机号后四位 1234。</div></form>
        {lookupResult === false && <div className="lookup-error"><AlertCircle size={17}/>未找到匹配记录，请核对预约编号和手机号后四位。</div>}
        {activeLookup && <div className="lookup-result"><div className="lookup-result-head"><div><span>预约编号</span><strong>{activeLookup.id}</strong></div><span className={`public-status-tag ${activeLookup.status === '已确认' ? 'success' : activeLookup.status === '已取消' ? 'muted' : 'progress'}`}>{activeLookup.publicStatus}</span></div>{activeLookup.confirmedTime&&activeLookup.status==='已确认'&&<div className="public-status-box"><span>确认安排</span><strong>{activeLookup.counselor} · {activeLookup.confirmedTime}</strong></div>}<div className="current-public-status"><span>当前进度</span><strong>{activeLookup.publicStatus}</strong><p>{activeLookup.status === '已确认' ? '请按照工作人员电话告知的安排参加服务。' : activeLookup.status === '已取消' ? '原预约已结束。如仍有预约需求，可以重新提交预约意向。' : '工作人员将通过预留电话与您联系，请留意来电。'}</p></div><div className="public-progress-card">{getFamilyProgress(activeLookup).map((step, i) => <div className={`progress-line ${step.done ? '' : 'inactive'} ${step.current ? 'current' : ''}`} key={i}><span className={step.done ? 'progress-check' : 'progress-hollow'}>{step.done && <Check size={13}/>}</span><div><strong>{step.title}</strong><small>{step.detail}</small></div></div>)}</div>{activeLookup.status !== '已取消' && <div className="family-info-note"><Clock3 size={16}/><p>如需调整预约时间，请联系工作人员。按照当前机构流程，时间变更需要取消原预约并重新提交。</p></div>}{activeLookup.status !== '已取消' && <button className="btn btn-outline full cancel-rebook" onClick={() => setCancelTarget(activeLookup)}>取消原预约并重新提交</button>}{activeLookup.status === '已取消' && <button className="btn btn-primary full" onClick={() => openRebookForm(activeLookup)}>重新提交预约意向</button>}</div>}
      </div>}
      <div className="family-bottom-nav"><button className={familyTab === 'home' ? 'active' : ''} onClick={() => setFamilyTab('home')}><Home size={18}/><span>首页</span></button><button className={['form','success'].includes(familyTab) ? 'active' : ''} onClick={() => setFamilyTab('form')}><CalendarDays size={18}/><span>预约服务</span></button><button className={familyTab === 'lookup' ? 'active' : ''} onClick={() => {setFamilyTab('lookup');setLookupResult(null)}}><ClipboardList size={18}/><span>进度查询</span></button></div>
    </div>;
  };

  if(mode==='entry')return <RoleEntry onFamily={()=>{setMode('family');setFamilyTab('home')}} onActivate={(role,profile)=>{if(role==='staff')return null;const id='C'+String(Math.max(0,...counselors.map(c=>Number(c.id.slice(1))||0))+1).padStart(2,'0');setCounselors(prev=>[...prev,{...initialCounselors[1],id,name:profile.name,field:profile.serviceAreas[0],serviceAreas:profile.serviceAreas,ageGroups:profile.ageGroups,formats:profile.formats,format:profile.formats.join(' / '),specialtyIds:[],introduction:'新激活的虚拟咨询师资料，服务信息待机构核实。',credentialVerification:'待机构核验',weeklyAvailability:[],availabilitySlots:[],availability:'尚未设置每周参考时间',accepting:true,updated:'刚刚'}]);return id}} onEnter={(role,account)=>{setWorkAccount(account);if(role==='staff'){setPage('overview');setMode('staff')}else{setCounselorId(account.counselorId||'C02');setMode('counselor')}}}/>;
  return <div className={mode === 'staff' ? 'app-shell staff-mode' : mode==='counselor'?'app-shell counselor-mode':'app-shell family-mode'}>
    <header className="topbar"><div className="topbar-brand"><div className="brand-mark"><HeartHandshake size={20}/></div><div><strong>心能源</strong><span>预约协同平台</span></div></div><div className="topbar-right"><button className="mode-switch" onClick={()=>setMode('entry')}>选择工作身份</button><button className="mode-switch" onClick={()=>setMode('counselor')}>咨询师端</button><span className="demo-label"><span/>v0.7 · 时间表优化</span><button className="mode-switch" onClick={() => {setMode(mode === 'staff' ? 'family' : 'staff'); if (mode === 'staff') setFamilyTab('home');}}>{mode === 'staff' ? <><Smartphone size={16}/>家庭端预览</> : <><LayoutDashboard size={16}/>工作人员端</>}</button><button className="mode-switch" onClick={()=>{if(window.confirm('重置全部虚构预约、咨询师资料和邀约？')){localStorage.removeItem('xinyuan-prototype-accounts-v1');setAppointments(normalizedInitialAppointments);setInvitations([]);setCounselors(initialCounselors);setMode('staff');setPage('overview');setDetailTab('overview')}}}>重置演示数据</button><div className="user-avatar" title={workAccount?.name||'演示账号'}>{workAccount?.name?.slice(0,1)||'林'}</div></div></header>
    {mode === 'staff' ? <div className="staff-layout"><aside className="sidebar"><div className="sidebar-label">工作空间</div><button className={`nav-item ${page === 'overview' || page === 'detail' ? 'active' : ''}`} onClick={() => setPage('overview')}><LayoutDashboard size={18}/>预约工作台</button><button className={`nav-item ${page === 'time' ? 'active' : ''}`} onClick={() => setPage('time')}><CalendarClock size={18}/>时间管理</button><button className={`nav-item ${page === 'counselors' ? 'active' : ''}`} onClick={() => setPage('counselors')}><Users size={18}/>咨询师资源</button><div className="sidebar-divider"/><div className="sidebar-label">系统</div><button className="nav-item" onClick={() => notify('设置功能将在后续版本完善')}><Settings size={18}/>系统设置</button><div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><CircleHelp size={17}/></div><strong>需要帮助？</strong><span>查看操作说明与使用规范</span><button onClick={() => notify('本 Demo 暂无完整使用手册')}>查看说明<ArrowRight size={13}/></button></div><div className="profile-row"><div className="profile-avatar">林</div><div><strong>林老师</strong><span>机构工作人员</span></div><MoreHorizontal size={18}/></div></div></aside><main className="main-content"><div className="content-topline"><div className="breadcrumb">工作空间 <ChevronRight size={13}/> {page === 'counselors' ? '咨询师资源' : page === 'time' ? '时间管理' : page === 'detail' ? '预约工作台 / 预约详情' : '预约工作台'}</div><div className="topline-right"><span><span className="online-dot"/>系统运行正常</span><button className="icon-button" onClick={() => notify('目前没有新的系统通知')}><Bell size={17}/><i/></button></div></div>
      {page === 'overview' && renderOverview()}
      {page === 'detail' && <><div className="page-intro detail-page-intro"><div><button className="back-link desktop-back" onClick={() => setPage('overview')}><ArrowLeft size={15}/>返回预约列表</button><div className="eyebrow">APPOINTMENT / DETAIL</div><h1>预约处理详情 · {selected.shortId}</h1><p>在当前预约内完成需求核实、咨询师匹配、邀约与后续确认。</p></div><button className="btn btn-outline" onClick={() => notify('已生成演示用预约摘要')}><FileText size={16}/>导出摘要</button></div><div className="detail-workspace-tabs"><button className={detailTab==='overview'?'active':''} onClick={()=>setDetailTab('overview')}>处理概况</button><button className={detailTab==='matching'?'active':''} onClick={()=>{setMatchAppointmentId(selected.id);setMatchNeed(selected.serviceNeed||'');setMatchAge(selected.age||'');setMatchFormat(selected.serviceFormat&&selected.serviceFormat!=='待确认'?selected.serviceFormat:'线下');setDetailTab('matching')}}>咨询师匹配</button><button className={detailTab==='history'?'active':''} onClick={()=>setDetailTab('history')}>预约历史</button></div>{detailTab==='overview'?renderStaffDetail():detailTab==='matching'?<StaffMatching draftState={matchingDrafts[selected.id]} onDraftChange={draft=>setMatchingDrafts(prev=>({...prev,[selected.id]:draft}))} candidateIds={(selected.candidateShortlist||[]).map(c=>c.counselor)} key={selected.id} initialId={selected.id} lockAppointment requests={[{id:selected.id,shortId:selected.shortId,status:selected.status,age:selected.age,serviceNeed:selected.serviceNeed,serviceFormat:selected.serviceFormat,preferredSlots:selected.preferredSlots}]} counselors={counselors} overlaps={counselorTimeMatches} onDetail={()=>setDetailTab('overview')} onSave={(id,cid,payload)=>{updateAppointment(id,a=>({...a,age:payload.age,serviceNeed:payload.need,serviceFormat:payload.format,candidateShortlist:[...(a.candidateShortlist||[]).filter(c=>c.counselor!==cid),{counselor:cid,timeOptions:payload.slots,criteria:{age:payload.age,serviceNeed:payload.need,format:payload.format},status:'待工作人员电话联系'}],matchingRecords:[...(a.matchingRecords||[]),{counselor:cid,timeOptions:payload.slots,status:'待工作人员电话联系'}],logs:[...a.logs,{time:'刚刚',type:'专业匹配候选名单',result:'工作人员将咨询师 '+cid+' 加入候选名单，尚未发送邀约。'}]}));notify('已加入候选名单；可在时间管理中查看交集并发出邀约')}}/>:renderHistory()}</>}
      {page === 'time' && <TimeManagement appointments={appointments} counselors={counselors} invitations={invitations} setInvitations={setInvitations} selectedId={timeTargetId} onOpenAppointment={id=>{setSelectedId(id);setDetailTab('overview');setPage('detail')}} onUpdateAppointment={updateAppointment} notify={notify}/>}
      {page === 'counselors' && <CounselorDirectory counselors={counselors} onMatch={()=>openMatching(selected.id)}/>}
      <footer className="app-footer"><span>心能源预约协同平台 · Prototype v0.7</span><span>请勿录入真实个案信息</span></footer></main></div> : mode==='counselor'?<CounselorPortal counselorId={counselorId} setCounselorId={setCounselorId} counselors={counselors} setCounselors={setCounselors} invitations={invitations} setInvitations={setInvitations} appointments={appointments} notify={notify} onReply={(id,cid,status)=>updateAppointment(id,a=>({...a,logs:[...a.logs,{time:'刚刚',type:'咨询师邀约回复',result:`咨询师 ${cid} 回复：${status}`}],nextAction:status==='愿意承接'?'咨询师已反馈承接意向，工作人员需核对时间并与家庭确认':'咨询师暂无法承接，请继续联系其他候选人'}))}/>: <div className="family-preview-wrap"><div className="preview-label"><Smartphone size={14}/>家庭端移动体验预览 <span>响应式 H5</span></div>{renderFamily()}</div>}
    {showNewAppointment && <div className="modal-backdrop" onClick={() => setShowNewAppointment(false)}><div className="modal-card" onClick={e => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">MANUAL ENTRY</div><h2>新建预约记录</h2></div><button className="icon-button" onClick={() => setShowNewAppointment(false)}><X size={18}/></button></div><p>该入口用于工作人员根据机构提供的脱敏样例手动录入，不代表已连接外部预约工具。</p><button className="btn btn-primary full" onClick={() => {setShowNewAppointment(false);setMode('family');setFamilyTab('form')}}>打开家庭端预约表单</button></div></div>}
    {cancelTarget && <div className="modal-backdrop" onClick={() => setCancelTarget(null)}><div className="modal-card cancel-confirm-modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">CANCEL & REBOOK</div><h2>确认取消原预约？</h2></div><button className="icon-button" onClick={() => setCancelTarget(null)}><X size={18}/></button></div><p>按照机构当前流程，预约时间变更需要先取消原预约，再重新提交预约意向。取消后，原预约将保留为历史记录，并生成新的预约编号用于后续处理。</p><div className="cancel-target-summary"><span>当前预约</span><strong>{cancelTarget.id}</strong></div><div className="modal-actions"><button className="btn btn-outline" onClick={() => setCancelTarget(null)}>暂不取消</button><button className="btn btn-primary" onClick={confirmCancelAndRebook}>确认取消并重新预约</button></div></div></div>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

export default App;
