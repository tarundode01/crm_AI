import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Plus,
  Send,
  Video,
  X,
} from 'lucide-react';

interface ActivitiesViewProps {
  mode: 'tasks' | 'followups' | 'meetings' | 'calls';
  tasks: any[];
  followUps: any[];
  meetings: any[];
  calls: any[];
  leads: any[];
  reportingManagerName?: string;
  onCreateTask: (payload: any) => Promise<void>;
  onUpdateTask: (id: string, payload: any) => Promise<void>;
  onCreateFollowUp: (payload: any) => Promise<void>;
  onFollowUpAction: (id: string, payload: any) => Promise<void>;
  onCreateMeeting: (payload: any) => Promise<void>;
  onMeetingAction: (id: string, payload: any) => Promise<void>;
  onLogCall: (payload: any) => Promise<void>;
  onSendCallToSenior?: (callId: string, note?: string) => Promise<void>;
}

const LEAD_STAGES = [
  'Contacted',
  'Interested',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  mode,
  tasks,
  followUps,
  meetings,
  calls,
  leads,
  onCreateTask,
  onUpdateTask,
  onCreateFollowUp,
  onFollowUpAction,
  onCreateMeeting,
  onMeetingAction,
  onLogCall,
  reportingManagerName,
  onSendCallToSenior,
}) => {
  const [callSearch, setCallSearch] = useState('');
  const [callViewMode, setCallViewMode] = useState<'table' | 'cards'>('table');
  const [fuSearch, setFuSearch] = useState('');
  const [fuViewMode, setFuViewMode] = useState<'table' | 'cards'>('table');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskViewMode, setTaskViewMode] = useState<'table' | 'cards'>('table');
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  const [completingFu, setCompletingFu] = useState<any | null>(null);
  const [fuCompletion, setFuCompletion] = useState({
    contacted: true,
    customerResponse: 'Positive & Reviewing',
    summary: '',
    interestLevel: 'High',
    nextAction: 'Send revised proposal',
    nextFollowUpDate: '',
    updatedLeadStatus: '',
  });

  const [rescheduleItem, setRescheduleItem] = useState<{ kind: 'followup' | 'meeting'; item: any } | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [rescheduleTime, setRescheduleTime] = useState('11:30 AM');
  const [rescheduleReason, setRescheduleReason] = useState('Customer requested alternate slot');
  const [rescheduleSaving, setRescheduleSaving] = useState(false);

  const [momModal, setMomModal] = useState<{ meeting: any; summary: string; outcome: string } | null>(null);

  const [taskForm, setTaskForm] = useState({
    title: '',
    taskType: 'Customer Call',
    priority: 'High',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '04:00 PM',
    leadId: '',
    customerName: '',
    description: '',
  });
  const [fuForm, setFuForm] = useState({
    leadId: '',
    customerName: '',
    phone: '',
    followUpDate: new Date().toISOString().split('T')[0],
    followUpTime: '11:30 AM',
    followUpType: 'Phone Call',
    note: '',
    expectedOutcome: 'Confirm budget & next milestone',
  });
  const [mtgForm, setMtgForm] = useState({
    title: '',
    leadId: '',
    customerName: '',
    meetingType: 'Product Demo',
    date: new Date().toISOString().split('T')[0],
    startTime: '03:00 PM',
    endTime: '03:45 PM',
    location: 'Google Meet',
    agenda: 'Live product walkthrough & commercial Q&A',
  });
  const [callForm, setCallForm] = useState({
    leadId: '',
    customerName: '',
    phone: '',
    direction: 'Outgoing',
    durationSeconds: '240',
    outcome: 'Connected',
    notes: '',
  });

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return tasks;
    if (filter === 'overdue') {
      return tasks.filter((t) => t.status !== 'Completed' && new Date(t.dueDate) < new Date());
    }
    return tasks.filter((t) => t.status?.toLowerCase() === filter);
  }, [tasks, filter]);

  const filteredFollowUps = useMemo(() => {
    if (filter === 'all') return followUps;
    if (filter === 'overdue') {
      return followUps.filter((f) => f.status !== 'Completed' && new Date(f.followUpDate) < new Date());
    }
    if (filter === 'today') {
      const today = new Date().toDateString();
      return followUps.filter((f) => new Date(f.followUpDate).toDateString() === today);
    }
    return followUps.filter((f) => f.status?.toLowerCase() === filter);
  }, [followUps, filter]);

  const filteredCalls = useMemo(() => {
    if (filter === 'all') return calls;
    return calls.filter((c) => c.outcome?.toLowerCase().includes(filter) || c.direction?.toLowerCase() === filter);
  }, [calls, filter]);

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'tasks') await onCreateTask(taskForm);
    if (mode === 'followups') await onCreateFollowUp(fuForm);
    if (mode === 'meetings') await onCreateMeeting(mtgForm);
    if (mode === 'calls') {
      await onLogCall({ ...callForm, durationSeconds: Number(callForm.durationSeconds) || 0 });
    }
    setShowCreate(false);
  };

  const handleCompleteFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingFu) return;
    await onFollowUpAction(completingFu._id, { action: 'complete', ...fuCompletion });
    setCompletingFu(null);
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleItem || rescheduleSaving) return;
    setRescheduleSaving(true);
    try {
      if (rescheduleItem.kind === 'followup') {
        await onFollowUpAction(rescheduleItem.item._id, {
          action: 'reschedule',
          newDate: rescheduleDate,
          newTime: rescheduleTime,
          reason: rescheduleReason,
        });
      } else {
        await onMeetingAction(rescheduleItem.item._id, {
          action: 'reschedule',
          date: rescheduleDate,
          startTime: rescheduleTime,
        });
      }
      setRescheduleItem(null);
    } finally {
      setRescheduleSaving(false);
    }
  };

  const titles: Record<ActivitiesViewProps['mode'], { title: string; sub: string; btn: string }> = {
    tasks: { title: 'My Tasks & Daily Execution', sub: 'Assigned & personal sales tasks with overdue alerts & completion notes', btn: 'Add Task' },
    followups: { title: 'Scheduled Customer Follow-ups', sub: 'Manage Today, Upcoming, Overdue & Rescheduled follow-ups with outcome logging', btn: 'Schedule Follow-up' },
    meetings: { title: 'My Meetings & Demos', sub: 'Online/offline demos, client sync links, rescheduling & MoM recording', btn: 'Schedule Meeting' },
    calls: { title: 'Call History & Activity Logs', sub: 'Outgoing & incoming call logs, durations, outcomes & automatic lead timeline sync', btn: 'Log Call Activity' },
  };

  const tabs =
    mode === 'followups'
      ? [
          { k: 'all', l: 'All' },
          { k: 'today', l: 'Today' },
          { k: 'overdue', l: 'Overdue' },
          { k: 'completed', l: 'Completed' },
        ]
      : mode === 'tasks'
        ? [
            { k: 'all', l: 'All' },
            { k: 'pending', l: 'Pending' },
            { k: 'overdue', l: 'Overdue' },
            { k: 'completed', l: 'Completed' },
          ]
        : mode === 'calls'
          ? [
              { k: 'all', l: 'All' },
              { k: 'outgoing', l: 'Outgoing' },
              { k: 'incoming', l: 'Incoming' },
              { k: 'not answered', l: 'Missed' },
            ]
          : [{ k: 'all', l: 'All Meetings' }];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="sales-header-card">
        <div>
          <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 900, color: '#0E1828' }}>{titles[mode].title}</h2>
          <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748B' }}>{titles[mode].sub}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div className="sales-pill-tabs">
            {tabs.map((tab) => (
              <button key={tab.k} type="button" onClick={() => setFilter(tab.k)} className={`sales-pill-tab ${filter === tab.k ? 'active' : ''}`}>
                {tab.l}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setShowCreate(true)} className="sales-btn-primary">
            <Plus size={14} /> {titles[mode].btn}
          </button>
        </div>
      </div>

      {/* TASKS */}
      {mode === 'tasks' && (() => {
        const q = taskSearch.trim().toLowerCase();
        const visibleTasks = q
          ? filteredTasks.filter((t) =>
              `${t.taskId || ''} ${t.title || ''} ${t.taskType || ''} ${t.priority || ''} ${t.customer?.name || ''}`
                .toLowerCase()
                .includes(q)
            )
          : filteredTasks;
        const pendingCount = filteredTasks.filter((t) => t.status !== 'Completed').length;
        const overdueCount = filteredTasks.filter((t) => t.status !== 'Completed' && new Date(t.dueDate) < new Date()).length;
        const completedCount = filteredTasks.filter((t) => t.status === 'Completed').length;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 4 Task Analytics KPI Cards */}
            <div className="sales-hero-4 sales-stagger">
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF6FA 0%, #FFFFFF 100%)', border: '1px solid #EAD5E2', borderLeft: '4px solid #803160', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#803160', textTransform: 'uppercase' }}>TOTAL TASKS</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{filteredTasks.length}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Assigned & personal</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)', border: '1px solid #CFE2FF', borderLeft: '4px solid #2563EB', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1D4ED8', textTransform: 'uppercase' }}>PENDING EXECUTION</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{pendingCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Active action items</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)', border: '1px solid #FECDD3', borderLeft: '4px solid #E11D48', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#BE123C', textTransform: 'uppercase' }}>OVERDUE SLA</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#BE123C', marginTop: '4px' }}>{overdueCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Requires attention</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>COMPLETED</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{completedCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Closed tasks</div>
              </div>
            </div>

            {/* Search & Table / Cards Switcher */}
            <div className="sales-surface" style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type="text"
                className="sales-input"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search task ID, title, priority, type, or customer..."
                style={{ flex: '1 1 240px' }}
              />
              <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: '#F5EEF2', padding: '4px', borderRadius: '10px', border: '1px solid #E7D6E0' }}>
                <button type="button" onClick={() => setTaskViewMode('table')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: taskViewMode === 'table' ? '#FFFFFF' : 'transparent', color: taskViewMode === 'table' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Table
                </button>
                <button type="button" onClick={() => setTaskViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: taskViewMode === 'cards' ? '#FFFFFF' : 'transparent', color: taskViewMode === 'cards' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Cards
                </button>
              </div>
            </div>

            {visibleTasks.length === 0 ? (
              <div className="sales-surface sales-card-anim" style={{ padding: '40px 24px', textAlign: 'center', border: '1.5px dashed #DFC9D6', color: '#64748B' }}>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828' }}>No tasks in this view</div>
                <p style={{ margin: '4px 0 12px', fontSize: '12.5px' }}>
                  Create your first sales task to track daily execution, client deliverables, and SLA deadlines.
                </p>
                <button type="button" onClick={() => setShowCreate(true)} className="sales-btn-primary">
                  <Plus size={14} /> Add Task
                </button>
              </div>
            ) : taskViewMode === 'table' ? (
              <div className="sales-table-wrap sales-card-anim">
                <table className="sales-table">
                  <thead>
                    <tr>
                      <th>Task ID</th>
                      <th>Title & Account</th>
                      <th>Priority & Type</th>
                      <th>Due Schedule</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTasks.map((t) => {
                      const isDone = t.status === 'Completed';
                      const isOverdue = !isDone && new Date(t.dueDate) < new Date();
                      return (
                        <tr key={t._id}>
                          <td style={{ fontWeight: 800, color: '#803160' }}>{t.taskId}</td>
                          <td>
                            <div style={{ fontWeight: 800, color: isDone ? '#94A3B8' : '#0E1828', textDecoration: isDone ? 'line-through' : 'none' }}>{t.title}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>Customer: {t.customer?.name || 'Internal'}</div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: t.priority === 'High' || t.priority === 'Urgent' ? '#FFE4E6' : '#F1F5F9', color: t.priority === 'High' || t.priority === 'Urgent' ? '#BE123C' : '#475569' }}>
                                {t.priority}
                              </span>
                              <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#FEF3C7', color: '#92400E' }}>
                                {t.taskType}
                              </span>
                            </div>
                          </td>
                          <td style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                            {new Date(t.dueDate).toLocaleDateString()} • {t.dueTime}
                          </td>
                          <td>
                            {isDone ? (
                              <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', background: '#DCFCE7', color: '#166534' }}>Completed</span>
                            ) : isOverdue ? (
                              <span style={{ fontSize: '10.5px', fontWeight: 900, padding: '3px 9px', borderRadius: '999px', background: '#E11D48', color: '#FFFFFF' }}>Overdue</span>
                            ) : (
                              <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', background: '#EFF6FF', color: '#1D4ED8' }}>{t.status || 'Pending'}</span>
                            )}
                          </td>
                          <td>
                            {!isDone ? (
                              <button type="button" onClick={() => onUpdateTask(t._id, { status: 'Completed', completionNotes: 'Completed via portal' })} className="sales-btn-emerald">
                                <CheckCircle2 size={13} /> Complete
                              </button>
                            ) : (
                              <span style={{ fontSize: '12px', fontWeight: 800, color: '#15803D', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <CheckCircle2 size={14} /> Done
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="sales-customer-grid sales-stagger">
                {visibleTasks.map((t, idx) => {
                  const isDone = t.status === 'Completed';
                  const isOverdue = !isDone && new Date(t.dueDate) < new Date();
                  return (
                    <div key={t._id} className="sales-card-anim sales-sheen-card" style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '16px', border: '1px solid #E8DCE4', borderTop: '4px solid #803160', display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: `${idx * 55}ms` }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', fontWeight: 900, color: '#803160' }}>{t.taskId}</span>
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: t.priority === 'High' || t.priority === 'Urgent' ? '#FFE4E6' : '#F1F5F9', color: t.priority === 'High' || t.priority === 'Urgent' ? '#BE123C' : '#475569' }}>{t.priority}</span>
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#FEF3C7', color: '#92400E' }}>{t.taskType}</span>
                        {isOverdue && <span style={{ fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '999px', background: '#E11D48', color: '#FFFFFF' }}>Overdue</span>}
                      </div>
                      <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, textDecoration: isDone ? 'line-through' : 'none', color: isDone ? '#94A3B8' : '#0F172A' }}>{t.title}</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                        Customer: {t.customer?.name || 'Internal'} • Due: {new Date(t.dueDate).toLocaleDateString()} at {t.dueTime}
                      </p>
                      <div>
                        {!isDone ? (
                          <button type="button" onClick={() => onUpdateTask(t._id, { status: 'Completed', completionNotes: 'Completed via portal' })} className="sales-btn-emerald">
                            <CheckCircle2 size={14} /> Complete
                          </button>
                        ) : (
                          <span style={{ fontSize: '12px', fontWeight: 800, color: '#15803D', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <CheckCircle2 size={15} /> Completed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* FOLLOW-UPS */}
      {mode === 'followups' && (() => {
        const q = fuSearch.trim().toLowerCase();
        const visibleFus = q
          ? filteredFollowUps.filter((f) =>
              `${f.followUpId || ''} ${f.customerName || ''} ${f.phone || ''} ${f.followUpType || ''} ${f.note || ''}`
                .toLowerCase()
                .includes(q)
            )
          : filteredFollowUps;
        const pendingCount = filteredFollowUps.filter((f) => f.status !== 'Completed').length;
        const overdueCount = filteredFollowUps.filter((f) => f.status !== 'Completed' && new Date(f.followUpDate) < new Date()).length;
        const completedCount = filteredFollowUps.filter((f) => f.status === 'Completed').length;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 4 Follow-up Analytics KPI Cards */}
            <div className="sales-hero-4 sales-stagger">
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF6FA 0%, #FFFFFF 100%)', border: '1px solid #EAD5E2', borderLeft: '4px solid #803160', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#803160', textTransform: 'uppercase' }}>TOTAL FOLLOW-UPS</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{filteredFollowUps.length}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Scheduled outreach</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF8EE 0%, #FFFFFF 100%)', border: '1px solid #F2DFB6', borderLeft: '4px solid #B58A45', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#9A6715', textTransform: 'uppercase' }}>PENDING / DUE</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#9A6715', marginTop: '4px' }}>{pendingCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Awaiting action</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)', border: '1px solid #FECDD3', borderLeft: '4px solid #E11D48', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#BE123C', textTransform: 'uppercase' }}>OVERDUE SLA</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#BE123C', marginTop: '4px' }}>{overdueCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Immediate follow-up</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>COMPLETED</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{completedCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Logged outcomes</div>
              </div>
            </div>

            {/* Search & Table / Cards Switcher */}
            <div className="sales-surface" style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type="text"
                className="sales-input"
                value={fuSearch}
                onChange={(e) => setFuSearch(e.target.value)}
                placeholder="Search follow-up ID, customer, phone, type, or note..."
                style={{ flex: '1 1 240px' }}
              />
              <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: '#F5EEF2', padding: '4px', borderRadius: '10px', border: '1px solid #E7D6E0' }}>
                <button type="button" onClick={() => setFuViewMode('table')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: fuViewMode === 'table' ? '#FFFFFF' : 'transparent', color: fuViewMode === 'table' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Table
                </button>
                <button type="button" onClick={() => setFuViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: fuViewMode === 'cards' ? '#FFFFFF' : 'transparent', color: fuViewMode === 'cards' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Cards
                </button>
              </div>
            </div>

            {fuViewMode === 'table' ? (
              <div className="sales-table-wrap sales-card-anim">
                <table className="sales-table">
                  <thead>
                    <tr>
                      <th>Follow-up ID</th>
                      <th>Customer & Contact</th>
                      <th>Type & Schedule</th>
                      <th>Status</th>
                      <th>Note / Outcome</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleFus.map((f) => {
                      const isOverdue = f.status !== 'Completed' && new Date(f.followUpDate) < new Date();
                      return (
                        <tr key={f._id}>
                          <td style={{ fontWeight: 800, color: '#803160' }}>{f.followUpId}</td>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0E1828' }}>{f.customerName}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>{f.phone || 'No phone'}</div>
                          </td>
                          <td>
                            <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#FAF3F8', color: '#803160', border: '1px solid #E8CEE0' }}>{f.followUpType}</span>
                            <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 600, marginTop: '3px' }}>
                              {new Date(f.followUpDate).toLocaleDateString()} • {f.followUpTime}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', background: f.status === 'Completed' ? '#DCFCE7' : '#FEF3C7', color: f.status === 'Completed' ? '#166534' : '#92400E' }}>
                                {f.status}
                              </span>
                              {isOverdue && <span style={{ fontSize: '10px', fontWeight: 900, padding: '3px 8px', borderRadius: '999px', background: '#FFE4E6', color: '#BE123C' }}>Overdue</span>}
                            </div>
                          </td>
                          <td style={{ maxWidth: '240px', fontSize: '12px', color: '#475569' }}>
                            {f.completionDetails?.summary ? `Outcome: ${f.completionDetails.summary}` : (f.note || '—')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {f.phone && (
                                <a href={`tel:${f.phone}`} className="sales-action-pill" style={{ background: 'linear-gradient(135deg, #047857 0%, #059669 100%)', padding: '5px 9px', fontSize: '10.5px', textDecoration: 'none' }}>
                                  <PhoneOutgoing size={11} /> Call
                                </a>
                              )}
                              {f.status !== 'Completed' && (
                                <>
                                  <button type="button" onClick={() => setCompletingFu(f)} className="sales-action-pill" style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)', padding: '5px 9px', fontSize: '10.5px' }}>
                                    <CheckCircle2 size={11} /> Complete
                                  </button>
                                  <button type="button" onClick={() => setRescheduleItem({ kind: 'followup', item: f })} className="sales-action-pill" style={{ background: 'linear-gradient(135deg, #9A6715 0%, #B58A45 100%)', padding: '5px 9px', fontSize: '10.5px' }}>
                                    <CalendarClock size={11} /> Reschedule
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {visibleFus.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: '#94A3B8' }}>No follow-ups in this filter.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="sales-customer-grid sales-stagger">
                {visibleFus.map((f, idx) => {
                  const isOverdue = f.status !== 'Completed' && new Date(f.followUpDate) < new Date();
                  return (
                    <div key={f._id} className="sales-card-anim sales-sheen-card" style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '16px', border: '1px solid #E8DCE4', borderTop: '4px solid #803160', display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: `${idx * 55}ms` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: 900, color: '#803160' }}>{f.followUpId}</span>
                            <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#F1F5F9', color: '#334155' }}>{f.followUpType}</span>
                            {isOverdue && <span style={{ fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '999px', background: '#FFE4E6', color: '#BE123C' }}>Overdue</span>}
                          </div>
                          <h4 style={{ margin: '5px 0 2px', fontSize: '14px', fontWeight: 800 }}>{f.customerName}</h4>
                          <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                            {f.phone || 'No phone'} • {new Date(f.followUpDate).toLocaleDateString()} at {f.followUpTime}
                          </p>
                        </div>
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', background: f.status === 'Completed' ? '#DCFCE7' : '#FEF3C7', color: f.status === 'Completed' ? '#166534' : '#92400E' }}>
                          {f.status}
                        </span>
                      </div>

                      {f.note && <div style={{ fontSize: '12px', color: '#475569', background: '#FAF7F9', padding: '9px 11px', borderRadius: '10px' }}>{f.note}</div>}
                      {f.completionDetails?.summary && (
                        <div style={{ fontSize: '12px', color: '#166534', background: '#ECFDF5', padding: '9px 11px', borderRadius: '10px' }}>
                          <strong>Outcome:</strong> {f.completionDetails.summary}
                        </div>
                      )}

                      {f.status !== 'Completed' && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button type="button" onClick={() => setCompletingFu(f)} className="sales-btn-emerald">
                            <CheckCircle2 size={13} /> Complete & Log Outcome
                          </button>
                          <button type="button" onClick={() => setRescheduleItem({ kind: 'followup', item: f })} className="sales-btn-secondary">
                            <CalendarClock size={13} /> Reschedule
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {visibleFus.length === 0 && (
                  <div className="sales-card" style={{ gridColumn: 'span 2', padding: '32px', textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>
                    No follow-ups in this filter.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* MEETINGS */}
      {mode === 'meetings' && (
        <div className="sales-grid-2">
          {meetings.map((m) => (
            <div key={m._id} className="sales-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#803160' }}>{m.meetingId} • {m.meetingType}</span>
                  <h4 style={{ margin: '4px 0 2px', fontSize: '15px', fontWeight: 800 }}>{m.title}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>Client: {m.customer?.name || 'Client'} • {m.location}</p>
                </div>
                <span style={{ fontSize: '10px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', background: '#F6E7F0', color: '#803160' }}>{m.status}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px', color: '#475569', background: '#FAF7F9', padding: '10px 12px', borderRadius: '10px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Calendar size={13} /> {new Date(m.date).toLocaleDateString()}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Clock size={13} /> {m.startTime} - {m.endTime}</span>
                {m.onlineMeetingLink && (
                  <a href={m.onlineMeetingLink} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#2563EB', fontWeight: 800, textDecoration: 'none' }}>
                    <Video size={13} /> Join Link
                  </a>
                )}
              </div>

              {m.momSummary && (
                <div style={{ fontSize: '12px', background: '#ECFDF5', color: '#166534', padding: '10px', borderRadius: '10px' }}>
                  <strong>MoM Summary:</strong> {m.momSummary}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" onClick={() => setMomModal({ meeting: m, summary: m.momSummary || '', outcome: 'Interested' })} className="sales-btn-emerald">
                  Complete + Add MoM
                </button>
                <button type="button" onClick={() => setRescheduleItem({ kind: 'meeting', item: m })} className="sales-btn-secondary">
                  Reschedule
                </button>
                <button type="button" onClick={() => onMeetingAction(m._id, { action: 'no_show', reason: 'Client did not join session' })} className="sales-btn-danger">
                  No-Show
                </button>
              </div>
            </div>
          ))}
          {meetings.length === 0 && (
            <div className="sales-card" style={{ gridColumn: 'span 2', padding: '32px', textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>
              No meetings scheduled yet.
            </div>
          )}
        </div>
      )}

      {/* CALL HISTORY */}
      {mode === 'calls' && (() => {
        const q = callSearch.trim().toLowerCase();
        const visibleCalls = q
          ? filteredCalls.filter((c) =>
              `${c.callId || ''} ${c.customerName || ''} ${c.phone || ''} ${c.notes || ''} ${c.outcome || ''}`
                .toLowerCase()
                .includes(q)
            )
          : filteredCalls;
        const connectedCount = filteredCalls.filter((c) => c.outcome === 'Connected' || c.outcome === 'Interested').length;
        const totalSecs = filteredCalls.reduce((s, c) => s + Number(c.durationSeconds || 0), 0);
        const sentSeniorCount = filteredCalls.filter((c) => c.sentToSenior).length;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 4 Call Analytics KPI Cards */}
            <div className="sales-hero-4 sales-stagger">
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF6FA 0%, #FFFFFF 100%)', border: '1px solid #EAD5E2', borderLeft: '4px solid #803160', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#803160', textTransform: 'uppercase' }}>TOTAL CALLS</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{filteredCalls.length}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Synced call logs</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>CONNECTED / INTERESTED</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{connectedCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Productive conversations</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)', border: '1px solid #CFE2FF', borderLeft: '4px solid #2563EB', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1D4ED8', textTransform: 'uppercase' }}>TOTAL TALK TIME</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{Math.floor(totalSecs / 60)}m {totalSecs % 60}s</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Cumulative duration</div>
              </div>
              <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF8EE 0%, #FFFFFF 100%)', border: '1px solid #F2DFB6', borderLeft: '4px solid #B58A45', borderRadius: '16px', padding: '14px 16px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#9A6715', textTransform: 'uppercase' }}>SENT TO SENIOR SIR</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#9A6715', marginTop: '4px' }}>{sentSeniorCount}</div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Shared for review</div>
              </div>
            </div>

            {/* Search & Table / Cards Switcher */}
            <div className="sales-surface" style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
              <input
                type="text"
                className="sales-input"
                value={callSearch}
                onChange={(e) => setCallSearch(e.target.value)}
                placeholder="Search call ID, customer, phone, outcome, or notes..."
                style={{ flex: '1 1 240px' }}
              />
              <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: '#F5EEF2', padding: '4px', borderRadius: '10px', border: '1px solid #E7D6E0' }}>
                <button type="button" onClick={() => setCallViewMode('table')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: callViewMode === 'table' ? '#FFFFFF' : 'transparent', color: callViewMode === 'table' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Table
                </button>
                <button type="button" onClick={() => setCallViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: callViewMode === 'cards' ? '#FFFFFF' : 'transparent', color: callViewMode === 'cards' ? '#3E103E' : '#64748B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                  Cards
                </button>
              </div>
            </div>

            {callViewMode === 'table' ? (
              <div className="sales-table-wrap sales-card-anim">
                <table className="sales-table">
                  <thead>
                    <tr>
                      <th>Call ID</th>
                      <th>Customer / Lead</th>
                      <th>Direction & Duration</th>
                      <th>Outcome</th>
                      <th>Recording & Senior Review</th>
                      <th>Notes & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCalls.map((c) => {
                      const audioSrc = c.recordingDataUrl || c.recordingUrl;
                      return (
                        <tr key={c._id}>
                          <td style={{ fontWeight: 800, color: '#803160' }}>{c.callId}</td>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A' }}>{c.customerName}</div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>{c.phone} {c.leadCode ? `• ${c.leadCode}` : ''}</div>
                            {c.phone && (
                              <a
                                href={`tel:${c.phone}`}
                                className="sales-action-pill"
                                style={{ background: 'linear-gradient(135deg, #047857 0%, #059669 100%)', padding: '3px 8px', fontSize: '10px', textDecoration: 'none', display: 'inline-flex', width: 'fit-content' }}
                              >
                                <PhoneOutgoing size={10} /> Call Again
                              </a>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 800 }}>
                              {c.direction === 'Incoming' ? <PhoneIncoming size={13} color="#2563EB" /> : <PhoneOutgoing size={13} color="#16A34A" />}
                              {c.direction}
                            </div>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                              {Math.floor((c.durationSeconds || 0) / 60)}m {(c.durationSeconds || 0) % 60}s
                            </div>
                          </td>
                          <td><span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: '#F6E7F0', color: '#803160' }}>{c.outcome}</span></td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '185px' }}>
                              {audioSrc ? (
                                <audio controls src={audioSrc} style={{ height: '32px', width: '190px' }} />
                              ) : (
                                <span style={{ fontSize: '11px', color: '#94A3B8' }}>No audio attached</span>
                              )}
                              {c.sentToSenior ? (
                                <span style={{ alignSelf: 'flex-start', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', backgroundColor: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0' }}>
                                  Sent to {c.seniorManagerName || reportingManagerName || 'Senior Sir'}
                                </span>
                              ) : (
                                onSendCallToSenior && (
                                  <button
                                    type="button"
                                    onClick={() => onSendCallToSenior(c._id, `Call recording (${c.callId}) submitted by Sales Executive`)}
                                    className="sales-action-pill"
                                    style={{ alignSelf: 'flex-start', background: 'linear-gradient(135deg, #803160, #3E103E)', color: '#FDE68A', padding: '5px 10px', fontSize: '10.5px' }}
                                  >
                                    <Send size={11} /> Send to Senior Sir
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                          <td>
                            <div>{c.notes || '-'}</div>
                            <div style={{ fontSize: '10px', color: '#94A3B8' }}>{new Date(c.calledAt).toLocaleString()}</div>
                          </td>
                        </tr>
                      );
                    })}
                    {visibleCalls.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: '#94A3B8' }}>No matching calls found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="sales-customer-grid sales-stagger">
                {visibleCalls.map((c, idx) => {
                  const audioSrc = c.recordingDataUrl || c.recordingUrl;
                  return (
                    <div key={c._id} className="sales-card-anim sales-sheen-card" style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '15px 16px', border: '1px solid #E8DCE4', borderTop: '4px solid #803160', display: 'flex', flexDirection: 'column', gap: '9px', animationDelay: `${idx * 55}ms` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ backgroundColor: '#3E103E', color: '#FDE68A', fontSize: '10.5px', fontWeight: 900, padding: '2.5px 8px', borderRadius: '6px' }}>{c.callId}</span>
                        <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: '#F6E7F0', color: '#803160' }}>{c.outcome}</span>
                      </div>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828' }}>{c.customerName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>{c.phone} • {c.direction} ({Math.floor((c.durationSeconds || 0) / 60)}m {(c.durationSeconds || 0) % 60}s)</div>
                      </div>
                      {audioSrc && <audio controls src={audioSrc} style={{ height: '32px', width: '100%' }} />}
                      <div style={{ fontSize: '12px', color: '#475569' }}>{c.notes || 'No call notes'}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '6px', borderTop: '1px solid #F1E8EE' }}>
                        <span style={{ fontSize: '10.5px', color: '#94A3B8' }}>{new Date(c.calledAt).toLocaleDateString()}</span>
                        {!c.sentToSenior && onSendCallToSenior && (
                          <button type="button" onClick={() => onSendCallToSenior(c._id, `Call recording (${c.callId}) submitted by Sales Executive`)} className="sales-action-pill" style={{ background: 'linear-gradient(135deg, #803160, #3E103E)', color: '#FDE68A', padding: '5px 10px', fontSize: '10.5px' }}>
                            <Send size={11} /> Send to Senior Sir
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* CREATE MODAL */}
      {showCreate && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: '20px' }}>
          <form onSubmit={submitCreate} className="sales-card" style={{ background: '#FFFFFF', borderRadius: '16px', padding: '20px', maxWidth: '500px', width: '100%', maxHeight: '86vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>{titles[mode].btn}</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="sales-btn-secondary" style={{ padding: '4px 8px' }}><X size={14} /></button>
            </div>

            {mode === 'tasks' && (
              <>
                <input required placeholder="Task Title *" value={taskForm.title} onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))} className="sales-input" />
                <select value={taskForm.leadId} onChange={(e) => {
                  const l = leads.find((x) => x._id === e.target.value);
                  setTaskForm((p) => ({ ...p, leadId: e.target.value, customerName: l?.customerName || p.customerName }));
                }} className="sales-input">
                  <option value="">-- Optional Linked Lead --</option>
                  {leads.map((l) => <option key={l._id} value={l._id}>{l.leadId} - {l.customerName}</option>)}
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <select value={taskForm.taskType} onChange={(e) => setTaskForm((p) => ({ ...p, taskType: e.target.value }))} className="sales-input">
                    {['Customer Call', 'Send Quotation', 'Send Email / Proposal', 'Schedule Demo', 'Document Follow-up', 'Internal Follow-up'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  <select value={taskForm.priority} onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))} className="sales-input">
                    {['Low', 'Medium', 'High', 'Urgent'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))} className="sales-input" />
                  <input value={taskForm.dueTime} onChange={(e) => setTaskForm((p) => ({ ...p, dueTime: e.target.value }))} className="sales-input" />
                </div>
              </>
            )}

            {mode === 'followups' && (
              <>
                <select value={fuForm.leadId} onChange={(e) => {
                  const l = leads.find((x) => x._id === e.target.value);
                  setFuForm((p) => ({ ...p, leadId: e.target.value, customerName: l?.customerName || p.customerName, phone: l?.phone || p.phone }));
                }} className="sales-input">
                  <option value="">-- Select Lead or Enter Name --</option>
                  {leads.map((l) => <option key={l._id} value={l._id}>{l.leadId} - {l.customerName}</option>)}
                </select>
                <input required placeholder="Customer Name *" value={fuForm.customerName} onChange={(e) => setFuForm((p) => ({ ...p, customerName: e.target.value }))} className="sales-input" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input placeholder="Phone" value={fuForm.phone} onChange={(e) => setFuForm((p) => ({ ...p, phone: e.target.value }))} className="sales-input" />
                  <select value={fuForm.followUpType} onChange={(e) => setFuForm((p) => ({ ...p, followUpType: e.target.value }))} className="sales-input">
                    {['Phone Call', 'WhatsApp', 'Email', 'Meeting', 'Product Demo', 'Price Discussion', 'Quotation Discussion'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  <input type="date" value={fuForm.followUpDate} onChange={(e) => setFuForm((p) => ({ ...p, followUpDate: e.target.value }))} className="sales-input" />
                  <input value={fuForm.followUpTime} onChange={(e) => setFuForm((p) => ({ ...p, followUpTime: e.target.value }))} className="sales-input" />
                </div>
                <textarea rows={2} placeholder="Follow-up note..." value={fuForm.note} onChange={(e) => setFuForm((p) => ({ ...p, note: e.target.value }))} className="sales-input" />
              </>
            )}

            {mode === 'meetings' && (
              <>
                <input required placeholder="Meeting Title *" value={mtgForm.title} onChange={(e) => setMtgForm((p) => ({ ...p, title: e.target.value }))} className="sales-input" />
                <select value={mtgForm.leadId} onChange={(e) => {
                  const l = leads.find((x) => x._id === e.target.value);
                  setMtgForm((p) => ({
                    ...p,
                    leadId: e.target.value,
                    customerName: l?.customerName || p.customerName,
                    title: l ? `${p.meetingType} — ${l.customerName}` : p.title,
                  }));
                }} className="sales-input">
                  <option value="">-- Select Client / Lead --</option>
                  {leads.map((l) => <option key={l._id} value={l._id}>{l.leadId} - {l.customerName} ({l.phone || l.email || 'Client'})</option>)}
                </select>
                <input required placeholder="Customer Name *" value={mtgForm.customerName} onChange={(e) => setMtgForm((p) => ({ ...p, customerName: e.target.value }))} className="sales-input" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <select value={mtgForm.meetingType} onChange={(e) => setMtgForm((p) => ({ ...p, meetingType: e.target.value }))} className="sales-input">
                    {['Product Demo', 'Sales Discussion', 'Negotiation', 'Onboarding', 'Proposal Presentation'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  <select value={mtgForm.location} onChange={(e) => setMtgForm((p) => ({ ...p, location: e.target.value }))} className="sales-input">
                    {['Google Meet', 'Zoom', 'MS Teams', 'Offline / Client Office'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  <input type="date" value={mtgForm.date} onChange={(e) => setMtgForm((p) => ({ ...p, date: e.target.value }))} className="sales-input" />
                  <input value={mtgForm.startTime} onChange={(e) => setMtgForm((p) => ({ ...p, startTime: e.target.value }))} className="sales-input" />
                </div>
                <textarea rows={2} placeholder="Agenda..." value={mtgForm.agenda} onChange={(e) => setMtgForm((p) => ({ ...p, agenda: e.target.value }))} className="sales-input" />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!mtgForm.title.trim() || !mtgForm.customerName.trim()) return;
                      await onCreateMeeting(mtgForm);
                      const l = leads.find((x) => x._id === mtgForm.leadId || x.customerName === mtgForm.customerName);
                      const rawPhone = String(l?.phone || '').replace(/\D/g, '');
                      const waNum = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
                      const msg = encodeURIComponent(
                        `Hello ${mtgForm.customerName},\n\nYour meeting *${mtgForm.title}* is scheduled on *${mtgForm.date}* at *${mtgForm.startTime}* via *${mtgForm.location}*.\n\nAgenda: ${mtgForm.agenda || 'Discussion'}\n\nRegards,\nBalaji Enterprise CRM`
                      );
                      window.open(`https://wa.me/${waNum}?text=${msg}`, '_blank', 'noopener,noreferrer');
                      setShowCreate(false);
                    }}
                    className="sales-action-pill"
                    style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)', padding: '7px 11px', fontSize: '11.5px' }}
                  >
                    Save & Share WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!mtgForm.title.trim() || !mtgForm.customerName.trim()) return;
                      await onCreateMeeting(mtgForm);
                      const l = leads.find((x) => x._id === mtgForm.leadId || x.customerName === mtgForm.customerName);
                      const to = l?.email || '';
                      const sub = encodeURIComponent(`Meeting Invite: ${mtgForm.title} (${mtgForm.date})`);
                      const body = encodeURIComponent(
                        `Dear ${mtgForm.customerName},\n\nYour meeting "${mtgForm.title}" is scheduled on ${mtgForm.date} at ${mtgForm.startTime} (${mtgForm.location}).\n\nAgenda: ${mtgForm.agenda || 'Discussion'}\n\nBest regards,\nBalaji Enterprise CRM`
                      );
                      window.location.href = `mailto:${to}?subject=${sub}&body=${body}`;
                      setShowCreate(false);
                    }}
                    className="sales-action-pill"
                    style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)', padding: '7px 11px', fontSize: '11.5px' }}
                  >
                    Save & Share Email
                  </button>
                </div>
              </>
            )}

            {mode === 'calls' && (
              <>
                <select value={callForm.leadId} onChange={(e) => {
                  const l = leads.find((x) => x._id === e.target.value);
                  setCallForm((p) => ({ ...p, leadId: e.target.value, customerName: l?.customerName || p.customerName, phone: l?.phone || p.phone }));
                }} className="sales-input">
                  <option value="">-- Link Assigned Lead (Optional) --</option>
                  {leads.map((l) => <option key={l._id} value={l._id}>{l.leadId} - {l.customerName}</option>)}
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input required placeholder="Customer Name *" value={callForm.customerName} onChange={(e) => setCallForm((p) => ({ ...p, customerName: e.target.value }))} className="sales-input" />
                  <input required placeholder="Phone Number *" value={callForm.phone} onChange={(e) => setCallForm((p) => ({ ...p, phone: e.target.value }))} className="sales-input" />
                  <select value={callForm.direction} onChange={(e) => setCallForm((p) => ({ ...p, direction: e.target.value }))} className="sales-input">
                    <option value="Outgoing">Outgoing Call</option>
                    <option value="Incoming">Incoming Call</option>
                  </select>
                  <select value={callForm.outcome} onChange={(e) => setCallForm((p) => ({ ...p, outcome: e.target.value }))} className="sales-input">
                    {['Connected', 'Interested', 'Call Back Requested', 'Not Answered', 'Busy', 'Not Reachable', 'Wrong Number', 'Not Interested'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </div>
                <input type="number" placeholder="Duration (seconds)" value={callForm.durationSeconds} onChange={(e) => setCallForm((p) => ({ ...p, durationSeconds: e.target.value }))} className="sales-input" />
                <textarea rows={2} placeholder="Call discussion notes..." value={callForm.notes} onChange={(e) => setCallForm((p) => ({ ...p, notes: e.target.value }))} className="sales-input" />
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '6px' }}>
              <button type="button" onClick={() => setShowCreate(false)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" className="sales-btn-primary"><PhoneCall size={13} /> Save</button>
            </div>
          </form>
        </div>,
        document.body
      )}

      {/* FOLLOW-UP COMPLETION MODAL */}
      {completingFu && (
        <div className="sales-modal-backdrop">
          <form onSubmit={handleCompleteFollowUp} className="sales-modal-card" style={{ maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Complete Follow-up: {completingFu.customerName}</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700 }}>
              <input type="checkbox" checked={fuCompletion.contacted} onChange={(e) => setFuCompletion((p) => ({ ...p, contacted: e.target.checked }))} />
              Customer Was Successfully Contacted
            </label>
            <textarea required rows={2} placeholder="Discussion summary & buyer feedback *" value={fuCompletion.summary} onChange={(e) => setFuCompletion((p) => ({ ...p, summary: e.target.value }))} className="sales-input" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#64748B' }}>Update Lead Stage</label>
                <select value={fuCompletion.updatedLeadStatus} onChange={(e) => setFuCompletion((p) => ({ ...p, updatedLeadStatus: e.target.value }))} className="sales-input">
                  <option value="">-- No Change --</option>
                  {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#64748B' }}>Auto-Schedule Next Date</label>
                <input type="date" value={fuCompletion.nextFollowUpDate} onChange={(e) => setFuCompletion((p) => ({ ...p, nextFollowUpDate: e.target.value }))} className="sales-input" />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '6px' }}>
              <button type="button" onClick={() => setCompletingFu(null)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" className="sales-btn-emerald">Save Outcome</button>
            </div>
          </form>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {rescheduleItem && (
        <div className="sales-modal-backdrop" style={{ zIndex: 9999 }}>
          <form onSubmit={handleRescheduleSubmit} className="sales-modal-card" style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Reschedule {rescheduleItem.kind === 'followup' ? 'Follow-up' : 'Meeting'}</h3>
            <input type="date" required value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} className="sales-input" />
            <input required value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)} className="sales-input" />
            <input value={rescheduleReason} onChange={(e) => setRescheduleReason(e.target.value)} placeholder="Reason" className="sales-input" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setRescheduleItem(null)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" disabled={rescheduleSaving} className="sales-btn-primary">
                {rescheduleSaving ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MOM MODAL */}
      {momModal && (
        <div className="sales-modal-backdrop">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onMeetingAction(momModal.meeting._id, {
                action: 'complete',
                momSummary: momModal.summary,
                outcome: momModal.outcome,
              });
              setMomModal(null);
            }}
            className="sales-modal-card"
            style={{ maxWidth: '440px', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Minutes of Meeting (MoM)</h3>
            <textarea required rows={3} placeholder="Key decisions, stakeholder feedback & next steps..." value={momModal.summary} onChange={(e) => setMomModal({ ...momModal, summary: e.target.value })} className="sales-input" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setMomModal(null)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" className="sales-btn-emerald">Complete Meeting</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
