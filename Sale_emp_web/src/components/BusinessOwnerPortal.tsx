import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Crown,
  Download,
  FileWarning,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sliders,
  TrendingUp,
  Users,
} from 'lucide-react';

interface BusinessOwnerPortalProps {
  apiBaseUrl: string;
  token: string;
  onLogout: () => void;
}

const OWNER_NAV = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <BarChart3 size={16} />,
    items: [
      { id: 'company-overview', label: 'Company Overview' },
      { id: 'business-alerts', label: 'Business Alerts' },
      { id: 'reports-bi', label: 'Reports & Analytics' },
    ],
  },
  {
    id: 'ownership',
    label: 'Ownership & Admins',
    icon: <Crown size={16} />,
    items: [
      { id: 'ownership-control', label: 'Ownership & Partners' },
      { id: 'admin-directory', label: 'Business Admins' },
      { id: 'roles-authority', label: 'Roles & Authority' },
    ],
  },
  {
    id: 'organization',
    label: 'Organization & Staff',
    icon: <Users size={16} />,
    items: [
      { id: 'company-profile', label: 'Company Profile' },
      { id: 'branches-depts', label: 'Branches & Departments' },
      { id: 'employee-oversight', label: 'Employee Oversight' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & Customers',
    icon: <TrendingUp size={16} />,
    items: [
      { id: 'sales-overview', label: 'Sales & Pipeline' },
      { id: 'sales-followups', label: 'Follow-up & Task Health' },
      { id: 'customer-overview', label: 'Customer Retention' },
      { id: 'support-reputation', label: 'Support & CSAT' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Targets',
    icon: <Sliders size={16} />,
    items: [
      { id: 'financial-overview', label: 'Revenue & Invoices' },
      { id: 'targets-okrs', label: 'Targets & OKRs' },
      { id: 'approval-center', label: 'High-Level Approvals' },
    ],
  },
  {
    id: 'governance',
    label: 'Governance & Billing',
    icon: <Shield size={16} />,
    items: [
      { id: 'subscription-billing', label: 'Subscription & Billing' },
      { id: 'security-audit', label: 'Security & Audit Logs' },
      { id: 'ai-insights', label: 'AI Business Assistant' },
      { id: 'owner-settings', label: 'Owner Profile & Settings' },
    ],
  },
];

export const BusinessOwnerPortal: React.FC<BusinessOwnerPortalProps> = ({ apiBaseUrl, token, onLogout }) => {
  const [activeGroup, setActiveGroup] = useState('overview');
  const [activeItem, setActiveItem] = useState('company-overview');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ overview: true, ownership: true });
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [data, setData] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('This Month');
  const [scorecardTab, setScorecardTab] = useState<'all' | 'company' | 'sales' | 'finance'>('all');
  const [recordSearch, setRecordSearch] = useState('');
  const [alertFilter, setAlertFilter] = useState('All alerts');
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [masterKey, setMasterKey] = useState('');
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '', mobile: '', department: 'Administration', role: 'Admin' });
  const [companyForm, setCompanyForm] = useState({ name: '', gstin: '', industry: '', address: '', officialEmail: '', officialMobile: '', website: '' });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/business-owner/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Unable to load Business Owner dashboard.' });
        return;
      }
      setData(json.data);
      setLastSyncedAt(new Date());
      if (json.data?.tenant) {
        setMasterKey(json.data.tenant.masterKey || '');
        setCompanyForm({
          name: json.data.tenant.name || '',
          gstin: json.data.tenant.gstin || '',
          industry: json.data.tenant.industry || '',
          address: json.data.tenant.address || '',
          officialEmail: json.data.tenant.officialEmail || '',
          officialMobile: json.data.tenant.officialMobile || '',
          website: json.data.tenant.website || '',
        });
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Network error loading Owner dashboard.' });
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, token]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 4000);
    return () => window.clearTimeout(t);
  }, [banner]);

  const filteredNav = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return OWNER_NAV;
    return OWNER_NAV.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0);
  }, [sidebarSearch]);

  const handleAppointAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${apiBaseUrl}/business-owner/admins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newAdmin),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Failed to appoint Business Admin.' });
        return;
      }
      setBanner({ type: 'success', text: `Business Admin ${newAdmin.name} appointed.` });
      setShowAddAdmin(false);
      setNewAdmin({ name: '', email: '', password: '', mobile: '', department: 'Administration', role: 'Admin' });
      fetchDashboard();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Error appointing admin.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAdminStatus = async (userId: string, accountStatus: string) => {
    setSaving(true);
    try {
      const res = await fetch(`${apiBaseUrl}/business-owner/admins/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ accountStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Failed to update admin status.' });
        return;
      }
      setBanner({ type: 'success', text: `Admin status updated to ${accountStatus}.` });
      fetchDashboard();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Error updating admin.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${apiBaseUrl}/business-owner/company`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(companyForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Failed to update company profile.' });
        return;
      }
      setBanner({ type: 'success', text: 'Company profile updated successfully.' });
      fetchDashboard();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Error updating company profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMasterKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${apiBaseUrl}/business-owner/company`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ masterKey }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Failed to update Company Master Key.' });
        return;
      }
      setMasterKey(json.data?.masterKey || masterKey.trim());
      setBanner({ type: 'success', text: 'Company Master Key updated. Staff must use the new key at login.' });
      fetchDashboard();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Error updating Company Master Key.' });
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = (rows: any[], filename: string) => {
    if (!rows.length) {
      setBanner({ type: 'error', text: 'No records available to export.' });
      return;
    }
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setBanner({ type: 'success', text: `Exported ${rows.length} records to ${filename}.` });
  };

  const exportCompanyData = (dashboardData: any) => {
    const { masterKey: _masterKey, ...safeTenant } = dashboardData.tenant || {};
    const backup = {
      exportedAt: new Date().toISOString(),
      company: safeTenant,
      owner: dashboardData.owner,
      kpis: dashboardData.kpis,
      staff: dashboardData.users,
      customers: dashboardData.customers,
      leads: dashboardData.leads,
      deals: dashboardData.deals,
      quotations: dashboardData.quotations,
      invoices: dashboardData.invoices,
      payments: dashboardData.payments,
      supportTickets: dashboardData.tickets,
      companySettings: dashboardData.config,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${String(safeTenant.slug || 'company').replace(/[^a-z0-9-]/gi, '-')}-backup.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBanner({ type: 'success', text: 'Downloaded current company-scoped dashboard data as JSON.' });
  };

  if (loading && !data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC', padding: '24px', gap: '20px' }}>
        <div style={{ width: '270px', height: '90vh', background: '#E2E8F0', borderRadius: '16px' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ height: '84px', background: '#E2E8F0', borderRadius: '16px' }} />
          <div style={{ height: '320px', background: '#E2E8F0', borderRadius: '16px' }} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#F8FAFC' }}>
        <div style={{ fontWeight: 900, fontSize: '16px', color: '#BE123C' }}>{banner?.text || 'Access denied or session expired.'}</div>
        <button type="button" onClick={onLogout} style={{ background: '#4338CA', color: '#FFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>Return to Login</button>
      </div>
    );
  }

  const { owner = {}, tenant = {}, kpis = {}, users = [], customers = [], leads = [], deals = [], quotations = [], invoices = [], payments = [], tickets = [], overdueTasks = [], config = {} } = data;
  const admins = users.filter((u: any) => u.role === 'Admin' || u.role === 'Business Admin');
  const staff = users.filter((u: any) => !['Customer Portal User', 'Owner', 'Business Owner', 'Super Admin'].includes(u.role));
  const activeStaff = staff.filter((u: any) => u.accountStatus === 'Approved' && u.isActive !== false);
  const pendingStaff = staff.filter((u: any) => u.accountStatus === 'Pending');
  const pendingQuotes = quotations.filter((q: any) => ['Pending Approval', 'Pending'].includes(q.status));
  const periodStart = (() => {
    const d = new Date();
    if (dateFilter === 'Today') d.setHours(0, 0, 0, 0);
    else if (dateFilter === 'Last 7 Days') d.setDate(d.getDate() - 7);
    else if (dateFilter === 'Last 30 Days') d.setDate(d.getDate() - 30);
    else if (dateFilter === 'This Month') d.setDate(1);
    else if (dateFilter === 'This Quarter') d.setMonth(Math.floor(d.getMonth() / 3) * 3, 1);
    else if (dateFilter === 'This Year') d.setMonth(0, 1);
    else return new Date(0);
    d.setHours(0, 0, 0, 0);
    return d;
  })();
  const inSelectedPeriod = (value: any) => {
    const date = value ? new Date(value) : null;
    const now = new Date();
    return !!date && !Number.isNaN(date.getTime()) && date >= periodStart && date <= now;
  };
  const periodDeals = deals.filter((d: any) => inSelectedPeriod(d.createdAt));
  const openDeals = deals.filter((d: any) => !['Won', 'Lost'].includes(d.stage));
  const periodLeads = leads.filter((l: any) => inSelectedPeriod(l.createdAt));
  const periodInvoices = invoices.filter((i: any) => inSelectedPeriod(i.invoiceDate || i.createdAt));
  const periodPayments = payments.filter((p: any) => inSelectedPeriod(p.paymentDate || p.createdAt));
  const periodWonDeals = deals.filter((d: any) => d.stage === 'Won' && inSelectedPeriod(d.wonAt || d.updatedAt || d.createdAt));
  const periodWonRevenue = periodWonDeals.reduce((sum: number, d: any) => sum + (Number(d.dealValue ?? d.value) || 0), 0);
  const activePipelineValue = openDeals.reduce((sum: number, d: any) => sum + (Number(d.dealValue ?? d.value) || 0), 0);
  const periodCollected = periodPayments.filter((p: any) => ['Verified', 'Completed', 'Paid'].includes(p.status)).reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);
  const periodInvoiced = periodInvoices.reduce((sum: number, i: any) => sum + (Number(i.totalAmount || i.amount) || 0), 0);
  const trendMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const inMonth = (value: any) => {
      if (!value) return false;
      const d = new Date(value);
      return !Number.isNaN(d.getTime()) && `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === key;
    };
    return {
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      invoiced: invoices.filter((invoice: any) => inMonth(invoice.invoiceDate || invoice.createdAt)).reduce((sum: number, invoice: any) => sum + Number(invoice.totalAmount || invoice.amount || 0), 0),
      collected: payments.filter((payment: any) => inMonth(payment.paymentDate || payment.createdAt) && ['Verified', 'Completed', 'Paid'].includes(payment.status)).reduce((sum: number, payment: any) => sum + Number(payment.amount || 0), 0),
    };
  });
  const trendMax = Math.max(1, ...trendMonths.flatMap((month) => [month.invoiced, month.collected]));
  const stageCounts = [...new Set(deals.map((deal: any) => deal.stage || 'Unstaged'))].map((stage: any) => ({ stage, count: deals.filter((deal: any) => (deal.stage || 'Unstaged') === stage).length }));
  const maxStageCount = Math.max(1, ...stageCounts.map((item) => item.count));
  const roleCounts = [
    { role: 'Admins', count: activeStaff.filter((u: any) => ['Admin', 'Business Admin'].includes(u.role)).length, color: '#4F46E5' },
    { role: 'Managers', count: activeStaff.filter((u: any) => u.role === 'Sales Manager').length, color: '#0D9488' },
    { role: 'Sales executives', count: activeStaff.filter((u: any) => u.role === 'Sales Executive').length, color: '#7C3AED' },
    { role: 'Other staff', count: activeStaff.filter((u: any) => !['Admin', 'Business Admin', 'Sales Manager', 'Sales Executive'].includes(u.role)).length, color: '#F59E0B' },
  ];
  const roleTotal = roleCounts.reduce((sum, item) => sum + item.count, 0);
  let roleOffset = 0;
  const roleGradient = roleTotal ? `conic-gradient(${roleCounts.filter((item) => item.count).map((item) => {
    const start = roleOffset;
    roleOffset += item.count / roleTotal * 100;
    return `${item.color} ${start}% ${roleOffset}%`;
  }).join(', ')})` : '#E2E8F0';
  const overviewCharts = (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
      <article style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F5F3FF 100%)', border: '1px solid #DDD6FE', borderTop: '4px solid #4F46E5', borderRadius: '16px', padding: '17px', boxShadow: '0 8px 24px rgba(49,46,129,.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '8px' }}><div><h3 style={{ margin: 0, color: '#1E1B4B', fontSize: '14px', fontWeight: 900 }}>Revenue trend</h3><p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '11px' }}>Monthly invoiced and collected · last 6 months</p></div><span style={{ borderRadius: '99px', padding: '4px 8px', background: '#EEF2FF', color: '#4338CA', fontSize: '10px', fontWeight: 800 }}>LIVE DATA</span></div>
        <svg viewBox="0 0 620 220" role="img" aria-label="Six month company revenue trend" style={{ width: '100%', display: 'block', marginTop: '8px' }}>
          {[30, 75, 120, 165].map((y) => <line key={y} x1="38" y1={y} x2="600" y2={y} stroke="#E2E8F0" strokeDasharray="4 5" />)}
          {trendMonths.map((month, index) => <text key={`${month.label}-${index}`} x={44 + index * 108} y="204" fill="#64748B" fontSize="11">{month.label}</text>)}
          {(['invoiced', 'collected'] as const).map((series) => {
            const points = trendMonths.map((month, index) => `${44 + index * 108},${172 - month[series] / trendMax * 130}`).join(' ');
            const color = series === 'invoiced' ? '#4F46E5' : '#059669';
            return <g key={series}><polyline points={points} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />{trendMonths.map((month, index) => <circle key={`${month.label}-${index}`} cx={44 + index * 108} cy={172 - month[series] / trendMax * 130} r="4.5" fill="#FFF" stroke={color} strokeWidth="3"><title>{`${month.label}: ₹${Number(month[series]).toLocaleString('en-IN')}`}</title></circle>)}</g>;
          })}
        </svg>
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '10.5px', fontWeight: 800 }}><span style={{ color: '#4F46E5' }}>● Invoiced · ₹{Number(periodInvoiced).toLocaleString('en-IN')} ({dateFilter})</span><span style={{ color: '#059669' }}>● Collected · ₹{Number(periodCollected).toLocaleString('en-IN')} ({dateFilter})</span></div>
        {!trendMonths.some((month) => month.invoiced > 0 || month.collected > 0) && <div style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', background: '#F8FAFC', color: '#64748B', fontSize: '10.5px' }}>No invoice or payment activity recorded in these six months.</div>}
      </article>
      <article style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #EFF6FF 100%)', border: '1px solid #BFDBFE', borderTop: '4px solid #2563EB', borderRadius: '16px', padding: '17px', boxShadow: '0 8px 24px rgba(37,99,235,.06)' }}>
        <h3 style={{ margin: 0, color: '#172554', fontSize: '14px', fontWeight: 900 }}>Deals by stage</h3><p style={{ margin: '4px 0 12px', color: '#64748B', fontSize: '11px' }}>All company deals · {deals.length} records</p>
        {stageCounts.length ? <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', maxHeight: '205px', overflowY: 'auto' }}>{stageCounts.map((item, index) => {
          const colors = ['#2563EB', '#7C3AED', '#D97706', '#059669', '#0D9488', '#E11D48', '#4F46E5', '#64748B'];
          const color = colors[index % colors.length];
          return <div key={item.stage}><div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '11px', color: '#334155', fontWeight: 800, marginBottom: '4px' }}><span>{item.stage}</span><span>{item.count}</span></div><div style={{ height: '8px', background: '#E2E8F0', borderRadius: '99px', overflow: 'hidden' }}><div style={{ width: `${Math.max(4, item.count / maxStageCount * 100)}%`, height: '100%', background: `linear-gradient(90deg, ${color}, ${color}99)`, borderRadius: '99px' }} /></div></div>;
        })}</div> : <div style={{ minHeight: '140px', display: 'grid', placeItems: 'center', color: '#64748B', fontSize: '12px', textAlign: 'center' }}>No deal records yet. The chart will update when company deals are added.</div>}
        <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '10px', background: '#DBEAFE', color: '#1D4ED8', fontSize: '11px', fontWeight: 800 }}>Current active pipeline · ₹{Number(activePipelineValue).toLocaleString('en-IN')}</div>
      </article>
      <article style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #ECFDF5 100%)', border: '1px solid #A7F3D0', borderTop: '4px solid #059669', borderRadius: '16px', padding: '17px', boxShadow: '0 8px 24px rgba(5,150,105,.06)' }}>
        <h3 style={{ margin: 0, color: '#064E3B', fontSize: '14px', fontWeight: 900 }}>Workforce mix</h3><p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '11px' }}>Company staff by role · {roleTotal} staff</p>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 8px' }}><div role="img" aria-label={`${roleTotal} company staff split by role`} style={{ width: '142px', height: '142px', borderRadius: '50%', background: roleGradient, display: 'grid', placeItems: 'center', boxShadow: '0 8px 18px rgba(15,23,42,.12)' }}><div style={{ width: '91px', height: '91px', borderRadius: '50%', background: '#FFF', display: 'grid', placeContent: 'center', textAlign: 'center' }}><strong style={{ color: '#1E1B4B', fontSize: '24px' }}>{roleTotal}</strong><span style={{ fontSize: '9px', color: '#64748B', fontWeight: 900 }}>STAFF</span></div></div></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>{roleCounts.map((item) => <div key={item.role} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', color: '#334155', fontWeight: 800 }}><span style={{ width: '9px', height: '9px', flexShrink: 0, borderRadius: '50%', background: item.color }} />{item.role}: {item.count}</div>)}</div>
      </article>
    </section>
  );
  const ownerViews: Record<string, { title: string; rows: any[] }> = {
    'business-alerts': { title: 'Business Alerts', rows: [
      ...pendingStaff.map((u: any) => ({ Type: 'Staff access request', Item: u.name, Detail: `${u.role} · ${u.email}`, Status: u.accountStatus, Date: u.createdAt })),
      ...tickets.filter((t: any) => ['Critical', 'High'].includes(t.priority) && !['Resolved', 'Closed'].includes(t.status)).map((t: any) => ({ Type: `${t.priority} support ticket`, Item: t.title, Detail: t.ticketId, Status: t.status, Date: t.createdAt })),
      ...invoices.filter((i: any) => i.status === 'Overdue').map((i: any) => ({ Type: 'Overdue invoice', Item: i.invoiceNumber, Detail: `₹${Number(i.balanceDue || 0).toLocaleString('en-IN')} due`, Status: i.status, Date: i.dueDate })),
    ] },
    'roles-authority': { title: 'Roles & Authority', rows: staff.map((u: any) => ({ Name: u.name, 'Employee ID': u.employeeId || '—', Role: u.role, Department: u.department || '—', Permissions: (u.permissions || []).join(', ') || 'Role defaults', Status: u.accountStatus || 'Approved' })) },
    'branches-depts': { title: 'Branches, Departments & Teams', rows: [
      ...(config.branches || []).map((b: any) => ({ Type: 'Branch', Name: b.name, Detail: b.city || '—', Owner: b.managerName || 'Unassigned', Status: b.status || 'Active' })),
      ...(config.departments || []).map((d: any) => ({ Type: 'Department', Name: d.name, Detail: `Code: ${d.code || '—'}`, Owner: d.headName || 'Unassigned', Status: d.status || 'Active' })),
      ...(config.teams || []).map((t: any) => ({ Type: 'Team', Name: t.name, Detail: `${t.department || '—'} · Capacity ${t.capacity ?? '—'}`, Owner: t.managerName || 'Unassigned', Status: t.status || 'Active' })),
      ...(!(config.departments || []).length ? [...new Set(staff.map((u: any) => u.department).filter(Boolean))].map((name: any) => ({ Type: 'Department', Name: name, Detail: `${staff.filter((u: any) => u.department === name).length} staff member(s)`, Owner: '—', Status: 'Assigned staff data' })) : []),
    ] },
    'employee-oversight': { title: 'Employee Oversight', rows: staff.map((u: any) => ({ Name: u.name, 'Employee ID': u.employeeId || '—', Email: u.email, Role: u.role, Department: u.department || '—', Designation: u.designation || '—', Status: u.accountStatus || 'Approved', 'Joined On': u.createdAt })) },
    'sales-overview': { title: 'Sales & Pipeline', rows: [
      ...leads.map((l: any) => ({ Type: 'Lead', Name: l.customerName || l.companyName || 'Lead', Stage: l.lifecycleStage || '—', Value: l.estimatedBudget || 0, Owner: l.assignedToName || 'Unassigned', Date: l.createdAt })),
      ...deals.map((d: any) => ({ Type: 'Deal', Name: d.dealName || d.customerName || 'Deal', Stage: d.stage || '—', Value: d.dealValue || 0, Owner: d.ownerName || '—', Date: d.createdAt })),
    ] },
    'sales-followups': { title: 'Overdue Follow-ups & Team Tasks', rows: [
      ...leads.filter((l: any) => l.nextFollowUpAt && new Date(l.nextFollowUpAt) < new Date() && !['Won', 'Lost'].includes(l.lifecycleStage)).map((l: any) => ({ Type: 'Lead follow-up', Reference: l.leadId || '—', Item: l.customerName || l.companyName || 'Lead', 'Assigned To': l.assignedToName || 'Unassigned', Priority: l.priority || 'Medium', 'Due Date': l.nextFollowUpAt, Status: l.lifecycleStage || 'Open' })),
      ...overdueTasks.map((task: any) => ({ Type: task.taskType || 'Team task', Reference: task.taskId || '—', Item: task.title, 'Assigned To': staff.find((user: any) => String(user._id) === String(task.assignedTo))?.name || 'Unassigned', Priority: task.priority || 'Medium', 'Due Date': task.dueDate, Status: task.status })),
    ] },
    'customer-overview': { title: 'Customers', rows: customers.map((c: any) => ({ Name: c.name || c.companyName || '—', Email: c.email || '—', Phone: c.mobile || c.phone || '—', Status: c.status || c.accountStatus || 'Active', Industry: c.industry || '—', 'Created On': c.createdAt })) },
    'support-reputation': { title: 'Support & Customer Feedback', rows: tickets.map((t: any) => ({ Ticket: t.ticketId, Subject: t.title, Category: t.category, Priority: t.priority, Status: t.status, Rating: t.customerRating || '—', 'Created On': t.createdAt })) },
    'financial-overview': { title: 'Invoices & Payments', rows: [
      ...invoices.map((i: any) => ({ Type: 'Invoice', Reference: i.invoiceNumber, Amount: i.totalAmount, Balance: i.balanceDue, Status: i.status, Date: i.invoiceDate })),
      ...payments.map((p: any) => ({ Type: 'Payment', Reference: p.receiptNumber, Amount: p.amount, Balance: '—', Status: p.status, Date: p.paymentDate })),
    ] },
    'targets-okrs': { title: 'Team Targets & Performance', rows: staff.map((u: any) => ({ Name: u.name, Role: u.role, Department: u.department || '—', 'Monthly Sales Target': u.monthlySalesTarget ?? 'Not set', Status: u.accountStatus || 'Approved' })) },
    'approval-center': { title: 'Pending Reviews', rows: [
      ...pendingQuotes.map((q: any) => ({ Type: 'Quotation', Reference: q.quotationNumber, Title: q.title || '—', Amount: q.totalAmount, Status: q.status, Date: q.createdAt })),
      ...pendingStaff.map((u: any) => ({ Type: 'Staff account', Reference: u.employeeId || '—', Title: u.name, Amount: '—', Status: u.accountStatus, Date: u.createdAt })),
    ] },
    'subscription-billing': { title: 'Subscription & Company Plan', rows: [{ Company: tenant.name, 'Company ID': tenant.slug || tenant._id, Plan: tenant.plan || '—', Status: tenant.status || tenant.accountStatus || 'Active', 'Created On': tenant.createdAt, 'Official Email': tenant.officialEmail || '—' }] },
    'security-audit': { title: 'Company Security & Audit Activity', rows: [
      ...(config.auditLogs || []).map((a: any) => ({ Actor: a.actorName || '—', Action: a.action || '—', Target: a.target || '—', Details: a.details || '—', Date: a.createdAt })),
      ...staff.map((u: any) => ({ Actor: u.name, Action: 'Company account', Target: u.role, Details: u.email, Date: u.createdAt })),
    ] },
    'ai-insights': { title: 'Business Insights', rows: [
      { Insight: 'Sales pipeline', Finding: `${deals.length} deals worth ₹${Number(kpis.pipelineValue || 0).toLocaleString('en-IN')}`, 'Suggested action': deals.length ? 'Review deal stages and follow-up dates' : 'Add and assign leads to start building the pipeline' },
      { Insight: 'Team access', Finding: `${pendingStaff.length} pending staff account(s)`, 'Suggested action': pendingStaff.length ? 'Review pending access requests' : 'Staff access is up to date' },
      { Insight: 'Customer support', Finding: `${kpis.openTickets || 0} open ticket(s)`, 'Suggested action': kpis.openTickets ? 'Review open tickets and high-priority cases' : 'No open support backlog' },
      { Insight: 'Collections', Finding: `₹${Number(kpis.collectedAmount || 0).toLocaleString('en-IN')} collected of ₹${Number(kpis.invoicedAmount || 0).toLocaleString('en-IN')} invoiced`, 'Suggested action': 'Review outstanding invoice balances' },
    ] },
    'owner-settings': { title: 'Owner Profile & Settings', rows: [{ Owner: owner.name, Email: owner.email, Company: tenant.name, 'Company ID': tenant.slug || tenant._id, Role: owner.role || 'Business Owner' }] },
  };
  const currentOwnerView = ownerViews[activeItem];
  const visibleOwnerRows = (currentOwnerView?.rows || []).filter((row: any) => !recordSearch || Object.values(row).some((value: any) => String(value ?? '').toLowerCase().includes(recordSearch.toLowerCase())));
  const alerts: any[] = [
    ...pendingStaff.map((user: any) => ({ id: `staff-${user._id}`, category: 'People', severity: 'High', title: 'Staff access needs review', description: `${user.name} · ${user.role} · ${user.email}`, date: user.createdAt, target: 'employee-oversight', action: 'Review staff' })),
    ...pendingQuotes.map((quote: any) => ({ id: `quote-${quote._id}`, category: 'Finance', severity: 'High', title: 'Quotation awaiting approval', description: `${quote.quotationNumber || quote.title || 'Quotation'} · ₹${Number(quote.totalAmount || 0).toLocaleString('en-IN')}`, date: quote.createdAt, target: 'approval-center', action: 'Review approval' })),
    ...invoices.filter((invoice: any) => Number(invoice.balanceDue || 0) > 0 && !['Cancelled', 'Credited', 'Paid'].includes(invoice.status) && (invoice.status === 'Overdue' || (invoice.dueDate && new Date(invoice.dueDate) < new Date()))).map((invoice: any) => ({ id: `invoice-${invoice._id}`, category: 'Finance', severity: 'High', title: 'Invoice payment is overdue', description: `${invoice.invoiceNumber} · ₹${Number(invoice.balanceDue || 0).toLocaleString('en-IN')} outstanding`, date: invoice.dueDate, target: 'financial-overview', action: 'View invoice' })),
    ...leads.filter((lead: any) => !lead.assignedTo && !['Won', 'Lost'].includes(lead.lifecycleStage)).map((lead: any) => ({ id: `lead-unassigned-${lead._id}`, category: 'Sales', severity: lead.priority === 'Urgent' || lead.priority === 'High' ? 'High' : 'Medium', title: 'Lead is not assigned', description: `${lead.customerName || lead.companyName || lead.leadId} · ${lead.priority || 'Normal'} priority`, date: lead.createdAt, target: 'sales-overview', action: 'View sales' })),
    ...leads.filter((lead: any) => lead.nextFollowUpAt && new Date(lead.nextFollowUpAt) < new Date() && !['Won', 'Lost'].includes(lead.lifecycleStage)).map((lead: any) => ({ id: `lead-followup-${lead._id}`, category: 'Sales', severity: 'High', title: 'Lead follow-up is overdue', description: `${lead.customerName || lead.companyName || lead.leadId} · due ${new Date(lead.nextFollowUpAt).toLocaleDateString('en-IN')}`, date: lead.nextFollowUpAt, target: 'sales-followups', action: 'Review follow-up' })),
    ...overdueTasks.map((task: any) => {
      const assignedUser = staff.find((user: any) => String(user._id) === String(task.assignedTo));
      const customer = customers.find((item: any) => String(item._id) === String(task.customer));
      return { id: `task-${task._id}`, category: 'Sales', severity: ['Urgent', 'High'].includes(task.priority) ? 'High' : 'Medium', title: 'Team task is overdue', description: `${task.title} · ${assignedUser?.name || 'Unassigned'}${customer?.name ? ` · ${customer.name}` : ''}`, date: task.dueDate, target: 'sales-followups', action: 'Review task' };
    }),
    ...tickets.filter((ticket: any) => ['Critical', 'High'].includes(ticket.priority) && !['Resolved', 'Closed'].includes(ticket.status)).map((ticket: any) => ({ id: `ticket-${ticket._id}`, category: 'Support', severity: ticket.priority === 'Critical' ? 'Critical' : 'High', title: `${ticket.priority} support ticket is open`, description: `${ticket.ticketId} · ${ticket.title} · ${ticket.status}`, date: ticket.createdAt, target: 'support-reputation', action: 'View ticket' })),
  ].sort((a, b) => ({ Critical: 0, High: 1, Medium: 2, Low: 3 }[a.severity as 'Critical' | 'High' | 'Medium' | 'Low'] - ({ Critical: 0, High: 1, Medium: 2, Low: 3 }[b.severity as 'Critical' | 'High' | 'Medium' | 'Low'])) || new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime());
  const filteredAlerts = alerts.filter((alert) => {
    const categoryMatch = alertFilter === 'All alerts' || (alertFilter === 'Urgent' ? alert.severity === 'Critical' : alert.category === alertFilter);
    const searchMatch = !recordSearch || `${alert.title} ${alert.description} ${alert.category} ${alert.severity}`.toLowerCase().includes(recordSearch.toLowerCase());
    return categoryMatch && searchMatch;
  });
  const alertCenterView = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        @keyframes ownerAlertEnter { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .owner-alert-enter { animation: ownerAlertEnter .42s cubic-bezier(.2,.75,.25,1) both; }
        .owner-alert-enter:nth-of-type(2) { animation-delay: 45ms; }
        .owner-alert-enter:nth-of-type(3) { animation-delay: 90ms; }
        .owner-alert-enter:nth-of-type(4) { animation-delay: 135ms; }
        .owner-alert-enter:nth-of-type(5) { animation-delay: 180ms; }
        @media (prefers-reduced-motion: reduce) { .owner-alert-enter { animation: none; } }
      `}</style>
      <section style={{ padding: '20px 22px', borderRadius: '17px', color: '#FFF', background: 'linear-gradient(120deg, #1E1B4B 0%, #3730A3 58%, #4F46E5 100%)', boxShadow: '0 12px 28px rgba(49,46,129,.16)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}><div style={{ width: '44px', height: '44px', borderRadius: '13px', background: 'rgba(255,255,255,.14)', display: 'grid', placeItems: 'center', color: '#FDE68A' }}><Bell size={22} /></div><div><div style={{ color: '#C7D2FE', fontSize: '10px', fontWeight: 900, letterSpacing: '.12em' }}>COMPANY OPERATIONS</div><h2 style={{ margin: '3px 0 0', fontSize: '20px', fontWeight: 900 }}>Business Alert Center</h2><div style={{ marginTop: '4px', color: '#E0E7FF', fontSize: '11px' }}>{tenant.name || 'Your company'} · alerts from your company data only</div></div></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 10px', border: '1px solid rgba(255,255,255,.2)', borderRadius: '99px', background: 'rgba(255,255,255,.1)', fontSize: '10.5px', fontWeight: 800 }}><span style={{ width: '7px', height: '7px', background: '#6EE7B7', borderRadius: '50%' }} />Database synced {lastSyncedAt ? lastSyncedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'now'}</span><span style={{ padding: '8px 12px', borderRadius: '10px', background: alerts.length ? '#FDE68A' : '#A7F3D0', color: alerts.length ? '#92400E' : '#065F46', fontSize: '12px', fontWeight: 900 }}>{alerts.length ? `${alerts.length} needs attention` : 'All clear'}</span></div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '11px' }}>
        {[
          { label: 'Critical', count: alerts.filter((a) => a.severity === 'Critical').length, color: '#BE123C', bg: '#FFF1F2', icon: <AlertTriangle size={17} /> },
          { label: 'High priority', count: alerts.filter((a) => a.severity === 'High').length, color: '#C2410C', bg: '#FFF7ED', icon: <FileWarning size={17} /> },
          { label: 'Sales follow-ups', count: alerts.filter((a) => a.category === 'Sales').length, color: '#1D4ED8', bg: '#EFF6FF', icon: <TrendingUp size={17} /> },
          { label: 'Finance', count: alerts.filter((a) => a.category === 'Finance').length, color: '#6D28D9', bg: '#F5F3FF', icon: <Download size={17} /> },
          { label: 'People & support', count: alerts.filter((a) => ['People', 'Support'].includes(a.category)).length, color: '#0F766E', bg: '#F0FDFA', icon: <Users size={17} /> },
        ].map((item, index) => <article key={item.label} className="owner-alert-enter" style={{ animationDelay: `${index * 45}ms`, padding: '13px 14px', background: item.bg, border: `1px solid ${item.color}22`, borderLeft: `4px solid ${item.color}`, borderRadius: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', boxShadow: '0 5px 15px rgba(15,23,42,.035)' }}><div><div style={{ color: '#64748B', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}>{item.label}</div><div style={{ marginTop: '4px', color: item.color, fontSize: '24px', lineHeight: 1, fontWeight: 900 }}>{item.count}</div></div><div style={{ color: item.color, opacity: .9 }}>{item.icon}</div></article>)}
      </section>

      <section style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '17px', boxShadow: '0 8px 24px rgba(30,41,59,.045)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}><div><h3 style={{ margin: 0, color: '#1E1B4B', fontSize: '15px', fontWeight: 900 }}>Priority queue <span style={{ color: '#64748B', fontSize: '12px' }}>({filteredAlerts.length})</span></h3><p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '11px' }}>Review important company items, sorted by urgency.</p></div><div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}><div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '9px', background: '#F8FAFC' }}><Search size={14} color="#64748B" /><input aria-label="Search business alerts" value={recordSearch} onChange={(e) => setRecordSearch(e.target.value)} placeholder="Search alerts..." style={{ width: '150px', border: 0, outline: 0, background: 'transparent', fontSize: '12px' }} /></div><button type="button" onClick={() => exportCsv(filteredAlerts.map(({ id: _id, ...row }) => row), 'company-business-alerts.csv')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 10px', borderRadius: '9px', border: '1px solid #C7D2FE', background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: '11px', cursor: 'pointer' }}><Download size={13} />Export</button></div></div>
        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', margin: '14px 0' }}>{['All alerts', 'Urgent', 'Finance', 'Sales', 'People', 'Support'].map((filter) => <button key={filter} type="button" onClick={() => setAlertFilter(filter)} style={{ padding: '6px 10px', borderRadius: '99px', border: `1px solid ${alertFilter === filter ? '#4338CA' : '#E2E8F0'}`, background: alertFilter === filter ? '#4338CA' : '#FFF', color: alertFilter === filter ? '#FFF' : '#475569', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}>{filter}{filter === 'All alerts' ? ` · ${alerts.length}` : ` · ${filter === 'Urgent' ? alerts.filter((a) => a.severity === 'Critical').length : alerts.filter((a) => a.category === filter).length}`}</button>)}</div>
        {filteredAlerts.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '10px' }}>{filteredAlerts.map((alert, index) => {
          const tones: Record<string, { color: string; bg: string; border: string }> = { Critical: { color: '#BE123C', bg: '#FFF1F2', border: '#FDA4AF' }, High: { color: '#C2410C', bg: '#FFF7ED', border: '#FDBA74' }, Medium: { color: '#1D4ED8', bg: '#EFF6FF', border: '#93C5FD' }, Low: { color: '#475569', bg: '#F8FAFC', border: '#CBD5E1' } };
          const tone = tones[alert.severity] || tones.Medium;
          const targetGroup = OWNER_NAV.find((group) => group.items.some((item) => item.id === alert.target));
          return <article key={alert.id} className="owner-alert-enter" style={{ animationDelay: `${Math.min(index, 6) * 35}ms`, background: 'linear-gradient(145deg, #FFFFFF 0%, #FBFCFF 100%)', border: `1px solid ${tone.border}`, borderLeft: `4px solid ${tone.color}`, borderRadius: '12px', padding: '13px 14px', boxShadow: '0 5px 15px rgba(15,23,42,.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}><span style={{ padding: '4px 8px', borderRadius: '99px', background: tone.bg, color: tone.color, fontSize: '9.5px', fontWeight: 900, textTransform: 'uppercase' }}>{alert.severity}</span><span style={{ color: '#64748B', fontSize: '10px', fontWeight: 800 }}>{alert.category}</span></div>
            <h4 style={{ margin: '10px 0 4px', color: '#1E293B', fontSize: '13px', fontWeight: 900 }}>{alert.title}</h4><p style={{ minHeight: '32px', margin: 0, color: '#64748B', fontSize: '11px', lineHeight: 1.5, overflowWrap: 'anywhere' }}>{alert.description}</p>
            <div style={{ marginTop: '10px', paddingTop: '9px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}><span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748B', fontSize: '10px' }}><Clock3 size={12} />{alert.date ? new Date(alert.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Date unavailable'}</span>{targetGroup && <button type="button" onClick={() => { setActiveGroup(targetGroup.id); setActiveItem(alert.target); setRecordSearch(''); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 9px', border: 0, borderRadius: '8px', background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: '10px', cursor: 'pointer' }}>{alert.action}<ChevronRight size={12} /></button>}</div>
          </article>;
        })}</div> : <div style={{ marginTop: '8px', padding: '28px 16px', borderRadius: '13px', border: '1px dashed #CBD5E1', background: alerts.length ? '#F8FAFC' : 'linear-gradient(120deg, #F0FDF4, #EFF6FF)', textAlign: 'center' }}><div style={{ width: '46px', height: '46px', margin: '0 auto 10px', display: 'grid', placeItems: 'center', borderRadius: '50%', background: alerts.length ? '#E2E8F0' : '#DCFCE7', color: alerts.length ? '#64748B' : '#059669' }}>{alerts.length ? <Search size={22} /> : <CheckCircle2 size={23} />}</div><h4 style={{ margin: 0, color: '#1E293B', fontSize: '14px', fontWeight: 900 }}>{alerts.length ? 'No matching alerts' : 'Your company is all caught up'}</h4><p style={{ maxWidth: '470px', margin: '6px auto 0', color: '#64748B', fontSize: '11px', lineHeight: 1.6 }}>{alerts.length ? 'Try another category or clear the search to see more.' : 'We checked pending staff access, approvals, unassigned leads, overdue invoices and follow-ups, and urgent support tickets. New items will appear here after Sync.'}</p>{alerts.length > 0 && <button type="button" onClick={() => { setAlertFilter('All alerts'); setRecordSearch(''); }} style={{ marginTop: '12px', padding: '7px 11px', border: '1px solid #C7D2FE', borderRadius: '8px', background: '#FFF', color: '#3730A3', fontWeight: 800, fontSize: '11px', cursor: 'pointer' }}>Clear filters</button>}</div>}
        <div style={{ marginTop: '11px', color: '#64748B', fontSize: '10px' }}>Alert data is restricted to {tenant.name || 'this company'} and refreshed from the database when you Sync.</div>
      </section>
    </div>
  );
  const activeGroupObj = OWNER_NAV.find((g) => g.id === activeGroup);
  const activeItemObj = activeGroupObj?.items.find((i) => i.id === activeItem);

  return (
    <div style={{ height: '100vh', overflow: 'hidden', display: 'flex', background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 50%, #FDF8EE 100%)', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <aside style={{ width: '272px', flexShrink: 0, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF2FF 100%)', borderRight: '1px solid #C7D2FE', display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <div style={{ padding: '18px 16px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'linear-gradient(135deg, #312E81 0%, #4F46E5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Crown size={20} color="#FDE68A" />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: '14.5px', color: '#1E1B4B' }}>Business Owner</div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#4F46E5' }}>{tenant.name || 'Company Suite'}</div>
          </div>
        </div>

        <div style={{ padding: '10px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '7px 10px' }}>
            <Search size={14} color="#64748B" />
            <input value={sidebarSearch} onChange={(e) => setSidebarSearch(e.target.value)} placeholder="Search owner modules..." style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '12px', width: '100%' }} />
          </div>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto', padding: '4px 10px 16px' }}>
          {filteredNav.map((g) => {
            const isOpen = !!expanded[g.id] || sidebarSearch.trim().length > 0;
            return (
              <div key={g.id} style={{ marginBottom: '4px' }}>
                <button
                  type="button"
                  onClick={() => setExpanded((p) => ({ ...p, [g.id]: !p[g.id] }))}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '9px', border: 'none', background: activeGroup === g.id ? '#E0E7FF' : 'transparent', color: activeGroup === g.id ? '#3730A3' : '#334155', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>{g.icon}{g.label}</span>
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {isOpen && (
                  <div style={{ paddingLeft: '22px', marginTop: '3px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {g.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { setActiveGroup(g.id); setActiveItem(item.id); }}
                        style={{ textAlign: 'left', padding: '6px 10px', borderRadius: '8px', border: 'none', background: activeItem === item.id ? 'linear-gradient(135deg, #312E81 0%, #4F46E5 100%)' : 'transparent', color: activeItem === item.id ? '#FFFFFF' : '#475569', fontWeight: activeItem === item.id ? 700 : 600, fontSize: '12px', cursor: 'pointer' }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div style={{ padding: '12px', borderTop: '1px solid #E2E8F0' }}>
          <button type="button" onClick={onLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '9px', borderRadius: '9px', border: '1px solid #FECDD3', background: '#FFF1F2', color: '#BE123C', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflowY: 'auto' }}>
        <header style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 55%, #4F46E5 100%)', borderBottom: '2px solid #D4AF37', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 20 }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#C7D2FE', textTransform: 'uppercase' }}>{activeGroupObj?.label}</div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 900, color: '#FFFFFF' }}>{activeItemObj?.label || 'Company Overview'}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button type="button" onClick={fetchDashboard} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.14)', color: '#FFF', border: '1px solid rgba(255,255,255,0.28)', padding: '8px 12px', borderRadius: '9px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
              <RefreshCw size={14} /> Sync
            </button>
            <button type="button" onClick={() => setShowAddAdmin(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', color: '#FFF', border: 'none', padding: '8px 14px', borderRadius: '9px', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
              <Plus size={14} /> Create Team
            </button>
            <div style={{ padding: '6px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(253, 230, 138, 0.45)', fontSize: '12px', fontWeight: 800, color: '#FDE68A' }}>
              {owner.name || 'Owner'}{tenant.name ? ` • ${tenant.name}` : ''}
            </div>
          </div>
        </header>

        <main style={{ padding: '22px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {banner && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', background: banner.type === 'success' ? '#ECFDF5' : '#FFF1F2', border: `1px solid ${banner.type === 'success' ? '#6EE7B7' : '#FECDD3'}`, color: banner.type === 'success' ? '#065F46' : '#BE123C', fontWeight: 700, fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
              <span>{banner.text}</span>
              <button type="button" onClick={() => setBanner(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 900 }}>✕</button>
            </div>
          )}

          {activeItem === 'company-overview' && (
            <>
              <div style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', borderRadius: '16px', padding: '22px 24px', color: '#FFF', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 900 }}>Welcome, {owner.name || 'Business Owner'}</h2>
                  <div style={{ fontSize: '12.5px', color: '#C7D2FE', marginTop: '4px' }}>{tenant.name || 'Your Isolated Company'} • Company ID: {tenant.slug || String(tenant._id || '').slice(-8)} • GSTIN: {tenant.gstin || 'Not configured'} • {staff.length} Staff</div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '12px' }}>
                    {['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'This Quarter', 'This Year'].map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <button type="button" onClick={() => exportCompanyData(data)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.14)', color: '#FFF', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                    <Download size={13} style={{ verticalAlign: 'middle' }} /> Full Company Export
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                {[
                  { label: 'WON REVENUE', val: `₹${Number(periodWonRevenue).toLocaleString('en-IN')}`, sub: `${periodWonDeals.length} Won Deals`, pill: dateFilter, accent: '#059669', bg: '#ECFDF5' },
                  { label: 'ACTIVE PIPELINE', val: `₹${Number(activePipelineValue).toLocaleString('en-IN')}`, sub: `${openDeals.length} Open Deals`, pill: 'Current', accent: '#2563EB', bg: '#EFF6FF' },
                  { label: 'COLLECTED PAYMENTS', val: `₹${Number(periodCollected).toLocaleString('en-IN')}`, sub: `Invoiced: ₹${Number(periodInvoiced).toLocaleString('en-IN')}`, pill: dateFilter, accent: '#7C3AED', bg: '#F5F3FF' },
                  { label: 'COMPANY WORKFORCE', val: kpis.totalEmployees ?? staff.length, sub: `${kpis.totalAdmins ?? 0} Admins • ${kpis.totalManagers ?? 0} Mgrs`, pill: 'Company staff', accent: '#D97706', bg: '#FFFBEB' },
                ].map((c) => (
                  <div key={c.label} style={{ background: c.bg, padding: '14px 16px', borderRadius: '14px', border: `1px solid ${c.accent}33`, borderTop: `4px solid ${c.accent}`, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#475569' }}>{c.label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ fontSize: '22px', fontWeight: 900, color: c.accent }}>{c.val}</div>
                      <BarChart3 size={20} color={c.accent} aria-hidden="true" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155' }}>{c.sub}</span>
                      <span style={{ padding: '2px 8px', borderRadius: '99px', border: `1px solid ${c.accent}55`, background: '#FFF', color: c.accent, fontSize: '10.5px', fontWeight: 800 }}>{c.pill}</span>
                    </div>
                  </div>
                ))}
              </div>

              {overviewCharts}

              <div style={{ background: '#FFF', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Company Executive Scorecard</h3>
                  <div style={{ display: 'flex', gap: '4px', background: '#F1F5F9', padding: '4px', borderRadius: '10px' }}>
                    {(['all', 'company', 'sales', 'finance'] as const).map((t) => (
                      <button key={t} type="button" onClick={() => setScorecardTab(t)} style={{ padding: '5px 12px', borderRadius: '8px', border: 'none', background: scorecardTab === t ? '#FFF' : 'transparent', color: scorecardTab === t ? '#4338CA' : '#475569', fontWeight: 800, fontSize: '12px', cursor: 'pointer', textTransform: 'capitalize' }}>{t}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '10px' }}>
                  {[
                    { cat: 'company', label: 'TOTAL EMPLOYEES', val: kpis.totalEmployees ?? 0, c: '#4338CA' },
                    { cat: 'company', label: 'ACTIVE EMPLOYEES', val: kpis.activeEmployees ?? 0, c: '#059669' },
                    { cat: 'company', label: 'BUSINESS ADMINS', val: kpis.totalAdmins ?? 0, c: '#0D9488' },
                    { cat: 'company', label: 'SALES MANAGERS', val: kpis.totalManagers ?? 0, c: '#2563EB' },
                    { cat: 'company', label: 'SALES EXECUTIVES', val: kpis.totalExecutives ?? 0, c: '#7C3AED' },
                    { cat: 'sales', label: 'TOTAL CUSTOMERS', val: customers.length, c: '#0284C7' },
                    { cat: 'sales', label: 'TOTAL LEADS', val: periodLeads.length, c: '#D97706' },
                    { cat: 'sales', label: 'UNASSIGNED LEADS', val: periodLeads.filter((lead: any) => !lead.assignedTo).length, c: '#E11D48' },
                    { cat: 'sales', label: 'TOTAL DEALS', val: periodDeals.length, c: '#2563EB' },
                    { cat: 'sales', label: 'WON DEALS', val: periodWonDeals.length, c: '#059669' },
                    { cat: 'finance', label: 'INVOICES', val: periodInvoices.length, c: '#4F46E5' },
                    { cat: 'finance', label: 'PAYMENTS', val: periodPayments.length, c: '#059669' },
                    { cat: 'finance', label: 'PENDING QUOTES', val: kpis.pendingQuotations ?? 0, c: '#EA580C' },
                    { cat: 'company', label: 'OPEN TICKETS', val: kpis.openTickets ?? 0, c: '#E11D48' },
                    { cat: 'company', label: 'DEPARTMENTS', val: (config.departments || []).length, c: '#0F766E' },
                    { cat: 'company', label: 'PENDING STAFF ACCESS', val: pendingStaff.length, c: '#EA580C' },
                    { cat: 'finance', label: 'OUTSTANDING INVOICES', val: invoices.filter((i: any) => Number(i.balanceDue || 0) > 0 && !['Cancelled', 'Credited'].includes(i.status)).length, c: '#B45309' },
                  ].filter((x) => scorecardTab === 'all' || x.cat === scorecardTab).map((x) => (
                    <div key={x.label} style={{ padding: '12px', borderRadius: '10px', background: '#F8FAFC', borderLeft: `4px solid ${x.c}` }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B' }}>{x.label}</div>
                      <div style={{ fontSize: '20px', fontWeight: 900, color: x.c, marginTop: '4px' }}>{x.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeItem === 'admin-directory' && (
            <div style={{ background: '#FFF', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Business Admins ({admins.length})</h3>
                <button type="button" onClick={() => setShowAddAdmin(true)} style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', background: '#4338CA', color: '#FFF', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>+ Appoint Admin</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead><tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', textAlign: 'left' }}><th style={{ padding: '10px' }}>Admin</th><th style={{ padding: '10px' }}>Department</th><th style={{ padding: '10px' }}>Status</th><th style={{ padding: '10px' }}>Actions</th></tr></thead>
                <tbody>
                  {admins.map((a: any) => (
                    <tr key={a._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '10px' }}><strong>{a.name}</strong><div style={{ fontSize: '11.5px', color: '#64748B' }}>{a.email}</div></td>
                      <td style={{ padding: '10px' }}>{a.department || 'Administration'}</td>
                      <td style={{ padding: '10px' }}><span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, background: a.accountStatus === 'Approved' ? '#DCFCE7' : '#FEE2E2', color: a.accountStatus === 'Approved' ? '#166534' : '#991B1B' }}>{a.accountStatus || 'Approved'}</span></td>
                      <td style={{ padding: '10px', display: 'flex', gap: '6px' }}>
                        <button type="button" disabled={saving} onClick={() => handleAdminStatus(a._id, 'Approved')} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #86EFAC', background: '#F0FDF4', color: '#166534', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>Activate</button>
                        <button type="button" disabled={saving} onClick={() => handleAdminStatus(a._id, 'Suspended')} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #FCA5A5', background: '#FEF2F2', color: '#991B1B', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>Suspend</button>
                      </td>
                    </tr>
                  ))}
                  {admins.length === 0 && <tr><td colSpan={4} style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>No Business Admins appointed yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {activeItem === 'company-profile' && (
            <form onSubmit={handleSaveCompany} style={{ background: '#FFF', padding: '20px', borderRadius: '14px', border: '1px solid #E2E8F0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              <input required placeholder="Company Name *" value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="GSTIN" value={companyForm.gstin} onChange={(e) => setCompanyForm({ ...companyForm, gstin: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="Industry" value={companyForm.industry} onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="Official Email" value={companyForm.officialEmail} onChange={(e) => setCompanyForm({ ...companyForm, officialEmail: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="Official Mobile" value={companyForm.officialMobile} onChange={(e) => setCompanyForm({ ...companyForm, officialMobile: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="Website" value={companyForm.website} onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
              <input placeholder="Registered Address" value={companyForm.address} onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', gridColumn: '1 / -1' }} />
              <button type="submit" disabled={saving} style={{ padding: '10px 18px', borderRadius: '9px', border: 'none', background: '#4338CA', color: '#FFF', fontWeight: 800, cursor: 'pointer', justifySelf: 'start' }}>{saving ? 'Saving...' : 'Save Company Profile'}</button>
            </form>
          )}

          {activeItem === 'ownership-control' && (
            <div style={{ background: '#FFF', padding: '20px', borderRadius: '14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Ownership & Company Master Key</h3>
              <form onSubmit={handleSaveMasterKey} style={{ padding: '14px', background: '#EEF2FF', borderRadius: '12px', border: '1px solid #C7D2FE', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label htmlFor="company-master-key" style={{ fontSize: '11px', fontWeight: 800, color: '#3730A3' }}>COMPANY MASTER KEY (Share with your Admins, Managers & Employees)</label>
                <input id="company-master-key" type="text" required value={masterKey} onChange={(e) => setMasterKey(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '9px', border: '1px solid #A5B4FC', background: '#FFF', color: '#1E1B4B', fontSize: '16px', fontWeight: 800 }} />
                <button type="submit" disabled={saving} style={{ alignSelf: 'flex-start', padding: '9px 14px', borderRadius: '8px', border: 'none', background: '#4338CA', color: '#FFF', fontWeight: 800, cursor: saving ? 'wait' : 'pointer' }}>{saving ? 'Saving...' : 'Update Company Master Key'}</button>
              </form>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '13px' }}>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Primary Owner:</strong> {owner.name} ({owner.email})</div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Company:</strong> {tenant.name}</div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Plan:</strong> {tenant.plan || 'Enterprise'}</div>
              </div>
            </div>
          )}

          {activeItem === 'reports-bi' && (
            <div style={{ background: '#FFF', padding: '20px', borderRadius: '14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Company Reports & CSV Exports</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => exportCsv(users, 'company-staff.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #4338CA', background: '#EEF2FF', color: '#3730A3', fontWeight: 700, cursor: 'pointer' }}>Export Staff ({users.length})</button>
                <button type="button" onClick={() => exportCsv(customers, 'company-customers.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #0284C7', background: '#F0F9FF', color: '#0369A1', fontWeight: 700, cursor: 'pointer' }}>Export Customers ({customers.length})</button>
                <button type="button" onClick={() => exportCsv(leads, 'company-leads.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #D97706', background: '#FFFBEB', color: '#B45309', fontWeight: 700, cursor: 'pointer' }}>Export Leads ({leads.length})</button>
                <button type="button" onClick={() => exportCsv(deals, 'company-deals.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #059669', background: '#ECFDF5', color: '#047857', fontWeight: 700, cursor: 'pointer' }}>Export Deals ({deals.length})</button>
                <button type="button" onClick={() => exportCsv(quotations, 'company-quotations.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #7C3AED', background: '#F5F3FF', color: '#6D28D9', fontWeight: 700, cursor: 'pointer' }}>Export Quotes ({quotations.length})</button>
                <button type="button" onClick={() => exportCsv(invoices, 'company-invoices.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #4F46E5', background: '#EEF2FF', color: '#4338CA', fontWeight: 700, cursor: 'pointer' }}>Export Invoices ({invoices.length})</button>
                <button type="button" onClick={() => exportCsv(payments, 'company-payments.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #059669', background: '#ECFDF5', color: '#047857', fontWeight: 700, cursor: 'pointer' }}>Export Payments ({payments.length})</button>
                <button type="button" onClick={() => exportCsv(tickets, 'company-support-tickets.csv')} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #E11D48', background: '#FFF1F2', color: '#BE123C', fontWeight: 700, cursor: 'pointer' }}>Export Tickets ({tickets.length})</button>
              </div>
            </div>
          )}

          {activeItem === 'business-alerts' && alertCenterView}

          {!['company-overview', 'business-alerts', 'admin-directory', 'company-profile', 'ownership-control', 'reports-bi'].includes(activeItem) && currentOwnerView && (
            <section style={{ background: '#FFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 8px 24px rgba(30,41,59,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <div><h2 style={{ margin: 0, fontSize: '18px', fontWeight: 900, color: '#1E1B4B' }}>{currentOwnerView.title}</h2><p style={{ margin: '5px 0 0', fontSize: '12px', color: '#64748B' }}>{tenant.name || 'Your company'} · {visibleOwnerRows.length} of {currentOwnerView.rows.length} records · live company data</p></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '9px', background: '#F8FAFC' }}><Search size={14} color="#64748B" /><input aria-label="Search company records" value={recordSearch} onChange={(e) => setRecordSearch(e.target.value)} placeholder="Search records..." style={{ border: 0, outline: 0, background: 'transparent', fontSize: '12px', width: '170px' }} /></div>
                  <button type="button" onClick={() => exportCsv(visibleOwnerRows, `${activeItem}-company-data.csv`)} style={{ padding: '8px 11px', borderRadius: '9px', border: '1px solid #C7D2FE', background: '#EEF2FF', color: '#3730A3', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}><Download size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />Export CSV</button>
                </div>
              </div>
              {activeItem === 'branches-depts' && currentOwnerView.rows.length === 0 && <div style={{ padding: '14px', marginBottom: '12px', borderRadius: '10px', background: '#FFFBEB', color: '#92400E', fontSize: '12px' }}>No departments are configured in company settings yet. Department values currently assigned to staff are shown below.</div>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '9px', marginBottom: '14px' }}>
                {[
                  ['Company staff', staff.length, '#4338CA', '#EEF2FF'], ['Customers', customers.length, '#0284C7', '#F0F9FF'], ['Sales leads', leads.length, '#D97706', '#FFFBEB'], ['Deals', deals.length, '#059669', '#ECFDF5'], ['Open tickets', kpis.openTickets || 0, '#E11D48', '#FFF1F2'],
                ].map(([label, value, color, bg]: any) => <div key={label} style={{ padding: '10px 12px', borderRadius: '10px', background: bg, borderLeft: `3px solid ${color}` }}><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>{label}</div><div style={{ fontSize: '19px', fontWeight: 900, color, marginTop: '3px' }}>{value}</div></div>)}
              </div>
              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '11px' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '620px' }}>
                <thead><tr style={{ textAlign: 'left', background: '#F1F5F9', color: '#475569' }}>{Object.keys(currentOwnerView.rows[0] || { Info: 'No records' }).map((key) => <th key={key} style={{ padding: '11px 12px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.04em' }}>{key}</th>)}</tr></thead>
                <tbody>{visibleOwnerRows.map((row: any, index: number) => <tr key={`${row._id || row.Reference || row.Ticket || row.Name || index}`} style={{ borderTop: '1px solid #E2E8F0', background: index % 2 ? '#FCFCFF' : '#FFF' }}>{Object.values(row).map((value: any, cell: number) => <td key={cell} style={{ padding: '10px 12px', color: '#334155', maxWidth: '300px', overflowWrap: 'anywhere' }}>{value === null || value === undefined || value === '' ? '—' : typeof value === 'object' ? (value instanceof Date ? value.toLocaleDateString() : JSON.stringify(value)) : String(value)}</td>)}</tr>)}
                  {visibleOwnerRows.length === 0 && <tr><td colSpan={Object.keys(currentOwnerView.rows[0] || { Info: '' }).length} style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>{recordSearch ? 'No records match your search.' : 'No company records available yet.'}</td></tr>}</tbody>
              </table></div>
              <div style={{ marginTop: '10px', fontSize: '11px', color: '#64748B' }}>This view contains records belonging to {tenant.name || 'your company'} only. Use Sync to fetch the latest database data.</div>
            </section>
          )}
        </main>
      </div>

      {showAddAdmin && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: '16px' }}>
          <form onSubmit={handleAppointAdmin} style={{ background: '#FFF', borderRadius: '18px', overflow: 'hidden', width: '100%', maxWidth: '450px', boxShadow: '0 24px 48px rgba(30,27,75,0.28)' }}>
            <div style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', padding: '16px 20px', borderBottom: '2px solid #D4AF37', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#FFF' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Create Team / Staff Account</h3>
                <div style={{ fontSize: '11.5px', color: '#C7D2FE' }}>{tenant.name || 'Your Company'} • Isolated Tenant</div>
              </div>
              <button type="button" onClick={() => setShowAddAdmin(false)} style={{ background: 'rgba(255,255,255,0.16)', color: '#FFF', border: 'none', borderRadius: '8px', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 900 }}>✕</button>
            </div>
            <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input required placeholder="Full Name *" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', background: '#F8FAFC' }} />
              <input required type="email" placeholder="Work Email *" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', background: '#F8FAFC' }} />
              <input required type="password" placeholder="Password *" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', background: '#F8FAFC' }} />
              <input placeholder="Mobile Number" value={newAdmin.mobile} onChange={(e) => setNewAdmin({ ...newAdmin, mobile: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', background: '#F8FAFC' }} />
              <select value={newAdmin.role} onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #C7D2FE', background: '#EEF2FF', fontWeight: 700 }}>
                <option value="Admin">Business Admin</option>
                <option value="Sales Manager">Sales Manager</option>
                <option value="Sales Executive">Sales Executive</option>
              </select>
              <input placeholder="Department" value={newAdmin.department} onChange={(e) => setNewAdmin({ ...newAdmin, department: e.target.value })} style={{ padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #CBD5E1', background: '#F8FAFC' }} />
              <button type="submit" disabled={saving} style={{ marginTop: '4px', padding: '11px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #312E81 0%, #4F46E5 100%)', color: '#FFF', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(79,70,229,0.28)' }}>
                {saving ? 'Creating...' : 'Create Team Account'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BusinessOwnerPortal;
