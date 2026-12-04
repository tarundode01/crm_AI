import React, { useMemo } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  PhoneCall,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { SalesDashboardData } from '../types/sales';

interface PerformanceViewProps {
  data: SalesDashboardData;
}

const fmtINR = (v: number) => `₹${Math.round(Number(v || 0)).toLocaleString('en-IN')}`;

export const PerformanceView: React.FC<PerformanceViewProps> = ({ data }) => {
  const {
    employee,
    kpis,
    targetProgress,
    sourceBreakdown,
    leads = [],
    customers = [],
    deals = [],
    quotations = [],
    tasks = [],
    followUps = [],
    meetings = [],
    calls = [],
    conversations = [],
  } = data;

  const analytics = useMemo(() => {
    const avgCallDuration =
      calls.length > 0
        ? Math.round(calls.reduce((s, c) => s + Number(c.durationSeconds || 0), 0) / calls.length)
        : 0;

    const completedFollowUps = followUps.filter((f) => f.status === 'Completed').length;
    const followUpCompletionRate =
      followUps.length > 0 ? Math.round((completedFollowUps / followUps.length) * 100) : 0;

    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const taskCompletionRate =
      tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    const completedMeetings = meetings.filter((m) => m.status === 'Completed').length;
    const totalNotesLogged = customers.reduce(
      (s, c) => s + (Array.isArray(c.notes) ? c.notes.length : 0),
      0
    );
    const vipCustomers = customers.filter(
      (c) => c.segment === 'VIP' || c.segment === 'High-Value'
    ).length;

    // Composite performance score (0 - 100) across all activities
    const activityPoints =
      Math.min(25, calls.length * 4) +
      Math.min(20, completedFollowUps * 4 + followUps.length * 1.5) +
      Math.min(15, completedTasks * 5 + tasks.length * 2) +
      Math.min(15, quotations.length * 5) +
      Math.min(15, deals.length * 5 + kpis.wonLeads * 5) +
      Math.min(10, customers.length * 3 + totalNotesLogged * 2);

    const overallScore = Math.min(100, Math.round(activityPoints));
    const positionTitle =
      overallScore >= 80
        ? 'Top Performer (Gold Tier)'
        : overallScore >= 55
          ? 'Strong Closer (Silver Tier)'
          : overallScore >= 30
            ? 'Active Pipeline Builder'
            : 'Onboarding / Warming Up';

    const activityBars = [
      { label: 'Leads', count: leads.length, color: 'linear-gradient(180deg, #803160 0%, #3E103E 100%)' },
      { label: 'Calls', count: calls.length, color: 'linear-gradient(180deg, #10B981 0%, #047857 100%)' },
      { label: 'Follow-ups', count: followUps.length, color: 'linear-gradient(180deg, #F59E0B 0%, #B58A45 100%)' },
      { label: 'Tasks', count: tasks.length, color: 'linear-gradient(180deg, #3B82F6 0%, #1E3A8A 100%)' },
      { label: 'Meetings', count: meetings.length, color: 'linear-gradient(180deg, #9333EA 0%, #581C87 100%)' },
      { label: 'Quotes', count: quotations.length, color: 'linear-gradient(180deg, #A23B72 0%, #6D2258 100%)' },
      { label: 'Deals', count: deals.length, color: 'linear-gradient(180deg, #14B8A6 0%, #0F766E 100%)' },
      { label: 'Inbox', count: conversations.length, color: 'linear-gradient(180deg, #D4AF37 0%, #9A6715 100%)' },
    ];
    const maxBar = Math.max(1, ...activityBars.map((b) => b.count));

    return {
      avgCallDuration,
      completedFollowUps,
      followUpCompletionRate,
      completedTasks,
      taskCompletionRate,
      completedMeetings,
      totalNotesLogged,
      vipCustomers,
      overallScore,
      positionTitle,
      activityBars,
      maxBar,
    };
  }, [calls, followUps, tasks, meetings, customers, quotations, deals, kpis.wonLeads, leads.length, conversations.length]);

  const funnelStages = [
    { label: 'Total Assigned Leads', value: kpis.totalAssignedLeads, color: '#3E103E' },
    { label: 'Contacted Leads', value: kpis.contactedLeads, color: '#803160' },
    { label: 'Qualified & Interested', value: kpis.interestedLeads + kpis.qualifiedLeads, color: '#B58A45' },
    { label: 'Proposal / Negotiation', value: kpis.proposalSentLeads + kpis.negotiationLeads, color: '#2563EB' },
    { label: 'Won / Converted', value: kpis.wonLeads, color: '#16A36A' },
  ];

  const exportCsv = () => {
    const headers = ['Lead ID', 'Customer Name', 'Company', 'Source', 'Stage', 'Priority', 'Value INR'];
    const rows = leads.map((l) => [
      l.leadId,
      `"${(l.customerName || '').replace(/"/g, '""')}"`,
      `"${(l.companyName || '').replace(/"/g, '""')}"`,
      l.leadSource || l.source || 'CRM',
      l.lifecycleStage,
      l.priority,
      l.estimatedValue || l.estimatedBudget || 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sales-performance-${employee.employeeId || 'exec'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Executive Header */}
      <div className="sales-header-card sales-card-anim">
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 900, color: '#0E1828' }}>
            Individual Sales Performance & Position Analytics
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#64748B' }}>
            Real-time standing, task execution, client relationship depth, call velocity & conversion funnel
          </p>
        </div>
        <button type="button" onClick={exportCsv} className="sales-btn-primary">
          <Download size={14} /> Export Assigned Leads Report (CSV)
        </button>
      </div>

      {/* Employee Position & Composite Score Banner */}
      <div
        className="sales-card-anim"
        style={{
          background: 'linear-gradient(135deg, #2B072B 0%, #5B194D 55%, #803160 100%)',
          borderRadius: '18px',
          padding: '18px 22px',
          color: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          boxShadow: '0 10px 26px rgba(43, 7, 43, 0.22)',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#FDE68A', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            CURRENT STANDING • {employee.employeeId}
          </div>
          <h3 style={{ margin: '4px 0 2px', fontSize: '21px', fontWeight: 900 }}>
            {employee.name} — {analytics.positionTitle}
          </h3>
          <div style={{ fontSize: '12px', opacity: 0.88 }}>
            {employee.designation} • {employee.department} • {customers.length} Client Account(s) • {analytics.totalNotesLogged} Relationship Note(s)
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: 'rgba(255,255,255,0.12)', padding: '10px 16px', borderRadius: '14px', border: '1px solid rgba(253,230,138,0.28)' }}>
          <div>
            <div style={{ fontSize: '10px', fontWeight: 800, color: '#FDE68A', textTransform: 'uppercase' }}>OVERALL SCORE</div>
            <div style={{ fontSize: '26px', fontWeight: 900, lineHeight: 1.1 }}>{analytics.overallScore}/100</div>
          </div>
          <Award size={28} color="#FDE68A" />
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="sales-hero-4 sales-stagger">
        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF6FA 0%, #FFFFFF 100%)', border: '1px solid #EAD5E2', borderLeft: '4px solid #803160', borderRadius: '16px', padding: '15px 17px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#803160', textTransform: 'uppercase' }}>Target Achievement</span>
            <Target size={16} color="#803160" />
          </div>
          <div style={{ fontSize: '25px', fontWeight: 900, color: '#3E103E', marginTop: '4px' }}>{targetProgress.achievementPct}%</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>{fmtINR(targetProgress.achievedAmount)} / {fmtINR(targetProgress.monthlyTarget)}</div>
        </div>

        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '15px 17px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>Lead Conversion</span>
            <TrendingUp size={16} color="#059669" />
          </div>
          <div style={{ fontSize: '25px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{targetProgress.conversionRate}%</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>{targetProgress.dealsWonCount} deals closed won</div>
        </div>

        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF8EE 0%, #FFFFFF 100%)', border: '1px solid #F2DFB6', borderLeft: '4px solid #B58A45', borderRadius: '16px', padding: '15px 17px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#9A6715', textTransform: 'uppercase' }}>Follow-up & Tasks</span>
            <CheckCircle2 size={16} color="#B58A45" />
          </div>
          <div style={{ fontSize: '25px', fontWeight: 900, color: '#9A6715', marginTop: '4px' }}>{analytics.followUpCompletionRate}%</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>{analytics.completedFollowUps}/{followUps.length} follow-ups • {analytics.completedTasks}/{tasks.length} tasks</div>
        </div>

        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)', border: '1px solid #CFE2FF', borderLeft: '4px solid #2563EB', borderRadius: '16px', padding: '15px 17px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#1D4ED8', textTransform: 'uppercase' }}>Avg Call Duration</span>
            <PhoneCall size={16} color="#2563EB" />
          </div>
          <div style={{ fontSize: '25px', fontWeight: 900, color: '#1D4ED8', marginTop: '4px' }}>
            {Math.floor(analytics.avgCallDuration / 60)}m {analytics.avgCallDuration % 60}s
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>{calls.length} logged calls</div>
        </div>
      </div>

      {/* Visual Graphs Row: Activity Bar Chart + Client Relationship Summary */}
      <div className="sales-grid-2 sales-stagger">
        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px', borderTop: '4px solid #803160' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '7px' }}>
            <BarChart3 size={16} color="#803160" /> Sales Activity Volume Graph
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: '10px', alignItems: 'end', height: '165px', padding: '14px 10px 8px', backgroundColor: '#FAF7FA', borderRadius: '14px', border: '1px solid #EFE4EA' }}>
            {analytics.activityBars.map((bar, idx) => {
              const hPct = Math.max(12, Math.round((bar.count / analytics.maxBar) * 100));
              return (
                <div key={bar.label} className="sales-card-anim" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', height: '100%', justifyContent: 'flex-end', animationDelay: `${idx * 55}ms` }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#3E103E', backgroundColor: '#FFFFFF', padding: '1px 6px', borderRadius: '999px', border: '1px solid #E8DCE4' }}>{bar.count}</span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '34px',
                      height: `${hPct}%`,
                      background: bar.color,
                      borderRadius: '9px 9px 4px 4px',
                      boxShadow: '0 4px 10px rgba(62, 16, 62, 0.14)',
                      transition: 'height 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#475569', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px', borderTop: '4px solid #059669' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Users size={16} color="#059669" /> Client Relationship & Execution Summary
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div style={{ backgroundColor: '#FAF7FA', border: '1px solid #EFE4EA', borderRadius: '12px', padding: '11px 13px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#803160' }}>CLIENT ACCOUNTS</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#0E1828' }}>{customers.length}</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>{analytics.vipCustomers} VIP / High-Value</div>
            </div>
            <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #BBF7D0', borderRadius: '12px', padding: '11px 13px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857' }}>RELATIONSHIP NOTES</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#059669' }}>{analytics.totalNotesLogged}</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Logged client interactions</div>
            </div>
            <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '12px', padding: '11px 13px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1D4ED8' }}>MEETINGS & DEMOS</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#0E1828' }}>{meetings.length}</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>{analytics.completedMeetings} completed</div>
            </div>
            <div style={{ backgroundColor: '#FDF8EE', border: '1px solid #F2DFB6', borderRadius: '12px', padding: '11px 13px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#9A6715' }}>QUOTATIONS SENT</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#0E1828' }}>{quotations.length}</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>{fmtINR(kpis.totalQuotationValue)} total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Conversion Funnel & Lead Source Breakdown */}
      <div className="sales-grid-2 sales-stagger">
        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 900 }}>Lead-to-Revenue Conversion Funnel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {funnelStages.map((s) => {
              const pct = kpis.totalAssignedLeads > 0 ? Math.round((s.value / kpis.totalAssignedLeads) * 100) : 0;
              return (
                <div key={s.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>
                    <span>{s.label}</span>
                    <span>{s.value} ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '9px', background: '#F1E8EE', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(pct, 4)}%`, height: '100%', background: s.color, borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 900 }}>Lead Source Volume Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sourceBreakdown.map((s) => {
              const pct = kpis.totalAssignedLeads > 0 ? Math.round((s.count / kpis.totalAssignedLeads) * 100) : 0;
              return (
                <div key={s.source}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>
                    <span>{s.source}</span>
                    <span style={{ color: '#803160' }}>{s.count} leads</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#FAF2F7', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(pct, 6)}%`, height: '100%', background: 'linear-gradient(90deg, #3E103E, #B58A45)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
            {sourceBreakdown.length === 0 && (
              <div style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center', padding: '24px' }}>
                No lead source attribution records yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
