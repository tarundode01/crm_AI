import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Crown,
  Download,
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
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [data, setData] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('This Month');
  const [scorecardTab, setScorecardTab] = useState<'all' | 'company' | 'sales' | 'finance'>('all');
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

  const { owner = {}, tenant = {}, kpis = {}, users = [], customers = [], leads = [], deals = [], invoices = [], payments = [], tickets = [], config = {} } = data;
  const admins = users.filter((u: any) => u.role === 'Admin' || u.role === 'Business Admin');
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
                  <div style={{ fontSize: '12.5px', color: '#C7D2FE', marginTop: '4px' }}>{tenant.name || 'Your Isolated Company'} • GSTIN: {tenant.gstin || 'Configured'} • {users.length} Staff</div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '12px' }}>
                    {['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'This Quarter', 'This Year'].map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <button type="button" onClick={() => exportCsv(users, 'company-users.csv')} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.14)', color: '#FFF', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                    <Download size={13} style={{ verticalAlign: 'middle' }} /> Export Company Data
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                {[
                  { label: 'TOTAL REVENUE', val: `₹${Number(kpis.wonRevenue || 0).toLocaleString('en-IN')}`, sub: `${kpis.wonDeals ?? 0} Won Deals`, pill: dateFilter, accent: '#059669', bg: '#ECFDF5', path: 'M2 19 L20 15 L40 12 L60 7 L82 2' },
                  { label: 'PIPELINE VALUE', val: `₹${Number(kpis.pipelineValue || 0).toLocaleString('en-IN')}`, sub: `${kpis.totalDeals ?? 0} Deals`, pill: 'Forecast', accent: '#2563EB', bg: '#EFF6FF', path: 'M2 18 L22 14 L42 12 L62 6 L82 3' },
                  { label: 'COLLECTED PAYMENTS', val: `₹${Number(kpis.collectedAmount || 0).toLocaleString('en-IN')}`, sub: `Invoiced: ₹${Number(kpis.invoicedAmount || 0).toLocaleString('en-IN')}`, pill: 'Finance', accent: '#7C3AED', bg: '#F5F3FF', path: 'M2 16 L22 14 L42 12 L62 6 L82 3' },
                  { label: 'COMPANY WORKFORCE', val: kpis.totalEmployees ?? users.length, sub: `${kpis.totalAdmins ?? 0} Admins • ${kpis.totalManagers ?? 0} Mgrs`, pill: 'Isolated Org', accent: '#D97706', bg: '#FFFBEB', path: 'M2 15 L22 13 L42 10 L62 8 L82 4' },
                ].map((c) => (
                  <div key={c.label} style={{ background: c.bg, padding: '14px 16px', borderRadius: '14px', border: `1px solid ${c.accent}33`, borderTop: `4px solid ${c.accent}`, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#475569' }}>{c.label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ fontSize: '22px', fontWeight: 900, color: c.accent }}>{c.val}</div>
                      <svg width="80" height="22" viewBox="0 0 84 22" fill="none"><path d={c.path} stroke={c.accent} strokeWidth="2.4" strokeLinecap="round" /></svg>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155' }}>{c.sub}</span>
                      <span style={{ padding: '2px 8px', borderRadius: '99px', border: `1px solid ${c.accent}55`, background: '#FFF', color: c.accent, fontSize: '10.5px', fontWeight: 800 }}>{c.pill}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background: '#FFF', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Company 20-Metric Executive Scorecard</h3>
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
                    { cat: 'sales', label: 'TOTAL LEADS', val: leads.length, c: '#D97706' },
                    { cat: 'sales', label: 'UNASSIGNED LEADS', val: kpis.unassignedLeads ?? 0, c: '#E11D48' },
                    { cat: 'sales', label: 'TOTAL DEALS', val: deals.length, c: '#2563EB' },
                    { cat: 'sales', label: 'WON DEALS', val: kpis.wonDeals ?? 0, c: '#059669' },
                    { cat: 'finance', label: 'INVOICES', val: invoices.length, c: '#4F46E5' },
                    { cat: 'finance', label: 'PAYMENTS', val: payments.length, c: '#059669' },
                    { cat: 'finance', label: 'PENDING QUOTES', val: kpis.pendingQuotations ?? 0, c: '#EA580C' },
                    { cat: 'company', label: 'OPEN TICKETS', val: kpis.openTickets ?? 0, c: '#E11D48' },
                    { cat: 'company', label: 'DEPARTMENTS', val: (config.departments || []).length, c: '#0F766E' },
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
              </div>
            </div>
          )}

          {!['company-overview', 'admin-directory', 'company-profile', 'ownership-control', 'reports-bi'].includes(activeItem) && (
            <div style={{ background: '#FFF', padding: '20px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 900 }}>{activeItemObj?.label}</h3>
              <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#64748B' }}>Strictly isolated to <strong>{tenant.name || 'your company'}</strong> ({owner.email}).</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '13px' }}>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Total Staff:</strong> {users.length}</div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Customers:</strong> {customers.length}</div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Won Revenue:</strong> ₹{Number(kpis.wonRevenue || 0).toLocaleString('en-IN')}</div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '10px' }}><strong>Open Tickets:</strong> {tickets.length}</div>
              </div>
            </div>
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
