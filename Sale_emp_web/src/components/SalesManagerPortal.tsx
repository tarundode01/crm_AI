import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BellRing,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Crown,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Megaphone,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';

interface SalesManagerPortalProps {
  apiBaseUrl: string;
  token: string;
  onLogout: () => void;
}

type ManagerTab =
  | 'overview'
  | 'analytics'
  | 'team'
  | 'leads'
  | 'pipeline'
  | 'customers'
  | 'approvals'
  | 'activities'
  | 'announcements'
  | 'team-sales';

const fmtINR = (v: number) => `₹${Math.round(Number(v) || 0).toLocaleString('en-IN')}`;

export const SalesManagerPortal: React.FC<SalesManagerPortalProps> = ({
  apiBaseUrl,
  token,
  onLogout,
}) => {
  const [tab, setTab] = useState<ManagerTab>('overview');
  const [data, setData] = useState<any>(null);
  const [accountRequests, setAccountRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [assignEmpId, setAssignEmpId] = useState('');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadFilter, setLeadFilter] = useState<'all' | 'unassigned' | 'high' | 'proposal' | 'negotiation'>('all');
  const [leadViewMode, setLeadViewMode] = useState<'table' | 'cards'>('table');
  const [infoLead, setInfoLead] = useState<any>(null);
  const [assignModalLead, setAssignModalLead] = useState<any>(null);
  const [acctSearch, setAcctSearch] = useState('');
  const [acctFilter, setAcctFilter] = useState<'all' | 'Pending' | 'Approved' | 'Rejected'>('all');
  const [acctViewMode, setAcctViewMode] = useState<'table' | 'cards'>('table');
  const [dealSearch, setDealSearch] = useState('');
  const [dealFilter, setDealFilter] = useState<'all' | 'Negotiation' | 'Proposal' | 'Qualification' | 'Closed Won'>('all');
  const [dealViewMode, setDealViewMode] = useState<'table' | 'cards'>('table');
  const [custSearch, setCustSearch] = useState('');
  const [custFilter, setCustFilter] = useState<'all' | 'High Value' | 'New' | 'GST Verified'>('all');
  const [custViewMode, setCustViewMode] = useState<'table' | 'cards'>('table');
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteFilter, setQuoteFilter] = useState<'all' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Draft'>('all');
  const [quoteViewMode, setQuoteViewMode] = useState<'table' | 'cards'>('table');
  const [teamSalesViewMode, setTeamSalesViewMode] = useState<'table' | 'cards'>('table');
  const [teamSalesSearch, setTeamSalesSearch] = useState('');
  const [targetModalEmp, setTargetModalEmp] = useState<any>(null);
  const [newTargetVal, setNewTargetVal] = useState('500000');
  const [taskModal, setTaskModal] = useState({ employeeId: '', title: '', priority: 'High', dueDate: '' });
  const [annForm, setAnnForm] = useState({ title: '', message: '', employeeId: '' });
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [analyticsEmpId, setAnalyticsEmpId] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [menuSearch, setMenuSearch] = useState('');

  const mgrRequest = useCallback(
    async (path: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET', body?: any) => {
      const res = await fetch(`${apiBaseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Manager API request failed');
      }
      return json;
    },
    [apiBaseUrl, token]
  );

  const loadManagerDashboard = useCallback(async () => {
    try {
      const [res, reqRes] = await Promise.all([
        mgrRequest('/sales-manager/dashboard'),
        mgrRequest('/sales-manager/account-requests').catch(() => ({ data: [] })),
      ]);
      setData(res.data);
      setAccountRequests(Array.isArray(reqRes?.data) ? reqRes.data : []);
    } catch (err: any) {
      setBanner(err.message || 'Unable to load Sales Manager workspace');
    } finally {
      setLoading(false);
    }
  }, [mgrRequest]);

  const handleAccountDecision = async (employeeId: string, status: 'Approved' | 'Rejected') => {
    try {
      await mgrRequest(`/sales-manager/account-requests/${employeeId}`, 'PATCH', { status });
      setBanner(`Employee account ${status.toLowerCase()} successfully.`);
      await loadManagerDashboard();
    } catch (err: any) {
      setBanner(err.message || 'Failed to update account status');
    }
  };

  useEffect(() => {
    void loadManagerDashboard();
    const id = window.setInterval(() => void loadManagerDashboard(), 20000);
    return () => window.clearInterval(id);
  }, [loadManagerDashboard]);

  const notify = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner(null), 3200);
  };

  const handleAssignLeads = async () => {
    if (!assignEmpId || selectedLeadIds.length === 0) return;
    await mgrRequest('/sales-manager/leads/assign', 'POST', {
      leadIds: selectedLeadIds,
      employeeId: assignEmpId,
      reason: 'Manager team distribution',
    });
    setSelectedLeadIds([]);
    await loadManagerDashboard();
    notify('Leads assigned & team member notified.');
  };

  const handleReviewQuote = async (id: string, decision: 'approve' | 'reject') => {
    const reason = decision === 'reject' ? window.prompt('Enter rejection / revision reason:') || '' : '';
    if (decision === 'reject' && !reason.trim()) return;
    await mgrRequest(`/sales-manager/quotations/${id}/review`, 'POST', { decision, reason });
    await loadManagerDashboard();
    notify(`Quotation ${decision === 'approve' ? 'approved' : 'returned for revision'}.`);
  };

  const handleSaveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModalEmp) return;
    await mgrRequest('/sales-manager/targets', 'POST', {
      employeeId: targetModalEmp._id,
      monthlySalesTarget: Number(newTargetVal) || 500000,
    });
    setTargetModalEmp(null);
    await loadManagerDashboard();
    notify('Employee monthly target updated.');
  };

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskModal.employeeId || !taskModal.title.trim()) return;
    await mgrRequest('/sales-manager/tasks', 'POST', taskModal);
    setTaskModal({ employeeId: '', title: '', priority: 'High', dueDate: '' });
    await loadManagerDashboard();
    notify('Task assigned to employee.');
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.message.trim()) return;
    await mgrRequest('/sales-manager/announcements', 'POST', annForm);
    setAnnForm({ title: '', message: '', employeeId: '' });
    notify('Team announcement broadcasted.');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC' }}>
        <style>{`@keyframes mgrShimmer { 0% { background-position: -600px 0; } 100% { background-position: 600px 0; } } .mgr-skel { background: linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%); background-size: 1200px 100%; animation: mgrShimmer 1.4s infinite linear; border-radius: 12px; }`}</style>
        <div style={{ width: '250px', background: '#FFFFFF', borderRight: '1px solid #E2E8F0', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="mgr-skel" style={{ height: '48px' }} />
          <div className="mgr-skel" style={{ height: '36px' }} />
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="mgr-skel" style={{ height: '32px', opacity: 0.85 }} />
          ))}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: '64px', background: '#0F172A', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="mgr-skel" style={{ width: '220px', height: '24px', opacity: 0.25 }} />
            <div className="mgr-skel" style={{ width: '140px', height: '28px', opacity: 0.25 }} />
          </div>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="mgr-skel" style={{ height: '100px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="mgr-skel" style={{ height: '92px' }} />
              ))}
            </div>
            <div className="mgr-skel" style={{ height: '260px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#F8FAFC', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', fontWeight: 900, color: '#BE123C' }}>Unable to Load Sales Manager Dashboard</div>
        <div style={{ fontSize: '13px', color: '#475569', maxWidth: '460px' }}>
          {banner || 'Make sure the backend server is restarted and you are signed in with a Sales Manager account.'}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={() => { setLoading(true); void loadManagerDashboard(); }} className="sales-btn-primary">
            Retry
          </button>
          <button type="button" onClick={onLogout} className="sales-btn-danger">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const { manager, kpis, teamMembers = [], leads = [], deals = [], customers = [], quotations = [], followUps = [], calls = [] } = data;
  const pendingQuotes = quotations.filter((q: any) => q.status === 'Pending Approval');

  const navGroups: Array<{
    heading: string;
    items: Array<{ id: ManagerTab; label: string; icon: any; badge?: number }>;
  }> = [
    {
      heading: 'OVERVIEW',
      items: [
        { id: 'overview', label: 'Manager Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Team Analytics & Growth', icon: BarChart3 },
      ],
    },
    {
      heading: 'SALES WORKSPACE',
      items: [
        { id: 'leads', label: 'Lead Distribution', icon: UserCheck, badge: kpis.unassignedLeads },
        { id: 'pipeline', label: 'Team Pipeline & Deals', icon: Briefcase, badge: deals.length },
        { id: 'customers', label: 'Team Customers', icon: ShieldCheck, badge: customers.length },
      ],
    },
    {
      heading: 'OPERATIONS & APPROVALS',
      items: [
        { id: 'approvals', label: 'Quotation Approvals', icon: FileCheck2, badge: pendingQuotes.length },
        { id: 'account-approvals' as any, label: 'Account Approval', icon: ShieldCheck, badge: accountRequests.filter((r: any) => r.accountStatus === 'Pending').length },
      ],
    },
    {
      heading: 'TEAM MANAGEMENT',
      items: [
        { id: 'team', label: 'Team & Targets', icon: Users, badge: teamMembers.length },
        { id: 'team-sales', label: 'Team Sales', icon: Users, badge: teamMembers.length },
      ],
    },
    {
      heading: 'ACTIVITIES & COMMS',
      items: [
        { id: 'activities', label: 'Team Calls & Follow-ups', icon: PhoneCall, badge: kpis.overdueFollowUps },
        { id: 'announcements', label: 'Tasks & Broadcasts', icon: Megaphone },
      ],
    },
  ];

  return (
    <div style={{ height: '100vh', overflow: 'hidden', display: 'flex', backgroundColor: '#F4F7FB' }}>
      {/* Executive Manager Sidebar (Soft Royal Indigo-Mist & Gold) */}
      <aside
        style={{
          width: '268px',
          background: 'linear-gradient(180deg, #EEF2FF 0%, #E0E7FF 55%, #F8FAFC 100%)',
          borderRight: '1px solid #C7D2FE',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '18px 14px',
          flexShrink: 0,
          boxShadow: '4px 0 20px rgba(30, 58, 138, 0.06)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 6px 12px', borderBottom: '1px solid #C7D2FE' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)', color: '#FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)' }}>
              <Crown size={19} />
            </div>
            <div>
              <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0F172A' }}>Sales Manager</div>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1E3A8A' }}>Executive Command</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #C7D2FE', borderRadius: '10px', padding: '7px 10px' }}>
            <Search size={13} color="#1E3A8A" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Jump to menu..."
              style={{ border: 'none', background: 'transparent', outline: 'none', color: '#0F172A', fontSize: '12px', width: '100%' }}
            />
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {navGroups.map((grp) => {
              const visibleItems = menuSearch.trim()
                ? grp.items.filter((it) => it.label.toLowerCase().includes(menuSearch.trim().toLowerCase()))
                : grp.items;
              if (visibleItems.length === 0) return null;
              const isCollapsed = Boolean(collapsedGroups[grp.heading]) && !menuSearch.trim();
              return (
              <div key={grp.heading} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setCollapsedGroups((prev) => ({ ...prev, [grp.heading]: !prev[grp.heading] }))}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 900,
                    color: '#475569',
                    letterSpacing: '0.08em',
                    padding: '4px 10px',
                    cursor: 'pointer',
                  }}
                >
                  <span>{grp.heading}</span>
                  {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                </button>
                {!isCollapsed && visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className="sales-nav-item"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '11px',
                        border: active ? '1px solid #93C5FD' : '1px solid transparent',
                        background: active ? 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)' : 'transparent',
                        color: active ? '#FFFFFF' : '#1E293B',
                        fontSize: '12.5px',
                        fontWeight: active ? 900 : 700,
                        cursor: 'pointer',
                        transition: 'all 0.16s ease',
                        boxShadow: active ? '0 4px 12px rgba(30, 58, 138, 0.22)' : 'none',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                        <Icon size={15} color={active ? '#FDE68A' : '#1E3A8A'} />
                        {item.label}
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span style={{ fontSize: '10.5px', fontWeight: 900, padding: '1px 7px', borderRadius: '999px', backgroundColor: active ? '#FDE68A' : '#FFFFFF', color: '#1E3A8A' }}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              );
            })}
          </nav>
        </div>

        <button type="button" onClick={onLogout} className="sales-btn-danger" style={{ width: '100%' }}>
          <LogOut size={14} /> Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Topbar */}
        <header className="sales-topbar" style={{ background: 'linear-gradient(125deg, #0B132B 0%, #1C2541 55%, #1E3A8A 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                {manager.name}
                <span style={{ fontSize: '10.5px', backgroundColor: 'rgba(253,230,138,0.18)', color: '#FDE68A', padding: '2px 8px', borderRadius: '999px' }}>
                  {manager.role} • {manager.employeeId}
                </span>
                <span style={{ backgroundColor: 'rgba(13, 148, 136, 0.28)', color: '#99F6E4', border: '1px solid rgba(153, 246, 228, 0.35)', fontSize: '11px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px' }}>
                  Tenant: {manager.tenantId || 'default'}
                </span>
              </div>
              <div style={{ fontSize: '11px', opacity: 0.85 }}>{manager.designation} • {manager.department}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, backgroundColor: 'rgba(16,185,129,0.2)', color: '#A7F3D0', padding: '4px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={13} /> RBAC Protected
            </span>
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await mgrRequest('/sales-manager/demo-data', 'DELETE');
                  await loadManagerDashboard();
                  notify(`Removed ${res.deletedCount || 0} dummy demo leads.`);
                } catch (err: any) {
                  setBanner(err?.message || 'Failed to clear demo data');
                }
              }}
              style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#FDE68A', border: '1px solid rgba(253, 230, 138, 0.35)', borderRadius: '9px', padding: '6px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
            >
              Clear Demo Data
            </button>
            <button type="button" onClick={() => void loadManagerDashboard()} style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#FFFFFF', borderRadius: '9px', padding: '7px 11px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <RefreshCw size={13} /> Sync
            </button>
            <button type="button" onClick={onLogout} style={{ background: 'rgba(225,29,72,0.85)', border: 'none', color: '#FFFFFF', borderRadius: '9px', padding: '7px 11px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <LogOut size={13} /> Exit
            </button>
          </div>
          <div className="sales-gold-trim" />
        </header>

        <main style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
          {banner && (
            <div className="sales-card-anim" style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 16px', borderRadius: '12px', fontSize: '12.5px', fontWeight: 800 }}>
              {banner}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <>
              {/* Executive Welcome Banner */}
              <div
                className="sales-card-anim"
                style={{
                  background: 'linear-gradient(135deg, #0B132B 0%, #1C2541 55%, #1E3A8A 100%)',
                  borderRadius: '18px',
                  padding: '18px 22px',
                  color: '#FFFFFF',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '14px',
                  boxShadow: '0 10px 26px rgba(11, 19, 43, 0.2)',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#FDE68A', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    SALES MANAGER COMMAND CENTER • {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                  <h2 style={{ margin: '4px 0 2px', fontSize: '21px', fontWeight: 900 }}>
                    Welcome back, {manager.name}
                  </h2>
                  <div style={{ fontSize: '12px', opacity: 0.85 }}>
                    {kpis.totalTeamMembers} Team Members • {kpis.unassignedLeads} Unassigned Leads • {kpis.pendingApprovals} Pending Approvals
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '6px 12px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: `conic-gradient(#D4AF37 ${Math.min(100, kpis.targetAchievementPct || 0)}%, rgba(255,255,255,0.18) 0%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9.5px', fontWeight: 900, color: '#FDE68A' }}>
                        {kpis.targetAchievementPct || 0}%
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#FDE68A', textTransform: 'uppercase' }}>Team Target</div>
                      <div style={{ fontSize: '12px', fontWeight: 900, color: '#FFFFFF' }}>{fmtINR(kpis.monthlyRevenue)}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setTab('leads')} style={{ backgroundColor: '#D4AF37', color: '#0F172A', border: 'none', borderRadius: '10px', padding: '8px 13px', fontSize: '12px', fontWeight: 900, cursor: 'pointer' }}>
                    Assign Leads ({kpis.unassignedLeads})
                  </button>
                  <button type="button" onClick={() => setTab('approvals')} style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', padding: '8px 13px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    Approvals ({kpis.pendingApprovals})
                  </button>
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as any)}
                    style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', padding: '8px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    <option value="all" style={{ color: '#0F172A' }}>All Time</option>
                    <option value="today" style={{ color: '#0F172A' }}>Today</option>
                    <option value="7d" style={{ color: '#0F172A' }}>Last 7 Days</option>
                    <option value="30d" style={{ color: '#0F172A' }}>Last 30 Days</option>
                  </select>
                </div>
              </div>

              {/* LIVE TEAM PULSE & QUICK ACTIONS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                <div className="sales-card" style={{ padding: '10px 14px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 900, color: '#0F172A', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ color: '#D97706' }}>⚡</span> LIVE TEAM PULSE
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span onClick={() => setTab('leads')} style={{ cursor: 'pointer', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#FFE4E6', color: '#BE123C' }}>
                      {kpis.unassignedLeads} Unassigned Leads
                    </span>
                    <span onClick={() => setTab('activities')} style={{ cursor: 'pointer', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#FEF3C7', color: '#B45309' }}>
                      {kpis.overdueFollowUps} Overdue Follow-ups
                    </span>
                    <span onClick={() => setTab('approvals')} style={{ cursor: 'pointer', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EDE9FE', color: '#6D28D9' }}>
                      {kpis.pendingApprovals} Pending Approvals
                    </span>
                    <span onClick={() => setTab('pipeline')} style={{ cursor: 'pointer', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                      {kpis.totalDeals} Active Deals
                    </span>
                  </div>
                </div>

                <div className="sales-card" style={{ padding: '9px 14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#64748B', marginRight: '4px' }}>QUICK ACTIONS:</span>
                  {[
                    { label: '+ Assign Leads', tabId: 'leads', bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
                    { label: '✓ Review Approvals', tabId: 'approvals', bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' },
                    { label: '🎯 Set Targets', tabId: 'team', bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
                    { label: '📢 Broadcast Team', tabId: 'comms', bg: '#FAF5FF', color: '#6D28D9', border: '#DDD6FE' },
                    { label: '📊 View Analytics', tabId: 'analytics', bg: '#F1F5F9', color: '#0F172A', border: '#CBD5E1' },
                  ].map((qa) => (
                    <button
                      key={qa.label}
                      type="button"
                      onClick={() => setTab(qa.tabId as any)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '8px',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        background: qa.bg,
                        color: qa.color,
                        border: `1px solid ${qa.border}`,
                        cursor: 'pointer',
                      }}
                    >
                      {qa.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8 Clickable Executive KPI Cards */}
              <div className="sales-hero-4 sales-stagger">
                <div onClick={() => setTab('pipeline')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)', border: '1px solid #CFE2FF', borderLeft: '4px solid #1E3A8A', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1E3A8A' }}>TEAM PIPELINE VALUE</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{fmtINR(kpis.totalPipelineValue)}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.totalDeals} total deals • {kpis.wonDeals} won</div>
                </div>
                <div onClick={() => setTab('pipeline')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857' }}>MONTHLY REVENUE</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{fmtINR(kpis.monthlyRevenue)}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.targetAchievementPct}% of {fmtINR(kpis.monthlyTeamTarget)}</div>
                </div>
                <div onClick={() => setTab('team')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FAF5FF 0%, #FFFFFF 100%)', border: '1px solid #E9D5FF', borderLeft: '4px solid #7C3AED', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#6D28D9' }}>TEAM MEMBERS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{kpis.totalTeamMembers}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.activeEmployees} Available now</div>
                </div>
                <div onClick={() => setTab('approvals')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FDF8EE 0%, #FFFFFF 100%)', border: '1px solid #F2DFB6', borderLeft: '4px solid #B58A45', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#9A6715' }}>PENDING APPROVALS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#9A6715', marginTop: '4px' }}>{kpis.pendingApprovals}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.unassignedLeads} unassigned leads</div>
                </div>
                <div onClick={() => setTab('leads')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 100%)', border: '1px solid #BAE6FD', borderLeft: '4px solid #0284C7', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#0369A1' }}>ASSIGNED LEADS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{kpis.totalAssignedLeads}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.qualifiedLeads} qualified / negotiation</div>
                </div>
                <div onClick={() => setTab('leads')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)', border: '1px solid #FECDD3', borderLeft: '4px solid #E11D48', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#BE123C' }}>UNASSIGNED LEADS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#BE123C', marginTop: '4px' }}>{kpis.unassignedLeads}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.newLeadsToday} new today</div>
                </div>
                <div onClick={() => setTab('activities')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)', border: '1px solid #FED7AA', borderLeft: '4px solid #EA580C', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#C2410C' }}>OVERDUE FOLLOW-UPS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#C2410C', marginTop: '4px' }}>{kpis.overdueFollowUps}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{kpis.followUpsDueToday} due today</div>
                </div>
                <div onClick={() => setTab('customers')} className="sales-kpi-card sales-sheen-card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 100%)', border: '1px solid #99F6E4', borderLeft: '4px solid #0D9488', borderRadius: '16px', padding: '15px 17px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#0F766E' }}>TEAM CUSTOMERS</div>
                  <div style={{ fontSize: '23px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{customers.length}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Active & converted accounts</div>
                </div>
              </div>

              {/* 2-Column Visual Graphs Row */}
              <div className="sales-grid-2" style={{ flexShrink: 0 }}>
                <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '18px 20px', borderTop: '4px solid #059669' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BarChart3 size={16} color="#059669" /> Team Workload & Pipeline Graph
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '10px', alignItems: 'end', height: '165px', padding: '14px 10px 10px', backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                    {[
                      { label: 'Leads', count: kpis.totalAssignedLeads, color: 'linear-gradient(180deg, #1E3A8A 0%, #0F172A 100%)' },
                      { label: 'Qualified', count: kpis.qualifiedLeads, color: 'linear-gradient(180deg, #7C3AED 0%, #4C1D95 100%)' },
                      { label: 'Deals', count: kpis.totalDeals, color: 'linear-gradient(180deg, #0D9488 0%, #115E59 100%)' },
                      { label: 'Won', count: kpis.wonDeals, color: 'linear-gradient(180deg, #10B981 0%, #047857 100%)' },
                      { label: 'Follow-ups', count: followUps.length, color: 'linear-gradient(180deg, #F59E0B 0%, #B45309 100%)' },
                      { label: 'Calls', count: calls.length, color: 'linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)' },
                    ].map((b, i) => {
                      const maxVal = Math.max(1, kpis.totalAssignedLeads, followUps.length, calls.length, kpis.totalDeals);
                      const h = Math.max(14, Math.round((b.count / maxVal) * 100));
                      return (
                        <div key={b.label} className="sales-card-anim" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', height: '100%', justifyContent: 'flex-end', animationDelay: `${i * 55}ms` }}>
                          <span style={{ fontSize: '11px', fontWeight: 900, color: '#0F172A' }}>{b.count}</span>
                          <div style={{ width: '100%', maxWidth: '34px', height: `${h}%`, background: b.color, borderRadius: '8px 8px 3px 3px' }} />
                          <span style={{ fontSize: '10px', fontWeight: 800, color: '#475569' }}>{b.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '18px 20px', borderTop: '4px solid #1E3A8A' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BarChart3 size={16} color="#1E3A8A" /> Lead Source Pie Chart
                  </h3>
                  {(() => {
                    const entries = Object.entries(
                      leads.reduce((acc: Record<string, number>, l: any) => {
                        const src = l.source || l.leadSource || 'CRM';
                        acc[src] = (acc[src] || 0) + 1;
                        return acc;
                      }, {})
                    ).slice(0, 5);
                    const total = Math.max(1, leads.length);
                    const palette = ['#1E3A8A', '#059669', '#D97706', '#7C3AED', '#0D9488'];
                    let accPct = 0;
                    const stops = entries.map(([, cnt], i) => {
                      const pct = (Number(cnt) / total) * 100;
                      const start = accPct;
                      accPct += pct;
                      return `${palette[i % palette.length]} ${start.toFixed(1)}% ${accPct.toFixed(1)}%`;
                    });
                    const gradient = stops.length > 0 ? `conic-gradient(${stops.join(', ')})` : 'conic-gradient(#E2E8F0 0% 100%)';

                    return (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '16px', flexWrap: 'wrap', backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '14px', minHeight: '165px' }}>
                        <div style={{ position: 'relative', width: '132px', height: '132px', borderRadius: '50%', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30, 58, 138, 0.16)', flexShrink: 0 }}>
                          <div style={{ width: '82px', height: '82px', borderRadius: '50%', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 2px 6px rgba(15,23,42,0.06)' }}>
                            <span style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{leads.length}</span>
                            <span style={{ fontSize: '9.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Leads</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', flex: '1 1 150px' }}>
                          {entries.map(([src, cnt], i) => {
                            const pct = Math.round((Number(cnt) / total) * 100);
                            return (
                              <div key={src} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800 }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', color: '#1E293B' }}>
                                  <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: palette[i % palette.length] }} />
                                  {src}
                                </span>
                                <span style={{ color: '#0F172A' }}>{String(cnt)} ({pct}%)</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="sales-card sales-card-anim" style={{ padding: '20px', borderTop: '4px solid #1E3A8A' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BarChart3 size={17} color="#1E3A8A" /> Employee-Wise Revenue & Target Leaderboard
                </h3>
                <div className="sales-table-wrap">
                  <table className="sales-table">
                    <thead>
                      <tr>
                        <th>Executive</th>
                        <th>Status</th>
                        <th>Leads</th>
                        <th>Won Deals</th>
                        <th>Revenue</th>
                        <th>Target Achievement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMembers.map((m: any) => (
                        <tr key={m._id} onClick={() => setSelectedEmp(m)} style={{ cursor: 'pointer' }}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)', color: '#FDE68A', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {String(m.name || 'EX').slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 900, color: '#0E1828' }}>{m.name}</div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{m.employeeId} • {m.designation}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', backgroundColor: m.availabilityStatus === 'Available' ? '#ECFDF5' : '#FEF3C7', color: m.availabilityStatus === 'Available' ? '#047857' : '#9A6715' }}>
                              {m.availabilityStatus}
                            </span>
                          </td>
                          <td>{m.stats.assignedLeads}</td>
                          <td>{m.stats.wonDeals} / {m.stats.totalDeals}</td>
                          <td style={{ fontWeight: 900, color: '#059669' }}>{fmtINR(m.stats.revenue)}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ flex: 1, height: '7px', backgroundColor: '#F1E8EE', borderRadius: '999px', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.max(4, m.stats.achievementPct)}%`, height: '100%', background: 'linear-gradient(90deg, #3E103E, #059669)' }} />
                              </div>
                              <strong style={{ fontSize: '11.5px' }}>{m.stats.achievementPct}%</strong>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB 1B: TEAM ANALYTICS & INDIVIDUAL GROWTH */}
          {tab === 'analytics' && (() => {
            const chosenEmp = analyticsEmpId === 'all' ? null : teamMembers.find((m: any) => m._id === analyticsEmpId) || null;

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="sales-card sales-card-anim" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', borderTop: '4px solid #1E3A8A' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0F172A' }}>
                      {chosenEmp ? `${chosenEmp.name} — Individual Performance & Growth` : 'All Team Members — Revenue & Growth Analytics'}
                    </h3>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      {chosenEmp ? `${chosenEmp.employeeId} • Revenue: ${fmtINR(chosenEmp.stats.revenue)} • Target: ${chosenEmp.stats.achievementPct}%` : `Team Revenue: ${fmtINR(kpis.monthlyRevenue)} • Target Achievement: ${kpis.targetAchievementPct}%`}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select value={analyticsEmpId} onChange={(e) => setAnalyticsEmpId(e.target.value)} className="sales-input" style={{ width: 'auto', minWidth: '220px', fontWeight: 800 }}>
                      <option value="all">All Team Members ({teamMembers.length})</option>
                      {teamMembers.map((m: any) => (
                        <option key={m._id} value={m._id}>{m.name} ({m.employeeId})</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const rows = (chosenEmp ? [chosenEmp] : teamMembers).map((m: any) => [
                          m.employeeId,
                          `"${m.name}"`,
                          m.stats.assignedLeads,
                          m.stats.callsCount,
                          m.stats.pendingFollowUps,
                          m.stats.wonDeals,
                          m.stats.revenue,
                          m.stats.target,
                          `${m.stats.achievementPct}%`,
                        ]);
                        const csv = ['Employee ID,Name,Leads,Calls,Pending Follow-ups,Won Deals,Revenue,Target,Achievement', ...rows.map((r: any[]) => r.join(','))].join('\n');
                        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `manager-team-analytics.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="sales-btn-primary"
                      style={{ padding: '8px 14px', fontSize: '12px' }}
                    >
                      Export CSV
                    </button>
                  </div>
                </div>

                {(() => {
                  const scopedLeads = chosenEmp ? leads.filter((l: any) => l.assignedTo?._id === chosenEmp._id) : leads;
                  const scopedDeals = chosenEmp ? deals.filter((d: any) => d.owner?._id === chosenEmp._id || d.assignedTo?._id === chosenEmp._id) : deals;
                  const wonDealsCount = chosenEmp ? chosenEmp.stats.wonDeals : kpis.wonDeals;
                  const totalDealsCount = scopedDeals.length || (chosenEmp ? chosenEmp.stats.totalDeals : kpis.totalDeals);
                  const leadToDealPct = scopedLeads.length > 0 ? Math.round((totalDealsCount / scopedLeads.length) * 100) : 0;
                  const winRatePct = totalDealsCount > 0 ? Math.round((wonDealsCount / totalDealsCount) * 100) : 0;
                  const totalDealVal = scopedDeals.reduce((s: number, d: any) => s + Number(d.value || d.amount || 0), 0);
                  const avgDealSize = totalDealsCount > 0 ? Math.round(totalDealVal / totalDealsCount) : 0;

                  // Deal Stage Funnel
                  const stageMap: Record<string, { count: number; val: number }> = {};
                  scopedDeals.forEach((d: any) => {
                    const st = d.stage || 'Qualification';
                    if (!stageMap[st]) stageMap[st] = { count: 0, val: 0 };
                    stageMap[st].count += 1;
                    stageMap[st].val += Number(d.value || d.amount || 0);
                  });
                  const stageEntries = Object.entries(stageMap).sort((a, b) => b[1].count - a[1].count);
                  const maxStageCount = Math.max(1, ...stageEntries.map(([, v]) => v.count));
                  const stageColors = ['#2563EB', '#7C3AED', '#D97706', '#059669', '#E11D48'];

                  // Lead Priority Pie Chart
                  const prioCounts: Record<string, number> = {};
                  scopedLeads.forEach((l: any) => {
                    const p = l.priority || 'Medium';
                    prioCounts[p] = (prioCounts[p] || 0) + 1;
                  });
                  const prioPalette: Record<string, string> = { Urgent: '#E11D48', High: '#D97706', Medium: '#2563EB', Low: '#059669' };
                  const prioEntries = Object.entries(prioCounts).sort((a, b) => b[1] - a[1]);
                  const totalPrio = Math.max(1, scopedLeads.length);
                  let acc = 0;
                  const prioSlices = prioEntries.map(([name, count]) => {
                    const pct = (count / totalPrio) * 100;
                    const start = acc;
                    acc += pct;
                    return { name, count, pct: Math.round(pct), start, end: acc, color: prioPalette[name] || '#64748B' };
                  });
                  const prioConic = prioSlices.length > 0
                    ? `conic-gradient(${prioSlices.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(', ')})`
                    : 'conic-gradient(#E2E8F0 0% 100%)';

                  return (
                    <>
                      {/* 4 Growth & Conversion KPIs */}
                      <div className="sales-hero-4 sales-stagger" style={{ flexShrink: 0 }}>
                        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)', border: '1px solid #CFE2FF', borderLeft: '4px solid #2563EB', borderRadius: '16px', padding: '14px 16px' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1E40AF' }}>LEAD → DEAL CONVERSION</div>
                          <div style={{ fontSize: '22px', fontWeight: 900, color: '#1E3A8A', marginTop: '4px' }}>{leadToDealPct}%</div>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{totalDealsCount} deals from {scopedLeads.length} leads</div>
                        </div>
                        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderLeft: '4px solid #059669', borderRadius: '16px', padding: '14px 16px' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#047857' }}>DEAL WIN RATE</div>
                          <div style={{ fontSize: '22px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{winRatePct}%</div>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{wonDealsCount} won / {totalDealsCount} total</div>
                        </div>
                        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FDF8EE 0%, #FFFFFF 100%)', border: '1px solid #F2DFB6', borderLeft: '4px solid #D97706', borderRadius: '16px', padding: '14px 16px' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#B45309' }}>AVG DEAL SIZE</div>
                          <div style={{ fontSize: '22px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{fmtINR(avgDealSize)}</div>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Across {totalDealsCount} deals</div>
                        </div>
                        <div className="sales-kpi-card sales-sheen-card" style={{ background: 'linear-gradient(135deg, #FAF5FF 0%, #FFFFFF 100%)', border: '1px solid #E9D5FF', borderLeft: '4px solid #7C3AED', borderRadius: '16px', padding: '14px 16px' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#6D28D9' }}>PIPELINE VALUE</div>
                          <div style={{ fontSize: '22px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{fmtINR(totalDealVal)}</div>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Active deal volume</div>
                        </div>
                      </div>

                      {/* 2 Distinct Charts: Deal Stage Funnel & Lead Priority Pie */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', flexShrink: 0 }}>
                        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px', borderTop: '4px solid #7C3AED' }}>
                          <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 900 }}>Deal Stage Conversion Funnel</h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0', minHeight: '185px', justifyContent: 'center' }}>
                            {stageEntries.length === 0 ? (
                              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 700 }}>No deals in pipeline yet</div>
                            ) : stageEntries.map(([stage, info], idx) => (
                              <div key={stage} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800 }}>
                                  <span style={{ color: '#0F172A' }}>{stage}</span>
                                  <span style={{ color: '#475569' }}>{info.count} deals • {fmtINR(info.val)}</span>
                                </div>
                                <div style={{ width: '100%', height: '10px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                                  <div style={{ width: `${Math.max(8, Math.round((info.count / maxStageCount) * 100))}%`, height: '100%', background: stageColors[idx % stageColors.length], borderRadius: '999px' }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px', borderTop: '4px solid #E11D48' }}>
                          <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 900 }}>Lead Priority & Urgency Breakdown (Pie Chart)</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0', minHeight: '185px' }}>
                            <div style={{ position: 'relative', width: '132px', height: '132px', borderRadius: '50%', background: prioConic, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(15,23,42,0.12)' }}>
                              <div style={{ width: '74px', height: '74px', borderRadius: '50%', background: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>{scopedLeads.length}</span>
                                <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748B' }}>LEADS</span>
                              </div>
                            </div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '140px' }}>
                              {prioSlices.length === 0 ? (
                                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 700 }}>No lead priority data</div>
                              ) : prioSlices.map((s) => (
                                <div key={s.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: s.color, display: 'inline-block' }} />
                                    <span style={{ color: '#1E293B' }}>{s.name}</span>
                                  </div>
                                  <span style={{ color: '#475569' }}>{s.count} ({s.pct}%)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Platform-Wise Leads Area Graph */}
                      {(() => {
                        const platformCounts: Record<string, number> = {};
                        scopedLeads.forEach((l: any) => {
                          const p = l.source || 'CRM';
                          platformCounts[p] = (platformCounts[p] || 0) + 1;
                        });
                        const platformEntries = Object.entries(platformCounts).sort((a, b) => b[1] - a[1]);
                        const maxPlatformCount = Math.max(1, ...platformEntries.map(([, c]) => c));
                        const dotColors = ['#E11D48', '#2563EB', '#059669', '#7C3AED', '#D97706'];

                        const svgW = 640;
                        const svgH = 190;
                        const padX = 56;
                        const padTop = 28;
                        const padBottom = 36;
                        const plotW = svgW - padX * 2;
                        const plotH = svgH - padTop - padBottom;

                        const pts = platformEntries.map(([platform, count], idx) => {
                          const x = platformEntries.length === 1
                            ? svgW / 2
                            : padX + (idx / (platformEntries.length - 1)) * plotW;
                          const y = padTop + plotH - (count / maxPlatformCount) * plotH;
                          const pct = scopedLeads.length > 0 ? Math.round((count / scopedLeads.length) * 100) : 0;
                          return { platform, count, pct, x, y, color: dotColors[idx % dotColors.length] };
                        });

                        const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                        const areaPath = pts.length > 0
                          ? `${linePath} L ${pts[pts.length - 1].x} ${padTop + plotH} L ${pts[0].x} ${padTop + plotH} Z`
                          : '';

                        return (
                          <div className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '20px', borderTop: '4px solid #0D9488', flexShrink: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                              <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Platform-Wise Leads Area Graph ({scopedLeads.length} Total Leads)</h4>
                              <span style={{ fontSize: '11px', fontWeight: 800, color: '#0F766E', background: '#CCFBF1', padding: '3px 10px', borderRadius: '999px' }}>
                                Area Trend • Leads per Platform
                              </span>
                            </div>
                            {pts.length === 0 ? (
                              <div style={{ padding: '24px', textAlign: 'center', fontSize: '12px', color: '#64748B', fontWeight: 700, backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                                No platform lead data available
                              </div>
                            ) : (
                              <div style={{ backgroundColor: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '12px' }}>
                                <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: '200px', display: 'block' }}>
                                  <defs>
                                    <linearGradient id="platformAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#0D9488" stopOpacity="0.42" />
                                      <stop offset="65%" stopColor="#2563EB" stopOpacity="0.16" />
                                      <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                                    </linearGradient>
                                  </defs>

                                  {/* Horizontal Grid Lines */}
                                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                                    const gy = padTop + plotH * (1 - t);
                                    return (
                                      <line key={t} x1={padX - 16} y1={gy} x2={svgW - padX + 16} y2={gy} stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1" />
                                    );
                                  })}

                                  {/* Area Fill */}
                                  {pts.length > 1 && <path d={areaPath} fill="url(#platformAreaGrad)" />}

                                  {/* Line Stroke */}
                                  {pts.length > 1 && <path d={linePath} fill="none" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}

                                  {/* Data Points & Labels */}
                                  {pts.map((p) => (
                                    <g key={p.platform}>
                                      <circle cx={p.x} cy={p.y} r="7" fill="#FFFFFF" stroke={p.color} strokeWidth="3.5" />
                                      <text x={p.x} y={p.y - 12} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0F172A">
                                        {p.count} ({p.pct}%)
                                      </text>
                                      <text x={p.x} y={padTop + plotH + 22} textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">
                                        {p.platform}
                                      </text>
                                    </g>
                                  ))}
                                </svg>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Executive Conversion & Efficiency Matrix */}
                      <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                          <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 900, color: '#0F172A' }}>
                            Executive Conversion & Efficiency Matrix ({chosenEmp ? 1 : teamMembers.length})
                          </h4>
                          {chosenEmp && (
                            <button type="button" onClick={() => setAnalyticsEmpId('all')} className="sales-btn-primary" style={{ padding: '6px 12px', fontSize: '11px' }}>
                              Show All Team Members
                            </button>
                          )}
                        </div>
                        <div className="sales-table-wrap">
                          <table className="sales-table">
                            <thead>
                              <tr>
                                <th>Executive</th>
                                <th>Lead → Deal %</th>
                                <th>Win Rate %</th>
                                <th>Calls Logged</th>
                                <th>Pending Follow-ups</th>
                                <th>Pending Tasks</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(chosenEmp ? [chosenEmp] : teamMembers).map((m: any) => {
                                const convPct = m.stats.assignedLeads > 0 ? Math.round((m.stats.totalDeals / m.stats.assignedLeads) * 100) : 0;
                                const winPct = m.stats.totalDeals > 0 ? Math.round((m.stats.wonDeals / m.stats.totalDeals) * 100) : 0;
                                return (
                                  <tr key={m._id} onClick={() => setAnalyticsEmpId(m._id)} style={{ cursor: 'pointer' }}>
                                    <td>
                                      <div style={{ fontWeight: 900, color: '#0F172A' }}>{m.name}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{m.employeeId} • {m.stats.assignedLeads} leads</div>
                                    </td>
                                    <td>
                                      <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EFF6FF', color: '#1D4ED8' }}>
                                        {convPct}%
                                      </span>
                                    </td>
                                    <td>
                                      <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                                        {winPct}%
                                      </span>
                                    </td>
                                    <td style={{ fontWeight: 800 }}>{m.stats.callsCount}</td>
                                    <td style={{ fontWeight: 800, color: m.stats.pendingFollowUps > 0 ? '#D97706' : '#059669' }}>{m.stats.pendingFollowUps}</td>
                                    <td style={{ fontWeight: 800, color: m.stats.pendingTasks > 0 ? '#E11D48' : '#059669' }}>{m.stats.pendingTasks}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            );
          })()}

          {/* TAB 2: TEAM & TARGETS */}
          {tab === 'team' && (() => {
            const filteredTeam = teamMembers.filter((m: any) => {
              const q = teamSalesSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                (m.name || '').toLowerCase().includes(q) ||
                (m.email || '').toLowerCase().includes(q) ||
                (m.employeeId || '').toLowerCase().includes(q) ||
                (m.designation || '').toLowerCase().includes(q) ||
                (m.availabilityStatus || '').toLowerCase().includes(q)
              );
            });

            const totalTeamRevenue = filteredTeam.reduce((s, m) => s + (m.stats?.revenue || 0), 0);
            const totalTeamLeads = filteredTeam.reduce((s, m) => s + (m.stats?.assignedLeads || 0), 0);
            const totalTeamDeals = filteredTeam.reduce((s, m) => s + (m.stats?.totalDeals || 0), 0);
            const totalTeamWon = filteredTeam.reduce((s, m) => s + (m.stats?.wonDeals || 0), 0);
            const totalTeamTarget = filteredTeam.reduce((s, m) => s + (m.stats?.target || 0), 0);
            const avgAchievement = filteredTeam.length > 0 ? Math.round(totalTeamRevenue / Math.max(1, totalTeamTarget) * 100) : 0;

            const availabilityStyle = (status: string) => {
              switch (status) {
                case 'Available': return { bg: '#DCFCE7', color: '#15803D', border: '#A7F3D0', dot: '#15803D' };
                case 'Busy': return { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A', dot: '#B45309' };
                case 'On Leave': return { bg: '#FFE4E6', color: '#BE123C', border: '#FECDD3', dot: '#BE123C' };
                case 'Offline': return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0', dot: '#64748B' };
                default: return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0', dot: '#64748B' };
              }
            };

            const achievementColor = (pct: number) => (pct >= 75 ? '#059669' : pct >= 40 ? '#D97706' : '#BE123C');

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* KPI Cards */}
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Team Members</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{filteredTeam.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredTeam.filter((m: any) => m.availabilityStatus === 'Available').length} Available</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Team Revenue</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{fmtINR(totalTeamRevenue)}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{avgAchievement}% of Team Target</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FEF3C7, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>Assigned Leads</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{totalTeamLeads}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{totalTeamDeals} Total Deals</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)', borderLeft: '4px solid #7C3AED' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#6D28D9', textTransform: 'uppercase' }}>Won Deals</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{totalTeamWon}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{Math.round((totalTeamWon / Math.max(1, totalTeamDeals)) * 100)}% Win Rate</div>
                  </div>
                </div>

                {/* Header + Search + View Toggle */}
                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #1E3A8A' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Team Sales ({filteredTeam.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>All sales employees in your tenant — updates live when new accounts are created</div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button
                        type="button"
                        onClick={() => setTeamSalesViewMode('table')}
                        style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: teamSalesViewMode === 'table' ? '#1E3A8A' : 'transparent', color: teamSalesViewMode === 'table' ? '#FFFFFF' : '#475569' }}
                      >
                        Table
                      </button>
                      <button
                        type="button"
                        onClick={() => setTeamSalesViewMode('cards')}
                        style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: teamSalesViewMode === 'cards' ? '#1E3A8A' : 'transparent', color: teamSalesViewMode === 'cards' ? '#FFFFFF' : '#475569' }}
                      >
                        Cards
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input
                      type="text"
                      value={teamSalesSearch}
                      onChange={(e) => setTeamSalesSearch(e.target.value)}
                      placeholder="Search by name, email, employee ID, designation..."
                      className="sales-input"
                      style={{ flex: '1 1 260px', maxWidth: '380px', background: '#FFFFFF' }}
                    />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['all', 'Available', 'Busy', 'On Leave', 'Offline'].map((f) => (
                        <button key={f} type="button" style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', cursor: 'pointer' }}>
                          {f === 'all' ? `All (${filteredTeam.length})` : `${f} (${filteredTeam.filter((m: any) => m.availabilityStatus === f).length})`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* TABLE VIEW (DEFAULT) */}
                  {teamSalesViewMode === 'table' ? (
                    <div className="sales-table-wrap" style={{ borderTop: '1px solid #E2E8F0' }}>
                      <table className="sales-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Designation</th>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Availability</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Leads</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Deals (Won)</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Revenue</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Achievement</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTeam.map((m: any) => {
                            const st = m.availabilityStatus || 'Available';
                            const stStyle = availabilityStyle(st);
                            const initials = (m.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                            const ach = m.stats?.achievementPct || 0;
                            return (
                              <tr key={m._id} style={{ borderBottom: '1px solid #F1F5F9', transition: 'all 0.2s ease' }}>
                                <td style={{ padding: '14px', fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 800, color: '#0F172A' }}>{m.name}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{m.employeeId}</div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ padding: '14px', fontSize: '12px', color: '#334155' }}>{m.designation}</td>
                                <td style={{ padding: '14px' }}>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}`, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: stStyle.dot }} />
                                    {st}
                                  </span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>{m.stats?.assignedLeads || 0}</td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{m.stats?.totalDeals || 0}</span>
                                  <span style={{ fontSize: '11px', color: '#64748B', marginLeft: '4px' }}>({m.stats?.wonDeals || 0} won)</span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right', fontWeight: 900, color: '#059669' }}>{fmtINR(m.stats?.revenue || 0)}</td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <span style={{ fontWeight: 800, color: achievementColor(ach) }}>{ach}%</span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTargetModalEmp(m);
                                      setNewTargetVal(String(m.stats?.target || 500000));
                                    }}
                                    style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 800, background: '#F8FAFC', color: '#1E3A8A', border: '1px solid #C7D2FE', cursor: 'pointer' }}
                                  >
                                    Set Target
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredTeam.length === 0 && (
                            <tr>
                              <td colSpan={8} style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>No sales team members found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px', borderTop: '1px solid #E2E8F0', paddingTop: '8px' }}>
                      {filteredTeam.map((m: any, idx: number) => {
                        const st = m.availabilityStatus || 'Available';
                        const stStyle = availabilityStyle(st);
                        const initials = (m.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        const ach = m.stats?.achievementPct || 0;
                        return (
                          <div key={m._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '16px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px', animationDelay: `${idx * 40}ms` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  {initials}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '15px' }}>{m.name}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{m.employeeId}</div>
                                </div>
                              </div>
                              <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}` }}>
                                {st}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Designation</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.designation}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Department</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.department}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Leads / Deals</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.stats?.assignedLeads || 0} / {m.stats?.totalDeals || 0}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Revenue</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669' }}>{fmtINR(m.stats?.revenue || 0)}</div>
                              </div>
                            </div>
                            <div style={{ backgroundColor: '#F1F5F9', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0', marginTop: '6px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Target Achievement</div>
                                  <div style={{ fontSize: '13px', fontWeight: 900, color: achievementColor(ach) }}>{ach}%</div>
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{fmtINR(m.stats?.revenue || 0)} / {fmtINR(m.stats?.target || 0)}</div>
                              </div>
                              <div style={{ height: '4px', background: '#E2E8F0', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', background: achievementColor(ach), width: `${Math.min(100, ach)}%` }} />
                              </div>
                            </div>
                            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetModalEmp(m);
                                  setNewTargetVal(String(m.stats?.target || 500000));
                                }}
                                style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 800, background: '#F8FAFC', color: '#1E3A8A', border: '1px solid #C7D2FE', cursor: 'pointer' }}
                              >
                                Set Target
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {filteredTeam.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '32px', textAlign: 'center', color: '#94A3B8' }}>No sales team members found.</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 3: LEAD DISTRIBUTION */}
          {tab === 'leads' && (() => {
            const totalLeadVal = leads.reduce((s: number, l: any) => s + Number(l.estimatedBudget || l.estimatedValue || 0), 0);
            const unassignedCount = leads.filter((l: any) => !l.assignedTo).length;
            const highUrgentCount = leads.filter((l: any) => l.priority === 'High' || l.priority === 'Urgent').length;
            const filteredLeads = leads.filter((l: any) => {
              const q = leadSearch.trim().toLowerCase();
              const matchesSearch = !q ||
                (l.customerName || '').toLowerCase().includes(q) ||
                (l.leadId || '').toLowerCase().includes(q) ||
                (l.phone || '').toLowerCase().includes(q) ||
                (l.source || '').toLowerCase().includes(q) ||
                (l.assignedTo?.name || '').toLowerCase().includes(q);
              if (!matchesSearch) return false;
              if (leadFilter === 'unassigned') return !l.assignedTo;
              if (leadFilter === 'high') return l.priority === 'High' || l.priority === 'Urgent';
              if (leadFilter === 'proposal') return (l.lifecycleStage || '').toLowerCase().includes('proposal');
              if (leadFilter === 'negotiation') return (l.lifecycleStage || '').toLowerCase().includes('negotiation');
              return true;
            });
            const allFilteredSelected = filteredLeads.length > 0 && filteredLeads.every((l: any) => selectedLeadIds.includes(l._id));

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* 4 Colorful KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Team Leads</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{leads.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredLeads.length} shown</div>
                  </div>
                  <div className="sales-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFF1F2, #FFFFFF)', borderLeft: '4px solid #E11D48' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#BE123C', textTransform: 'uppercase' }}>Unassigned Leads</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#BE123C', marginTop: '4px' }}>{unassignedCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{unassignedCount > 0 ? 'Needs immediate assignment' : 'All leads assigned'}</div>
                  </div>
                  <div className="sales-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>High / Urgent Priority</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{highUrgentCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Hot deals requiring focus</div>
                  </div>
                  <div className="sales-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Total Lead Value</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{fmtINR(totalLeadVal)}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Estimated pipeline potential</div>
                  </div>
                </div>

                {/* Main Lead Distribution Card */}
                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Team Lead Distribution ({filteredLeads.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Select leads below and assign them to any sales executive in one click</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                        <button
                          type="button"
                          onClick={() => setLeadViewMode('table')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '7px',
                            fontSize: '12px',
                            fontWeight: 800,
                            border: 'none',
                            cursor: 'pointer',
                            background: leadViewMode === 'table' ? '#1E3A8A' : 'transparent',
                            color: leadViewMode === 'table' ? '#FFFFFF' : '#475569',
                          }}
                        >
                          Table
                        </button>
                        <button
                          type="button"
                          onClick={() => setLeadViewMode('cards')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '7px',
                            fontSize: '12px',
                            fontWeight: 800,
                            border: 'none',
                            cursor: 'pointer',
                            background: leadViewMode === 'cards' ? '#1E3A8A' : 'transparent',
                            color: leadViewMode === 'cards' ? '#FFFFFF' : '#475569',
                          }}
                        >
                          Cards
                        </button>
                      </div>
                      <select value={assignEmpId} onChange={(e) => setAssignEmpId(e.target.value)} className="sales-input" style={{ width: 'auto', fontWeight: 700 }}>
                        <option value="">-- Select Sales Executive (Lowest Leads First) --</option>
                        {[...teamMembers]
                          .sort((a: any, b: any) => (a.stats?.assignedLeads || 0) - (b.stats?.assignedLeads || 0))
                          .map((m: any) => (
                            <option key={m._id} value={m._id}>{m.name} ({m.stats?.assignedLeads || 0} leads)</option>
                          ))}
                      </select>
                      <button type="button" onClick={handleAssignLeads} disabled={!assignEmpId || selectedLeadIds.length === 0} className="sales-btn-primary">
                        Assign Selected ({selectedLeadIds.length})
                      </button>
                    </div>
                  </div>

                  {/* Search & Filter Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Search lead name, ID, phone, source, or executive..."
                      className="sales-input"
                      style={{ flex: '1 1 240px', maxWidth: '340px', background: '#FFFFFF' }}
                    />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {[
                        { id: 'all', label: `All (${leads.length})` },
                        { id: 'unassigned', label: `Unassigned (${unassignedCount})` },
                        { id: 'high', label: `High / Urgent (${highUrgentCount})` },
                        { id: 'proposal', label: 'Proposal Sent' },
                        { id: 'negotiation', label: 'Negotiation' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setLeadFilter(f.id as any)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            border: leadFilter === f.id ? '1px solid #2563EB' : '1px solid #CBD5E1',
                            background: leadFilter === f.id ? '#2563EB' : '#FFFFFF',
                            color: leadFilter === f.id ? '#FFFFFF' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {leadViewMode === 'table' ? (
                    <div className="sales-table-wrap">
                      <table className="sales-table">
                        <thead>
                          <tr>
                            <th style={{ width: '44px' }}>
                              <input
                                type="checkbox"
                                checked={allFilteredSelected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedLeadIds(Array.from(new Set([...selectedLeadIds, ...filteredLeads.map((l: any) => l._id)])));
                                  } else {
                                    const filteredSet = new Set(filteredLeads.map((l: any) => l._id));
                                    setSelectedLeadIds((prev) => prev.filter((id) => !filteredSet.has(id)));
                                  }
                                }}
                                title="Select all visible leads"
                              />
                            </th>
                            <th>Lead</th>
                            <th>Source & Priority</th>
                            <th>Stage</th>
                            <th>Assigned To</th>
                            <th>Value</th>
                            <th>Direct Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredLeads.map((l: any) => {
                            const prio = l.priority || 'Medium';
                            const prioStyle = prio === 'Urgent'
                              ? { bg: '#FFE4E6', color: '#BE123C' }
                              : prio === 'High'
                              ? { bg: '#FEF3C7', color: '#B45309' }
                              : { bg: '#E0F2FE', color: '#0369A1' };
                            const stage = l.lifecycleStage || 'New';
                            const stageStyle = stage.toLowerCase().includes('negotiation')
                              ? { bg: '#EDE9FE', color: '#6D28D9' }
                              : stage.toLowerCase().includes('proposal')
                              ? { bg: '#DCFCE7', color: '#15803D' }
                              : { bg: '#F1F5F9', color: '#334155' };
                            const initials = (l.customerName || 'L').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

                            return (
                              <tr key={l._id}>
                                <td>
                                  <input
                                    type="checkbox"
                                    checked={selectedLeadIds.includes(l._id)}
                                    onChange={(e) =>
                                      setSelectedLeadIds((prev) =>
                                        e.target.checked ? [...prev, l._id] : prev.filter((id) => id !== l._id)
                                      )
                                    }
                                  />
                                </td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 900, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 900, color: '#0F172A' }}>{l.customerName}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{l.leadId} • {l.phone}</div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: '#F1F5F9', color: '#334155' }}>
                                      {l.source || 'CRM'}
                                    </span>
                                    <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: prioStyle.bg, color: prioStyle.color }}>
                                      {prio}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: stageStyle.bg, color: stageStyle.color }}>
                                    {stage}
                                  </span>
                                </td>
                                <td>
                                  {l.assignedTo?.name ? (
                                    <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                                      {l.assignedTo.name}
                                    </span>
                                  ) : (
                                    <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#FFE4E6', color: '#BE123C' }}>
                                      Unassigned
                                    </span>
                                  )}
                                </td>
                                <td style={{ fontWeight: 900, color: '#059669' }}>{fmtINR(l.estimatedBudget || l.estimatedValue || 0)}</td>
                                <td>
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '4px', width: 'max-content' }}>
                                    <a href={`tel:${l.phone || ''}`} style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#10B981', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                      📞 Call
                                    </a>
                                    <a href={`https://wa.me/${(l.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#0D9488', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                      💬 Chat
                                    </a>
                                    <a href={`mailto:${l.email || ''}`} style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#2563EB', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                      ✉️ Email
                                    </a>
                                    <button type="button" onClick={() => { setBanner(`Follow-up reminder noted for ${l.customerName}`); setTab('activities'); }} style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#F59E0B', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                      ⏰ Remind
                                    </button>
                                    <button type="button" onClick={() => setTab('approvals')} style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#7C3AED', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                      📄 Quote
                                    </button>
                                    <button type="button" onClick={() => setInfoLead(l)} style={{ padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#3E103E', color: '#FDE68A', border: 'none', cursor: 'pointer' }}>
                                      ℹ️ Info
                                    </button>
                                    <button type="button" onClick={() => setAssignModalLead(l)} style={{ gridColumn: '1 / -1', padding: '4px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 900, background: '#1E3A8A', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                      👤 Assign Lead
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                      {filteredLeads.map((l: any) => {
                        const prio = l.priority || 'Medium';
                        const prioStyle = prio === 'Urgent'
                          ? { bg: '#FFE4E6', color: '#BE123C' }
                          : prio === 'High'
                          ? { bg: '#FEF3C7', color: '#B45309' }
                          : { bg: '#E0F2FE', color: '#0369A1' };
                        const stage = l.lifecycleStage || 'New';
                        const stageStyle = stage.toLowerCase().includes('negotiation')
                          ? { bg: '#EDE9FE', color: '#6D28D9' }
                          : stage.toLowerCase().includes('proposal')
                          ? { bg: '#DCFCE7', color: '#15803D' }
                          : { bg: '#F1F5F9', color: '#334155' };
                        const initials = (l.customerName || 'L').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        const isSelected = selectedLeadIds.includes(l._id);

                        return (
                          <div
                            key={l._id}
                            className="sales-card sales-sheen-card"
                            style={{
                              padding: '14px',
                              borderRadius: '14px',
                              border: isSelected ? '2px solid #2563EB' : '1px solid #E2E8F0',
                              background: isSelected ? '#EFF6FF' : '#FFFFFF',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  {initials}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>{l.customerName}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B' }}>{l.leadId} • {l.phone}</div>
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) =>
                                  setSelectedLeadIds((prev) =>
                                    e.target.checked ? [...prev, l._id] : prev.filter((id) => id !== l._id)
                                  )
                                }
                              />
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: '#F1F5F9', color: '#334155' }}>
                                {l.source || 'CRM'}
                              </span>
                              <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: prioStyle.bg, color: prioStyle.color }}>
                                {prio}
                              </span>
                              <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: stageStyle.bg, color: stageStyle.color }}>
                                {stage}
                              </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
                              {l.assignedTo?.name ? (
                                <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                                  {l.assignedTo.name}
                                </span>
                              ) : (
                                <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#FFE4E6', color: '#BE123C' }}>
                                  Unassigned
                                </span>
                              )}
                              <span style={{ fontWeight: 900, color: '#059669', fontSize: '14px' }}>
                                {fmtINR(l.estimatedBudget || l.estimatedValue || 0)}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px', paddingTop: '4px' }}>
                              <a href={`tel:${l.phone || ''}`} style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#10B981', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                📞 Call
                              </a>
                              <a href={`https://wa.me/${(l.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#0D9488', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                💬 Chat
                              </a>
                              <a href={`mailto:${l.email || ''}`} style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#2563EB', color: '#FFFFFF', textDecoration: 'none', textAlign: 'center' }}>
                                ✉️ Email
                              </a>
                              <button type="button" onClick={() => { setBanner(`Follow-up reminder noted for ${l.customerName}`); setTab('activities'); }} style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#F59E0B', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                ⏰ Remind
                              </button>
                              <button type="button" onClick={() => setTab('approvals')} style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#7C3AED', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                📄 Quote
                              </button>
                              <button type="button" onClick={() => setInfoLead(l)} style={{ padding: '5px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: '#3E103E', color: '#FDE68A', border: 'none', cursor: 'pointer' }}>
                                ℹ️ Info
                              </button>
                              <button type="button" onClick={() => setAssignModalLead(l)} style={{ gridColumn: '1 / -1', padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 900, background: '#1E3A8A', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}>
                                👤 Assign Lead
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Assign Lead Modal (Lowest Leads First) */}
                {assignModalLead && (
                  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
                    <div className="sales-card sales-card-anim" style={{ width: '100%', maxWidth: '520px', maxHeight: '85vh', overflow: 'hidden', borderRadius: '18px', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)' }}>
                      <div style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 65%, #0D9488 100%)', padding: '16px 20px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '10.5px', fontWeight: 900, color: '#FDE68A', letterSpacing: '0.06em' }}>ASSIGN LEAD (LOWEST LEADS FIRST)</div>
                          <h3 style={{ margin: '3px 0 0', fontSize: '17px', fontWeight: 900 }}>
                            {assignModalLead.customerName} <span style={{ opacity: 0.8, fontSize: '13px' }}>({assignModalLead.leadId})</span>
                          </h3>
                        </div>
                        <button type="button" onClick={() => setAssignModalLead(null)} style={{ background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '6px 10px', fontWeight: 900, cursor: 'pointer' }}>
                          ✕
                        </button>
                      </div>
                      <div style={{ padding: '14px 18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '9px' }}>
                        {[...teamMembers]
                          .sort((a: any, b: any) => (a.stats?.assignedLeads || 0) - (b.stats?.assignedLeads || 0))
                          .map((m: any) => {
                            const initials = (m.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                            const leadCnt = m.stats?.assignedLeads || 0;
                            return (
                              <div key={m._id} className="sales-sheen-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {initials}
                                  </div>
                                  <div>
                                    <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '13.5px' }}>{m.name}</div>
                                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                      <span>{m.employeeId}</span>
                                      <span style={{ padding: '2px 8px', borderRadius: '999px', background: leadCnt === 0 ? '#DCFCE7' : '#EFF6FF', color: leadCnt === 0 ? '#15803D' : '#1D4ED8', fontWeight: 800 }}>
                                        {leadCnt} leads
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await mgrRequest('/sales-manager/leads/assign', 'POST', {
                                        leadIds: [assignModalLead._id],
                                        employeeId: m._id,
                                      });
                                      setAssignModalLead(null);
                                      await loadManagerDashboard();
                                      notify(`Lead assigned successfully to ${m.name}!`);
                                    } catch (err: any) {
                                      setBanner(err?.message || 'Failed to assign lead');
                                    }
                                  }}
                                  style={{ padding: '7px 15px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: 'linear-gradient(135deg, #059669, #0D9488)', color: '#FFFFFF', border: 'none', cursor: 'pointer', boxShadow: '0 4px 10px rgba(5, 150, 105, 0.25)' }}
                                >
                                  ✓ Assign
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Lead 360 Info Modal */}
                {infoLead && (
                  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
                    <div className="sales-card" style={{ width: '100%', maxWidth: '480px', padding: '20px', borderRadius: '16px', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B' }}>{infoLead.leadId} • LEAD 360° INFO</div>
                          <h3 style={{ margin: '2px 0 0', fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>{infoLead.customerName}</h3>
                        </div>
                        <button type="button" onClick={() => setInfoLead(null)} style={{ background: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '6px 10px', fontWeight: 900, cursor: 'pointer' }}>
                          ✕
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12.5px', background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                        <div><span style={{ color: '#64748B' }}>Phone:</span> <strong>{infoLead.phone || 'N/A'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Email:</span> <strong>{infoLead.email || 'N/A'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Source:</span> <strong>{infoLead.source || 'CRM'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Priority:</span> <strong>{infoLead.priority || 'Medium'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Stage:</span> <strong>{infoLead.lifecycleStage || 'New'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Value:</span> <strong style={{ color: '#059669' }}>{fmtINR(infoLead.estimatedBudget || infoLead.estimatedValue || 0)}</strong></div>
                        <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B' }}>Assigned To:</span> <strong>{infoLead.assignedTo?.name || 'Unassigned'}</strong></div>
                        {infoLead.companyName && <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B' }}>Company:</span> <strong>{infoLead.companyName}</strong></div>}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <a href={`tel:${infoLead.phone || ''}`} style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: '#10B981', color: '#FFFFFF', textDecoration: 'none' }}>📞 Call</a>
                        <a href={`https://wa.me/${(infoLead.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: '#0D9488', color: '#FFFFFF', textDecoration: 'none' }}>💬 WhatsApp</a>
                        <a href={`mailto:${infoLead.email || ''}`} style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: '#2563EB', color: '#FFFFFF', textDecoration: 'none' }}>✉️ Email</a>
                        <button type="button" onClick={() => setInfoLead(null)} className="sales-btn-primary" style={{ padding: '7px 14px', fontSize: '12px' }}>Close</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 4: PIPELINE & DEALS */}
          {tab === 'pipeline' && (() => {
            const totalDealVal = deals.reduce((s: number, d: any) => s + Number(d.dealValue || 0), 0);
            const weightedForecast = deals.reduce((s: number, d: any) => s + (Number(d.dealValue || 0) * Number(d.probability || 0)) / 100, 0);
            const avgProb = deals.length > 0 ? Math.round(deals.reduce((s: number, d: any) => s + Number(d.probability || 0), 0) / deals.length) : 0;
            const filteredDeals = deals.filter((d: any) => {
              const st = (d.stage || '').toLowerCase();
              if (dealFilter !== 'all' && !st.includes(dealFilter.toLowerCase())) return false;
              const q = dealSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                (d.dealName || '').toLowerCase().includes(q) ||
                (d.dealId || '').toLowerCase().includes(q) ||
                (d.customerName || '').toLowerCase().includes(q) ||
                (d.owner?.name || '').toLowerCase().includes(q)
              );
            });

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Active Deals</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{deals.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredDeals.length} shown</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Total Pipeline Value</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{fmtINR(totalDealVal)}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Gross deal volume</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)', borderLeft: '4px solid #7C3AED' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#6D28D9', textTransform: 'uppercase' }}>Weighted Forecast</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{fmtINR(Math.round(weightedForecast))}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Probability-adjusted</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>Avg Win Probability</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{avgProb}%</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Across all deals</div>
                  </div>
                </div>

                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #7C3AED' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Team Pipeline & Deals ({filteredDeals.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Track deal stages, win probability, and revenue forecast across your team</div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button type="button" onClick={() => setDealViewMode('table')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: dealViewMode === 'table' ? '#1E3A8A' : 'transparent', color: dealViewMode === 'table' ? '#FFFFFF' : '#475569' }}>Table</button>
                      <button type="button" onClick={() => setDealViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: dealViewMode === 'cards' ? '#1E3A8A' : 'transparent', color: dealViewMode === 'cards' ? '#FFFFFF' : '#475569' }}>Cards</button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input type="text" value={dealSearch} onChange={(e) => setDealSearch(e.target.value)} placeholder="Search deal name, ID, client, or owner..." className="sales-input" style={{ flex: '1 1 240px', maxWidth: '340px', background: '#FFFFFF' }} />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['all', 'Negotiation', 'Proposal', 'Qualification', 'Closed Won'].map((f) => (
                        <button key={f} type="button" onClick={() => setDealFilter(f as any)} style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: dealFilter === f ? '1px solid #7C3AED' : '1px solid #CBD5E1', background: dealFilter === f ? '#7C3AED' : '#FFFFFF', color: dealFilter === f ? '#FFFFFF' : '#334155', cursor: 'pointer' }}>
                          {f === 'all' ? `All (${deals.length})` : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {dealViewMode === 'table' ? (
                    <div className="sales-table-wrap">
                      <table className="sales-table">
                        <thead>
                          <tr>
                            <th>Deal</th>
                            <th>Owner</th>
                            <th>Stage</th>
                            <th>Probability</th>
                            <th>Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDeals.map((d: any) => {
                            const prob = Number(d.probability || 0);
                            const st = d.stage || 'Qualification';
                            const stStyle = st.toLowerCase().includes('won')
                              ? { bg: '#DCFCE7', color: '#15803D' }
                              : st.toLowerCase().includes('negotiation')
                              ? { bg: '#EDE9FE', color: '#6D28D9' }
                              : { bg: '#E0F2FE', color: '#0369A1' };
                            const initials = (d.customerName || d.dealName || 'D').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                            return (
                              <tr key={d._id}>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C3AED, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 900, color: '#0F172A' }}>{d.dealName}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{d.dealId} • {d.customerName}</div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                                    {d.owner?.name || 'Team'}
                                  </span>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: stStyle.bg, color: stStyle.color }}>
                                    {st}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '110px' }}>
                                    <div style={{ flex: 1, height: '8px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                                      <div style={{ width: `${Math.min(100, prob)}%`, height: '100%', background: 'linear-gradient(90deg, #7C3AED, #059669)', borderRadius: '999px' }} />
                                    </div>
                                    <span style={{ fontSize: '11px', fontWeight: 900, color: '#0F172A' }}>{prob}%</span>
                                  </div>
                                </td>
                                <td style={{ fontWeight: 900, color: '#059669' }}>{fmtINR(d.dealValue)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
                      {filteredDeals.map((d: any, idx: number) => {
                        const prob = Number(d.probability || 0);
                        const initials = (d.customerName || d.dealName || 'D').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        return (
                          <div key={d._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '16px', borderRadius: '14px', border: '1px solid #E2E8F0', borderTop: '4px solid #7C3AED', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: `${idx * 40}ms` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C3AED, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {initials}
                              </div>
                              <div>
                                <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>{d.dealName}</div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{d.dealId} • {d.customerName}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ flex: 1, height: '8px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(100, prob)}%`, height: '100%', background: 'linear-gradient(90deg, #7C3AED, #059669)', borderRadius: '999px' }} />
                              </div>
                              <span style={{ fontSize: '11px', fontWeight: 900, color: '#0F172A' }}>{prob}%</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #F1F5F9' }}>
                              <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EDE9FE', color: '#6D28D9' }}>{d.stage}</span>
                              <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '12px', fontWeight: 900, background: '#ECFDF5', color: '#059669' }}>{fmtINR(d.dealValue)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 4B: TEAM CUSTOMERS */}
          {tab === 'customers' && (() => {
            const highValueCount = customers.filter((c: any) => (c.segment || '').toLowerCase().includes('high')).length;
            const gstVerifiedCount = customers.filter((c: any) => Boolean(c.gstNumber)).length;
            const newCustCount = customers.filter((c: any) => (c.segment || c.status || '').toLowerCase().includes('new')).length;
            const filteredCustomers = customers.filter((c: any) => {
              if (custFilter === 'High Value' && !(c.segment || '').toLowerCase().includes('high')) return false;
              if (custFilter === 'New' && !(c.segment || c.status || '').toLowerCase().includes('new')) return false;
              if (custFilter === 'GST Verified' && !c.gstNumber) return false;
              const q = custSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                (c.name || '').toLowerCase().includes(q) ||
                (c.customerId || '').toLowerCase().includes(q) ||
                (c.companyName || '').toLowerCase().includes(q) ||
                (c.email || '').toLowerCase().includes(q) ||
                (c.mobile || '').toLowerCase().includes(q) ||
                (c.assignedEmployee?.name || '').toLowerCase().includes(q)
              );
            });

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Customers</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{customers.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredCustomers.length} shown</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)', borderLeft: '4px solid #7C3AED' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#6D28D9', textTransform: 'uppercase' }}>High Value Accounts</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{highValueCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Enterprise clients</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>GST Verified</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{gstVerifiedCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Tax-ready accounts</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>New / Onboarding</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{newCustCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Recent signups</div>
                  </div>
                </div>

                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #0D9488' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Team Customers Directory ({filteredCustomers.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>All client accounts, GSTIN status, assigned executives, and direct contact</div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button type="button" onClick={() => setCustViewMode('table')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: custViewMode === 'table' ? '#1E3A8A' : 'transparent', color: custViewMode === 'table' ? '#FFFFFF' : '#475569' }}>Table</button>
                      <button type="button" onClick={() => setCustViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: custViewMode === 'cards' ? '#1E3A8A' : 'transparent', color: custViewMode === 'cards' ? '#FFFFFF' : '#475569' }}>Cards</button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input type="text" value={custSearch} onChange={(e) => setCustSearch(e.target.value)} placeholder="Search customer, company, ID, email, or executive..." className="sales-input" style={{ flex: '1 1 240px', maxWidth: '340px', background: '#FFFFFF' }} />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['all', 'High Value', 'New', 'GST Verified'].map((f) => (
                        <button key={f} type="button" onClick={() => setCustFilter(f as any)} style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: custFilter === f ? '1px solid #0D9488' : '1px solid #CBD5E1', background: custFilter === f ? '#0D9488' : '#FFFFFF', color: custFilter === f ? '#FFFFFF' : '#334155', cursor: 'pointer' }}>
                          {f === 'all' ? `All (${customers.length})` : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {custViewMode === 'table' ? (
                    <div className="sales-table-wrap">
                      <table className="sales-table">
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Company & GSTIN</th>
                            <th>Assigned Executive</th>
                            <th>Segment</th>
                            <th>Contact</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCustomers.map((c: any) => {
                            const initials = (c.name || 'C').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                            const seg = c.segment || c.status || 'Existing';
                            const segStyle = seg.toLowerCase().includes('high')
                              ? { bg: '#EDE9FE', color: '#6D28D9' }
                              : seg.toLowerCase().includes('new')
                              ? { bg: '#E0F2FE', color: '#0369A1' }
                              : { bg: '#F1F5F9', color: '#334155' };

                            return (
                              <tr key={c._id}>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #0D9488, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 900, color: '#0F172A' }}>{c.name}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{c.customerId}</div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{c.companyName || 'Organization'}</div>
                                  <span style={{ display: 'inline-block', marginTop: '2px', padding: '2px 7px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 800, background: c.gstNumber ? '#ECFDF5' : '#FEF3C7', color: c.gstNumber ? '#047857' : '#B45309' }}>
                                    {c.gstNumber || 'GST Pending'}
                                  </span>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>
                                    {c.assignedEmployee?.name || 'Team'}
                                  </span>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: segStyle.bg, color: segStyle.color }}>
                                    {seg}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{c.mobile}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B' }}>{c.email}</div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                      {filteredCustomers.map((c: any, idx: number) => {
                        const initials = (c.name || 'C').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        return (
                          <div key={c._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '15px', borderRadius: '14px', border: '1px solid #E2E8F0', borderTop: '4px solid #0D9488', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '9px', animationDelay: `${idx * 40}ms` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #0D9488, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {initials}
                              </div>
                              <div>
                                <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>{c.name}</div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{c.customerId} • {c.companyName || 'Organization'}</div>
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: '#334155', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                              <div style={{ fontWeight: 700 }}>{c.mobile}</div>
                              <div style={{ fontSize: '11px', color: '#64748B' }}>{c.email}</div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
                              <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#ECFDF5', color: '#047857' }}>{c.assignedEmployee?.name || 'Team'}</span>
                              <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EDE9FE', color: '#6D28D9' }}>{c.segment || c.status || 'Existing'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB: ACCOUNT APPROVALS */}
          {tab === ('account-approvals' as any) && (() => {
            const pendingCount = accountRequests.filter((r: any) => r.accountStatus === 'Pending').length;
            const approvedCount = accountRequests.filter((r: any) => (r.accountStatus || 'Approved') === 'Approved').length;
            const rejectedCount = accountRequests.filter((r: any) => r.accountStatus === 'Rejected').length;
            const filteredAccounts = accountRequests.filter((r: any) => {
              const st = r.accountStatus || 'Approved';
              if (acctFilter !== 'all' && st !== acctFilter) return false;
              const q = acctSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                (r.name || '').toLowerCase().includes(q) ||
                (r.employeeId || '').toLowerCase().includes(q) ||
                (r.email || '').toLowerCase().includes(q) ||
                (r.mobile || '').toLowerCase().includes(q)
              );
            });

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* 4 Colorful KPI Cards */}
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Requests</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{accountRequests.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>All executive accounts</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>Pending Approval</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{pendingCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{pendingCount > 0 ? 'Awaiting your decision' : 'All caught up'}</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Approved Accounts</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{approvedCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Active login enabled</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFF1F2, #FFFFFF)', borderLeft: '4px solid #E11D48' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#BE123C', textTransform: 'uppercase' }}>Rejected Accounts</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#BE123C', marginTop: '4px' }}>{rejectedCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Access blocked</div>
                  </div>
                </div>

                {/* Main Account Approvals Card */}
                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #1E3A8A' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>
                        Sales Employee Account Approvals ({filteredAccounts.length})
                      </h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        Accept or reject Sales Executive registrations to control login access
                      </div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button
                        type="button"
                        onClick={() => setAcctViewMode('table')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '7px',
                          fontSize: '12px',
                          fontWeight: 800,
                          border: 'none',
                          cursor: 'pointer',
                          background: acctViewMode === 'table' ? '#1E3A8A' : 'transparent',
                          color: acctViewMode === 'table' ? '#FFFFFF' : '#475569',
                        }}
                      >
                        Table
                      </button>
                      <button
                        type="button"
                        onClick={() => setAcctViewMode('cards')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '7px',
                          fontSize: '12px',
                          fontWeight: 800,
                          border: 'none',
                          cursor: 'pointer',
                          background: acctViewMode === 'cards' ? '#1E3A8A' : 'transparent',
                          color: acctViewMode === 'cards' ? '#FFFFFF' : '#475569',
                        }}
                      >
                        Cards
                      </button>
                    </div>
                  </div>

                  {/* Search & Filter Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input
                      type="text"
                      value={acctSearch}
                      onChange={(e) => setAcctSearch(e.target.value)}
                      placeholder="Search employee name, ID, email, or phone..."
                      className="sales-input"
                      style={{ flex: '1 1 240px', maxWidth: '340px', background: '#FFFFFF' }}
                    />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {[
                        { id: 'all', label: `All (${accountRequests.length})` },
                        { id: 'Pending', label: `Pending (${pendingCount})` },
                        { id: 'Approved', label: `Approved (${approvedCount})` },
                        { id: 'Rejected', label: `Rejected (${rejectedCount})` },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setAcctFilter(f.id as any)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            border: acctFilter === f.id ? '1px solid #1E3A8A' : '1px solid #CBD5E1',
                            background: acctFilter === f.id ? '#1E3A8A' : '#FFFFFF',
                            color: acctFilter === f.id ? '#FFFFFF' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {acctViewMode === 'table' ? (
                  <div className="sales-table-wrap">
                    <table className="sales-table">
                      <thead>
                        <tr>
                          <th>Employee</th>
                          <th>Contact</th>
                          <th>Role / Dept</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAccounts.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', fontWeight: 700, padding: '24px' }}>
                              No matching employee account requests found.
                            </td>
                          </tr>
                        ) : filteredAccounts.map((reqItem: any) => {
                          const st = reqItem.accountStatus || 'Approved';
                          const badgeStyle = st === 'Pending'
                            ? { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' }
                            : st === 'Rejected'
                            ? { bg: '#FFE4E6', color: '#BE123C', border: '#FECDD3' }
                            : { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' };
                          const initials = (reqItem.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

                          return (
                            <tr key={reqItem._id}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {initials}
                                  </div>
                                  <div>
                                    <div style={{ fontWeight: 900, color: '#0F172A' }}>{reqItem.name}</div>
                                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{reqItem.employeeId}</div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{reqItem.email}</div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{reqItem.mobile}</div>
                              </td>
                              <td style={{ fontSize: '12px' }}>
                                <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: '#EFF6FF', color: '#1D4ED8' }}>
                                  {reqItem.designation || 'Sales Executive'}
                                </span>
                                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>{reqItem.department || 'Sales'}</div>
                              </td>
                              <td>
                                <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: badgeStyle.bg, color: badgeStyle.color, border: `1px solid ${badgeStyle.border}` }}>
                                  {st}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    type="button"
                                    disabled={st === 'Approved'}
                                    onClick={() => void handleAccountDecision(reqItem._id, 'Approved')}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '8px',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      background: st === 'Approved' ? '#D1FAE5' : '#059669',
                                      color: st === 'Approved' ? '#047857' : '#FFFFFF',
                                      border: 'none',
                                      cursor: st === 'Approved' ? 'not-allowed' : 'pointer',
                                      opacity: st === 'Approved' ? 0.7 : 1,
                                    }}
                                  >
                                    ✓ Accept
                                  </button>
                                  <button
                                    type="button"
                                    disabled={st === 'Rejected'}
                                    onClick={() => void handleAccountDecision(reqItem._id, 'Rejected')}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '8px',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      background: st === 'Rejected' ? '#FFE4E6' : '#E11D48',
                                      color: st === 'Rejected' ? '#BE123C' : '#FFFFFF',
                                      border: 'none',
                                      cursor: st === 'Rejected' ? 'not-allowed' : 'pointer',
                                      opacity: st === 'Rejected' ? 0.7 : 1,
                                    }}
                                  >
                                    ✕ Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                      {filteredAccounts.map((reqItem: any, idx: number) => {
                        const st = reqItem.accountStatus || 'Approved';
                        const badgeStyle = st === 'Pending'
                          ? { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' }
                          : st === 'Rejected'
                          ? { bg: '#FFE4E6', color: '#BE123C', border: '#FECDD3' }
                          : { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' };
                        const initials = (reqItem.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

                        return (
                          <div key={reqItem._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '14px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: `${idx * 45}ms` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  {initials}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>{reqItem.name}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{reqItem.employeeId}</div>
                                </div>
                              </div>
                              <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: badgeStyle.bg, color: badgeStyle.color, border: `1px solid ${badgeStyle.border}` }}>
                                {st}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#334155', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                              <div style={{ fontWeight: 700 }}>{reqItem.email}</div>
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{reqItem.mobile} • {reqItem.designation || 'Sales Executive'}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                              <button
                                type="button"
                                disabled={st === 'Approved'}
                                onClick={() => void handleAccountDecision(reqItem._id, 'Approved')}
                                style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: st === 'Approved' ? '#D1FAE5' : '#059669', color: st === 'Approved' ? '#047857' : '#FFFFFF', border: 'none', cursor: st === 'Approved' ? 'not-allowed' : 'pointer', opacity: st === 'Approved' ? 0.7 : 1 }}
                              >
                                ✓ Accept
                              </button>
                              <button
                                type="button"
                                disabled={st === 'Rejected'}
                                onClick={() => void handleAccountDecision(reqItem._id, 'Rejected')}
                                style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, background: st === 'Rejected' ? '#FFE4E6' : '#E11D48', color: st === 'Rejected' ? '#BE123C' : '#FFFFFF', border: 'none', cursor: st === 'Rejected' ? 'not-allowed' : 'pointer', opacity: st === 'Rejected' ? 0.7 : 1 }}
                              >
                                ✕ Reject
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 5: QUOTATION APPROVALS */}
          {tab === 'approvals' && (() => {
            const pendingQ = quotations.filter((q: any) => q.status === 'Pending Approval').length;
            const approvedQ = quotations.filter((q: any) => q.status === 'Approved' || q.status === 'Accepted' || q.status === 'Sent').length;
            const totalQVal = quotations.reduce((s: number, q: any) => s + Number(q.totalAmount || 0), 0);
            const filteredQuotes = quotations.filter((q: any) => {
              if (quoteFilter !== 'all' && q.status !== quoteFilter) return false;
              const s = quoteSearch.trim().toLowerCase();
              if (!s) return true;
              return (
                (q.quotationNumber || '').toLowerCase().includes(s) ||
                (q.title || '').toLowerCase().includes(s) ||
                (q.customerName || '').toLowerCase().includes(s) ||
                (q.createdBy?.name || '').toLowerCase().includes(s)
              );
            });

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Quotations</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{quotations.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredQuotes.length} shown</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>Pending Approval</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{pendingQ}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{pendingQ > 0 ? 'Requires manager sign-off' : 'All caught up'}</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Approved / Sent</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{approvedQ}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Cleared for customer</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)', borderLeft: '4px solid #7C3AED' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#6D28D9', textTransform: 'uppercase' }}>Total Quote Value</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{fmtINR(totalQVal)}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>Combined proposal value</div>
                  </div>
                </div>

                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #D97706' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Quotation Approvals ({filteredQuotes.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Review and approve executive quotations before they are sent to customers</div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button type="button" onClick={() => setQuoteViewMode('table')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: quoteViewMode === 'table' ? '#1E3A8A' : 'transparent', color: quoteViewMode === 'table' ? '#FFFFFF' : '#475569' }}>Table</button>
                      <button type="button" onClick={() => setQuoteViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: quoteViewMode === 'cards' ? '#1E3A8A' : 'transparent', color: quoteViewMode === 'cards' ? '#FFFFFF' : '#475569' }}>Cards</button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input type="text" value={quoteSearch} onChange={(e) => setQuoteSearch(e.target.value)} placeholder="Search quote #, title, client, or executive..." className="sales-input" style={{ flex: '1 1 240px', maxWidth: '340px', background: '#FFFFFF' }} />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['all', 'Pending Approval', 'Approved', 'Rejected', 'Draft'].map((f) => (
                        <button key={f} type="button" onClick={() => setQuoteFilter(f as any)} style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: quoteFilter === f ? '1px solid #D97706' : '1px solid #CBD5E1', background: quoteFilter === f ? '#D97706' : '#FFFFFF', color: quoteFilter === f ? '#FFFFFF' : '#334155', cursor: 'pointer' }}>
                          {f === 'all' ? `All (${quotations.length})` : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {quoteViewMode === 'table' ? (
                    <div className="sales-table-wrap">
                      <table className="sales-table">
                        <thead>
                          <tr>
                            <th>Quotation</th>
                            <th>Created By</th>
                            <th>Status</th>
                            <th>Total Amount</th>
                            <th>Manager Decision</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredQuotes.map((q: any) => {
                            const st = q.status || 'Draft';
                            const stStyle = st === 'Pending Approval'
                              ? { bg: '#FEF3C7', color: '#B45309' }
                              : st === 'Rejected'
                              ? { bg: '#FFE4E6', color: '#BE123C' }
                              : st === 'Approved' || st === 'Accepted' || st === 'Sent'
                              ? { bg: '#DCFCE7', color: '#15803D' }
                              : { bg: '#F1F5F9', color: '#334155' };

                            return (
                              <tr key={q._id}>
                                <td>
                                  <div style={{ fontWeight: 900, color: '#0F172A' }}>{q.quotationNumber} — {q.title}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B' }}>{q.customerName || 'Client Account'}</div>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EFF6FF', color: '#1D4ED8' }}>
                                    {q.createdBy?.name || 'Executive'}
                                  </span>
                                </td>
                                <td>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: stStyle.bg, color: stStyle.color }}>
                                    {st}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 900, color: '#059669' }}>{fmtINR(q.totalAmount)}</td>
                                <td>
                                  {q.status === 'Pending Approval' ? (
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button type="button" onClick={() => handleReviewQuote(q._id, 'approve')} className="sales-btn-emerald">
                                        <CheckCircle2 size={13} /> Approve
                                      </button>
                                      <button type="button" onClick={() => handleReviewQuote(q._id, 'reject')} className="sales-btn-danger">
                                        <XCircle size={13} /> Reject
                                      </button>
                                    </div>
                                  ) : (
                                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>{q.status}</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
                      {filteredQuotes.map((q: any, idx: number) => (
                        <div key={q._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '15px', borderRadius: '14px', border: '1px solid #E2E8F0', borderTop: '4px solid #D97706', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '9px', animationDelay: `${idx * 40}ms` }}>
                          <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>{q.quotationNumber} — {q.title}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>{q.customerName || 'Client Account'} • By {q.createdBy?.name || 'Executive'}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                            <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#FEF3C7', color: '#B45309' }}>{q.status}</span>
                            <span style={{ fontWeight: 900, color: '#059669', fontSize: '14px' }}>{fmtINR(q.totalAmount)}</span>
                          </div>
                          {q.status === 'Pending Approval' && (
                            <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                              <button type="button" onClick={() => handleReviewQuote(q._id, 'approve')} className="sales-btn-emerald" style={{ flex: 1 }}>
                                <CheckCircle2 size={13} /> Approve
                              </button>
                              <button type="button" onClick={() => handleReviewQuote(q._id, 'reject')} className="sales-btn-danger" style={{ flex: 1 }}>
                                <XCircle size={13} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 6: TEAM CALLS & FOLLOW-UPS */}
          {tab === 'activities' && (() => {
            const totalCalls = calls.length;
            const completedCalls = calls.filter((c: any) => c.callStatus === 'Completed').length;
            const missedCalls = calls.filter((c: any) => c.callStatus === 'Missed').length;
            const totalDuration = calls.reduce((s, c: any) => s + (Number(c.durationSeconds) || 0), 0);
            const totalFollowUps = followUps.length;
            const pendingFollowUps = followUps.filter((f: any) => f.status !== 'Completed').length;
            const overdueFollowUps = followUps.filter((f: any) => f.status === 'Overdue').length;

            const directionStyle = (dir: string) => dir === 'Outgoing'
              ? { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', dot: '#2563EB', label: 'Outgoing' }
              : { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0', dot: '#059669', label: 'Incoming' };

            const statusStyle = (st: string) => {
              switch (st) {
                case 'Completed': return { bg: '#DCFCE7', color: '#15803D', border: '#A7F3D0', dot: '#15803D' };
                case 'Overdue': return { bg: '#FFE4E6', color: '#BE123C', border: '#FECDD3', dot: '#BE123C' };
                case 'Upcoming': return { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A', dot: '#B45309' };
                case 'Rescheduled': return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0', dot: '#64748B' };
                default: return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0', dot: '#64748B' };
              }
            };

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* KPI Header Cards - Responsive Grid */}
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', flexShrink: 0, width: '100%' }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB', minWidth: '150px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase', marginBottom: '4px' }}>Total Team Calls</div>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: '#0F172A' }}>{totalCalls}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '3px' }}>{totalDuration > 0 ? `${Math.floor(totalDuration / 60)}m ${totalDuration % 60}s total talk time` : '—'}</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669', minWidth: '150px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase', marginBottom: '4px' }}>Completed Calls</div>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: '#059669' }}>{completedCalls}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '3px' }}>{totalCalls > 0 ? `${Math.round((completedCalls / totalCalls) * 100)}% success rate` : '0% success rate'}</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FFF1F2, #FFFFFF)', borderLeft: '4px solid #E11D48', minWidth: '150px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#BE123C', textTransform: 'uppercase', marginBottom: '4px' }}>Missed Calls</div>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: '#BE123C' }}>{missedCalls}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '3px' }}>{missedCalls > 0 ? 'Needs follow-up' : 'All connected'}</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FEF3C7, #FFFFFF)', borderLeft: '4px solid #D97706', minWidth: '150px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase', marginBottom: '4px' }}>Pending Follow-ups</div>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: '#B45309' }}>{pendingFollowUps}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '3px' }}>{overdueFollowUps} overdue</div>
                  </div>
                </div>

                {/* Two Columns on Desktop, Stacked on Mobile */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', width: '100%' }}>
                  {/* RECENT TEAM CALLS */}
                  <div className="sales-card sales-card-anim" style={{ padding: '0', borderRadius: '16px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <PhoneCall size={16} color="#FDE68A" />
                        <div style={{ fontSize: '15px', fontWeight: 900 }}>Recent Team Calls</div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: '999px' }}>{totalCalls} Calls</span>
                    </div>
                    <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '420px', overflowY: 'auto' }}>
                      {calls.slice(0, 12).map((c: any) => {
                        const ds = directionStyle(c.direction || 'Outgoing');
                        const initials = (c.customerName || 'C').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        const mins = Math.floor((c.durationSeconds || 0) / 60);
                        const secs = (c.durationSeconds || 0) % 60;
                        return (
                          <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: '#FAF7FA', border: '1px solid #EFE4EA', cursor: 'pointer', transition: 'all 0.2s ease', flexWrap: 'wrap' }}>
                            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: ds.bg, color: ds.color, fontWeight: 900, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid ${ds.border}` }}>
                              {initials}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{c.customerName}</div>
                                <span style={{ fontSize: '10px', fontWeight: 800, background: ds.bg, color: ds.color, padding: '2px 7px', borderRadius: '6px', border: `1px solid ${ds.border}` }}>{ds.label}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px', flexWrap: 'wrap' }}>
                                <span>{c.direction} • {c.outcome}</span>
                                <span>•</span>
                                <span>{mins}m {secs.toString().padStart(2, '0')}s</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '11px', fontWeight: 800, color: '#803160', whiteSpace: 'nowrap' }}>{mins}m {secs.toString().padStart(2, '0')}s</div>
                          </div>
                        );
                      })}
                      {calls.length === 0 && (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>No recent calls.</div>
                      )}
                    </div>
                  </div>

                  {/* TEAM FOLLOW-UPS */}
                  <div className="sales-card sales-card-anim" style={{ padding: '0', borderRadius: '16px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(135deg, #803160 0%, #B58A45 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BellRing size={16} color="#FDE68A" />
                        <div style={{ fontSize: '15px', fontWeight: 900 }}>Team Follow-ups</div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: '999px' }}>{totalFollowUps} Tasks</span>
                    </div>
                    <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '420px', overflowY: 'auto' }}>
                      {followUps.slice(0, 12).map((f: any) => {
                        const stStyle = statusStyle(f.status);
                        const initials = (f.customerName || 'C').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        return (
                          <div key={f._id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: '#FAF7FA', border: '1px solid #EFE4EA', cursor: 'pointer', transition: 'all 0.2s ease', flexWrap: 'wrap' }}>
                            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #B58A45, #D97706)', color: '#FFFFFF', fontWeight: 900, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              {initials}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{f.customerName}</div>
                                <span style={{ fontSize: '10px', fontWeight: 800, background: stStyle.bg, color: stStyle.color, padding: '2px 7px', borderRadius: '6px', border: `1px solid ${stStyle.border}` }}>{f.status}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px', flexWrap: 'wrap' }}>
                                <span>{new Date(f.followUpDate).toLocaleDateString()}</span>
                                <span>•</span>
                                <span>{f.followUpTime}</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '11px', fontWeight: 800, color: stStyle.color, whiteSpace: 'nowrap' }}>{f.status}</div>
                          </div>
                        );
                      })}
                      {followUps.length === 0 && (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>No follow-ups scheduled.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}                            </div>
                            <div style={{ fontSize: '11px', fontWeight: 800, color: stStyle.color }}>{f.status}</div>
                          </div>
                        );
                      })}
                      {followUps.length === 0 && (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>No follow-ups scheduled.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 7: TASKS & ANNOUNCEMENTS */}
          {tab === 'announcements' && (
            <div className="sales-grid-2">
              <form onSubmit={handleAssignTask} className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '4px solid #2563EB' }}>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <ClipboardList size={16} color="#2563EB" /> Assign Team Task
                </h3>
                <select required value={taskModal.employeeId} onChange={(e) => setTaskModal((p) => ({ ...p, employeeId: e.target.value }))} className="sales-input">
                  <option value="">-- Select Team Member --</option>
                  {teamMembers.map((m: any) => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
                <input required placeholder="Task Title *" value={taskModal.title} onChange={(e) => setTaskModal((p) => ({ ...p, title: e.target.value }))} className="sales-input" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <select value={taskModal.priority} onChange={(e) => setTaskModal((p) => ({ ...p, priority: e.target.value }))} className="sales-input">
                    {['Low', 'Medium', 'High', 'Urgent'].map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <input type="date" value={taskModal.dueDate} onChange={(e) => setTaskModal((p) => ({ ...p, dueDate: e.target.value }))} className="sales-input" />
                </div>
                <button type="submit" className="sales-btn-primary">Assign Task</button>
              </form>

              <form onSubmit={handleSendAnnouncement} className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '4px solid #803160' }}>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <Megaphone size={16} color="#803160" /> Broadcast Team Announcement
                </h3>
                <select value={annForm.employeeId} onChange={(e) => setAnnForm((p) => ({ ...p, employeeId: e.target.value }))} className="sales-input">
                  <option value="">All Sales Team Members</option>
                  {teamMembers.map((m: any) => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
                <input required placeholder="Announcement Title *" value={annForm.title} onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))} className="sales-input" />
                <textarea required rows={3} placeholder="Message to team..." value={annForm.message} onChange={(e) => setAnnForm((p) => ({ ...p, message: e.target.value }))} className="sales-input" />
                <button type="submit" className="sales-btn-primary">Send Announcement</button>
              </form>
            </div>
          )}

          {/* TAB: TEAM SALES */}
          {tab === 'team-sales' && (() => {
            const teamSearch = teamSalesSearch.trim().toLowerCase();
            const filteredTeam = teamMembers.filter((m: any) => {
              if (!teamSearch) return true;
              return (
                (m.name || '').toLowerCase().includes(teamSearch) ||
                (m.email || '').toLowerCase().includes(teamSearch) ||
                (m.employeeId || '').toLowerCase().includes(teamSearch) ||
                (m.designation || '').toLowerCase().includes(teamSearch) ||
                (m.availabilityStatus || '').toLowerCase().includes(teamSearch)
              );
            });

            const totalTeamRevenue = filteredTeam.reduce((s, m) => s + (m.stats?.revenue || 0), 0);
            const totalTeamLeads = filteredTeam.reduce((s, m) => s + (m.stats?.assignedLeads || 0), 0);
            const totalTeamDeals = filteredTeam.reduce((s, m) => s + (m.stats?.totalDeals || 0), 0);
            const totalTeamWon = filteredTeam.reduce((s, m) => s + (m.stats?.wonDeals || 0), 0);
            const totalTeamTarget = filteredTeam.reduce((s, m) => s + (m.stats?.target || 0), 0);
            const avgAchievement = filteredTeam.length > 0 ? Math.round(totalTeamRevenue / Math.max(1, totalTeamTarget) * 100) : 0;

            const availabilityStyle = (status: string) => {
              switch (status) {
                case 'Available': return { bg: '#DCFCE7', color: '#15803D', border: '#A7F3D0' };
                case 'Busy': return { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' };
                case 'On Leave': return { bg: '#FFE4E6', color: '#BE123C', border: '#FECDD3' };
                case 'Offline': return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0' };
                default: return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0' };
              }
            };

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* KPI Cards */}
                <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', flexShrink: 0 }}>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)', borderLeft: '4px solid #2563EB' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#1E40AF', textTransform: 'uppercase' }}>Total Team Members</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{filteredTeam.length}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{filteredTeam.filter((m: any) => m.availabilityStatus === 'Available').length} available</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)', borderLeft: '4px solid #059669' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#047857', textTransform: 'uppercase' }}>Team Revenue</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>{fmtINR(totalTeamRevenue)}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{avgAchievement}% of team target</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FEF3C7, #FFFFFF)', borderLeft: '4px solid #D97706' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#B45309', textTransform: 'uppercase' }}>Assigned Leads</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#B45309', marginTop: '4px' }}>{totalTeamLeads}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{totalTeamDeals} total deals</div>
                  </div>
                  <div className="sales-card sales-kpi-card sales-sheen-card" style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)', borderLeft: '4px solid #7C3AED' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#6D28D9', textTransform: 'uppercase' }}>Won Deals</div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: '#6D28D9', marginTop: '4px' }}>{totalTeamWon}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, marginTop: '2px' }}>{Math.round((totalTeamWon / Math.max(1, totalTeamDeals)) * 100)}% win rate</div>
                  </div>
                </div>

                {/* Header with search and view toggle */}
                <div className="sales-card sales-card-anim" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '4px solid #803160' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0F172A' }}>Team Sales ({filteredTeam.length})</h3>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>All sales employees in your tenant — updates live when new accounts are created</div>
                    </div>
                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '3px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                      <button type="button" onClick={() => setTeamSalesViewMode('table')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: teamSalesViewMode === 'table' ? '#1E3A8A' : 'transparent', color: teamSalesViewMode === 'table' ? '#FFFFFF' : '#475569' }}>Table</button>
                      <button type="button" onClick={() => setTeamSalesViewMode('cards')} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 800, border: 'none', cursor: 'pointer', background: teamSalesViewMode === 'cards' ? '#1E3A8A' : 'transparent', color: teamSalesViewMode === 'cards' ? '#FFFFFF' : '#475569' }}>Cards</button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <input
                      type="text"
                      value={teamSalesSearch}
                      onChange={(e) => setTeamSalesSearch(e.target.value)}
                      placeholder="Search by name, email, employee ID, designation..."
                      className="sales-input"
                      style={{ flex: '1 1 260px', maxWidth: '380px', background: '#FFFFFF' }}
                    />
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['all', 'Available', 'Busy', 'On Leave', 'Offline'].map((f) => (
                        <button key={f} type="button" style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', cursor: 'pointer' }}>
                          {f === 'all' ? `All (${filteredTeam.length})` : `${f} (${filteredTeam.filter((m: any) => m.availabilityStatus === f).length})`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {teamSalesViewMode === 'table' ? (
                    <div className="sales-table-wrap" style={{ borderTop: '1px solid #E2E8F0' }}>
                      <table className="sales-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Designation</th>
                            <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Availability</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Leads</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Deals (Won)</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Revenue</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Achievement</th>
                            <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '11px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTeam.map((m: any) => {
                            const st = m.availabilityStatus || 'Available';
                            const stStyle = availabilityStyle(st);
                            const initials = (m.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                            const achievementColor = m.stats?.achievementPct! >= 75 ? '#059669' : m.stats?.achievementPct! >= 40 ? '#D97706' : '#BE123C';
                            return (
                              <tr key={m._id} style={{ borderBottom: '1px solid #F1F5F9', transition: 'all 0.2s ease' }}>
                                <td style={{ padding: '14px', fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 800, color: '#0F172A' }}>{m.name}</div>
                                      <div style={{ fontSize: '11px', color: '#64748B' }}>{m.employeeId}</div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ padding: '14px', fontSize: '12px', color: '#334155' }}>{m.designation}</td>
                                <td style={{ padding: '14px' }}>
                                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}`, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: st === 'Available' ? '#15803D' : st === 'Busy' ? '#B45309' : st === 'On Leave' ? '#BE123C' : '#64748B' }} />
                                    {st}
                                  </span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>{m.stats?.assignedLeads || 0}</td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{m.stats?.totalDeals || 0}</span>
                                  <span style={{ fontSize: '11px', color: '#64748B', marginLeft: '4px' }}>({m.stats?.wonDeals || 0} won)</span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right', fontWeight: 900, color: '#059669' }}>{fmtINR(m.stats?.revenue || 0)}</td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <span style={{ fontWeight: 800, color: achievementColor }}>{m.stats?.achievementPct || 0}%</span>
                                </td>
                                <td style={{ padding: '14px', textAlign: 'right' }}>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedEmp(m)}
                                    style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 800, background: '#F8FAFC', color: '#1E3A8A', border: '1px solid #C7D2FE', cursor: 'pointer' }}
                                  >
                                    View Profile
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredTeam.length === 0 && (
                            <tr>
                              <td colSpan={8} style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>No sales team members found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="sales-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px', borderTop: '1px solid #E2E8F0', paddingTop: '8px' }}>
                      {filteredTeam.map((m: any, idx: number) => {
                        const st = m.availabilityStatus || 'Available';
                        const stStyle = availabilityStyle(st);
                        const initials = (m.name || 'E').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
                        const achievementColor = m.stats?.achievementPct! >= 75 ? '#059669' : m.stats?.achievementPct! >= 40 ? '#D97706' : '#BE123C';
                        return (
                          <div key={m._id} className="sales-card sales-card-anim sales-sheen-card" style={{ padding: '16px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px', animationDelay: `${idx * 40}ms` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E3A8A, #2563EB)', color: '#FFFFFF', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  {initials}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '15px' }}>{m.name}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{m.employeeId}</div>
                                </div>
                              </div>
                              <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 800, background: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}` }}>
                                {st}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Designation</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.designation}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Department</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.department}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Leads / Deals</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>{m.stats?.assignedLeads || 0} / {m.stats?.totalDeals || 0}</div>
                              </div>
                              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Revenue</div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669' }}>{fmtINR(m.stats?.revenue || 0)}</div>
                              </div>
                            </div>
                            <div style={{ backgroundColor: '#F1F5F9', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0', marginTop: '6px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 900, color: '#64748B', textTransform: 'uppercase' }}>Target Achievement</div>
                                  <div style={{ fontSize: '13px', fontWeight: 900, color: achievementColor }}>{m.stats?.achievementPct || 0}%</div>
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>{fmtINR(m.stats?.revenue || 0)} / {fmtINR(m.stats?.target || 0)}</div>
                              </div>
                              <div style={{ height: '4px', background: '#E2E8F0', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', background: achievementColor, width: `${Math.min(100, m.stats?.achievementPct || 0)}%` }} />
                              </div>
                            </div>
                            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedEmp(m)}
                                style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 800, background: '#F8FAFC', color: '#1E3A8A', border: '1px solid #C7D2FE', cursor: 'pointer' }}
                              >
                                View Profile
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {filteredTeam.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '32px', textAlign: 'center', color: '#94A3B8' }}>No sales team members found.</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </main>
      </div>

      {/* Employee 360 Quick Profile Modal */}
      {selectedEmp && (
        <div className="sales-modal-backdrop" style={{ zIndex: 9999 }}>
          <div className="sales-modal-card" style={{ maxWidth: '520px', padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #0B132B 0%, #1E3A8A 100%)', color: '#FFFFFF', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#FDE68A' }}>{selectedEmp.employeeId} • {selectedEmp.availabilityStatus}</div>
                <h3 style={{ margin: '2px 0 0', fontSize: '17px', fontWeight: 900 }}>{selectedEmp.name}</h3>
                <div style={{ fontSize: '11.5px', opacity: 0.85 }}>{selectedEmp.designation} • {selectedEmp.email}</div>
              </div>
              <button type="button" onClick={() => setSelectedEmp(null)} style={{ background: 'none', border: 'none', color: '#FFFFFF', fontWeight: 900, cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12.5px' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>Assigned Leads: <strong>{selectedEmp.stats.assignedLeads}</strong></div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>Won / Total Deals: <strong>{selectedEmp.stats.wonDeals} / {selectedEmp.stats.totalDeals}</strong></div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>Calls Logged: <strong>{selectedEmp.stats.callsCount}</strong></div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>Pending Follow-ups: <strong>{selectedEmp.stats.pendingFollowUps}</strong></div>
              <div style={{ backgroundColor: '#ECFDF5', padding: '10px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>Revenue: <strong style={{ color: '#059669' }}>{fmtINR(selectedEmp.stats.revenue)}</strong></div>
              <div style={{ backgroundColor: '#EFF6FF', padding: '10px', borderRadius: '10px', border: '1px solid #BFDBFE' }}>Target: <strong>{fmtINR(selectedEmp.stats.target)} ({selectedEmp.stats.achievementPct}%)</strong></div>
            </div>
          </div>
        </div>
      )}

      {/* Target Modal */}
      {targetModalEmp && (
        <div className="sales-modal-backdrop" style={{ zIndex: 9999 }}>
          <form onSubmit={handleSaveTarget} className="sales-modal-card" style={{ maxWidth: '380px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Set Monthly Target — {targetModalEmp.name}</h3>
            <input type="number" required value={newTargetVal} onChange={(e) => setNewTargetVal(e.target.value)} className="sales-input" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setTargetModalEmp(null)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" className="sales-btn-primary">Save Target</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
