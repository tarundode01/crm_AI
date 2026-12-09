import React, { useCallback, useEffect, useState } from 'react';

interface BusinessAdminPortalProps {
  apiBaseUrl: string;
  token: string;
  onLogout: () => void;
}

type AdminTab = 'overview' | 'users' | 'org' | 'leads' | 'sla' | 'audit';

const fmtINR = (val: number) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

export const BusinessAdminPortal: React.FC<BusinessAdminPortalProps> = ({ apiBaseUrl, token, onLogout }) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [tabSwitching, setTabSwitching] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', mobile: '', role: 'Sales Executive', designation: '', department: 'Enterprise Sales' });
  const [orgForm, setOrgForm] = useState({ kind: 'departments', name: '', code: '', headName: '' });

  const adminReq = useCallback(async (path: string, method: 'GET' | 'POST' | 'PATCH' | 'PUT' = 'GET', body?: any) => {
    const res = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) throw new Error(json.message || 'Admin API request failed');
    return json;
  }, [apiBaseUrl, token]);

  const loadAdmin = useCallback(async () => {
    try {
      const res = await adminReq('/business-admin/dashboard');
      setData(res.data);
    } catch (err: any) {
      setBanner(err.message || 'Unable to load Business Admin workspace');
    } finally {
      setLoading(false);
    }
  }, [adminReq]);

  useEffect(() => {
    void loadAdmin();
  }, [loadAdmin]);

  const switchTab = (next: AdminTab) => {
    if (next === tab) return;
    setTabSwitching(true);
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => setTabSwitching(false), 160);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC', padding: '24px', gap: '20px' }}>
        <div style={{ width: '250px', height: '90vh', background: '#E2E8F0', borderRadius: '16px' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ height: '90px', background: '#E2E8F0', borderRadius: '16px' }} />
          <div style={{ height: '320px', background: '#E2E8F0', borderRadius: '16px' }} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#F8FAFC' }}>
        <div style={{ fontWeight: 900, fontSize: '16px', color: '#BE123C' }}>{banner || 'Access denied or session expired.'}</div>
        <button type="button" onClick={onLogout} className="sales-btn-primary">Return to Login</button>
      </div>
    );
  }

  const { admin, kpis, users = [], leads = [], deals = [], config = {} } = data;
  const filteredUsers = users.filter((u: any) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return `${u.name} ${u.email} ${u.role} ${u.employeeId || ''}`.toLowerCase().includes(q);
  });

  const navItems: { id: AdminTab; label: string; badge?: number }[] = [
    { id: 'overview', label: 'Admin Overview' },
    { id: 'users', label: 'Users & Employees', badge: users.length },
    { id: 'org', label: 'Org Structure', badge: (config.departments?.length || 0) + (config.teams?.length || 0) },
    { id: 'leads', label: 'Leads & Pipeline', badge: leads.length },
    { id: 'sla', label: 'SLA & Access Control' },
    { id: 'audit', label: 'Audit Logs & Security', badge: config.auditLogs?.length || 0 },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F1F5F9', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sticky Sidebar */}
      <aside style={{ width: '264px', position: 'sticky', top: 0, height: '100vh', overflowY: 'hidden', background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '18px 14px', flexShrink: 0 }}>
        <div>
          <div style={{ padding: '10px 12px', borderRadius: '14px', background: 'rgba(255,255,255,0.08)', marginBottom: '18px' }}>
            <div style={{ fontSize: '10px', fontWeight: 900, color: '#FDE68A', letterSpacing: '0.08em' }}>ENTERPRISE SAAS</div>
            <div style={{ fontSize: '17px', fontWeight: 900, marginTop: '2px' }}>Business Admin</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 800,
                  background: tab === item.id ? 'linear-gradient(135deg, #2563EB, #0D9488)' : 'transparent',
                  color: tab === item.id ? '#FFFFFF' : '#CBD5E1',
                }}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '11px', background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={onLogout} style={{ padding: '10px', borderRadius: '10px', border: '1px solid rgba(244,63,94,0.4)', background: 'rgba(225,29,72,0.15)', color: '#FDA4AF', fontWeight: 800, cursor: 'pointer' }}>
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'linear-gradient(90deg, #0F172A, #1E3A8A)', color: '#FFFFFF', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ fontWeight: 900, fontSize: '15px' }}>{admin.name} <span style={{ fontSize: '11px', background: '#D4AF37', color: '#0F172A', padding: '2px 8px', borderRadius: '999px', marginLeft: '6px' }}>{admin.role}</span></div>
            <div style={{ fontSize: '11.5px', color: '#CBD5E1' }}>{admin.email} • Tenant: {admin.tenantId}</div>
          </div>
          <button type="button" onClick={() => void loadAdmin()} style={{ padding: '7px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
            ↻ Sync Live Data
          </button>
        </header>

        <main style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {banner && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0', fontWeight: 800, fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
              <span>{banner}</span>
              <button type="button" onClick={() => setBanner(null)} style={{ border: 'none', background: 'none', fontWeight: 900, cursor: 'pointer' }}>✕</button>
            </div>
          )}

          {tabSwitching ? (
            <div style={{ height: '300px', background: '#E2E8F0', borderRadius: '16px' }} />
          ) : (
            <>
              {tab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
                    {[
                      { label: 'Total Users', val: kpis.totalUsers, sub: `${kpis.activeUsers} active`, color: '#2563EB', bg: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)' },
                      { label: 'Sales Managers', val: kpis.totalSalesManagers, sub: `${kpis.totalSalesExecutives} executives`, color: '#7C3AED', bg: 'linear-gradient(135deg, #FAF5FF, #FFFFFF)' },
                      { label: 'Total Customers', val: kpis.totalCustomers, sub: `${kpis.openTickets} open tickets`, color: '#0D9488', bg: 'linear-gradient(135deg, #F0FDFA, #FFFFFF)' },
                      { label: 'Total Leads', val: kpis.totalLeads, sub: `${kpis.unassignedLeads} unassigned`, color: '#D97706', bg: 'linear-gradient(135deg, #FFFBEB, #FFFFFF)' },
                      { label: 'Pipeline Value', val: fmtINR(kpis.totalPipelineValue), sub: `${kpis.totalDeals} active deals`, color: '#059669', bg: 'linear-gradient(135deg, #ECFDF5, #FFFFFF)' },
                      { label: 'Won Revenue', val: fmtINR(kpis.totalWonRevenue), sub: `${kpis.wonDeals} won deals`, color: '#1E3A8A', bg: 'linear-gradient(135deg, #EFF6FF, #FFFFFF)' },
                      { label: 'Pending Approvals', val: kpis.pendingApprovals, sub: 'Quotes & accounts', color: '#E11D48', bg: 'linear-gradient(135deg, #FFF1F2, #FFFFFF)' },
                      { label: 'Departments & Teams', val: `${kpis.departmentsCount} / ${kpis.teamsCount}`, sub: 'Org structure', color: '#4F46E5', bg: 'linear-gradient(135deg, #EEF2FF, #FFFFFF)' },
                    ].map((c) => (
                      <div key={c.label} className="sales-card sales-sheen-card" style={{ padding: '14px 16px', background: c.bg, borderLeft: `4px solid ${c.color}` }}>
                        <div style={{ fontSize: '10px', fontWeight: 900, color: c.color, textTransform: 'uppercase' }}>{c.label}</div>
                        <div style={{ fontSize: '22px', fontWeight: 900, color: '#0F172A', marginTop: '4px' }}>{c.val}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>{c.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Organization Area Graph */}
                  {(() => {
                    const pts = [
                      { label: 'Users', val: kpis.totalUsers },
                      { label: 'Customers', val: kpis.totalCustomers },
                      { label: 'Leads', val: kpis.totalLeads },
                      { label: 'Deals', val: kpis.totalDeals },
                      { label: 'Follow-ups', val: kpis.totalFollowUps },
                      { label: 'Calls', val: kpis.totalCalls },
                    ];
                    const maxV = Math.max(1, ...pts.map((p) => p.val));
                    const svgW = 640; const svgH = 180; const padX = 48; const padTop = 24; const padBot = 30;
                    const plotW = svgW - padX * 2; const plotH = svgH - padTop - padBot;
                    const coords = pts.map((p, i) => ({
                      ...p,
                      x: padX + (i / (pts.length - 1)) * plotW,
                      y: padTop + plotH - (p.val / maxV) * plotH,
                    }));
                    const line = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                    const area = `${line} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`;

                    return (
                      <div className="sales-card" style={{ padding: '18px', borderTop: '4px solid #2563EB' }}>
                        <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 900, color: '#0F172A' }}>Organization Activity & Scale Area Graph</h3>
                        <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: '190px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                          <defs>
                            <linearGradient id="adminAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#0D9488" stopOpacity="0.03" />
                            </linearGradient>
                          </defs>
                          <path d={area} fill="url(#adminAreaGrad)" />
                          <path d={line} fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
                          {coords.map((p) => (
                            <g key={p.label}>
                              <circle cx={p.x} cy={p.y} r="6" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
                              <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">{p.val}</text>
                              <text x={p.x} y={padTop + plotH + 20} textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">{p.label}</text>
                            </g>
                          ))}
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              )}

              {tab === 'users' && (
                <div className="sales-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>User & Employee Directory ({filteredUsers.length})</h3>
                    <button type="button" onClick={() => setCreateUserOpen(true)} className="sales-btn-primary">+ Add User / Employee</button>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search name, email, role..." className="sales-input" style={{ maxWidth: '300px' }} />
                    {['all', 'Sales Manager', 'Sales Executive', 'Customer Portal User'].map((r) => (
                      <button key={r} type="button" onClick={() => setRoleFilter(r)} style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, border: '1px solid #CBD5E1', background: roleFilter === r ? '#1E3A8A' : '#FFFFFF', color: roleFilter === r ? '#FFFFFF' : '#334155', cursor: 'pointer' }}>
                        {r === 'all' ? 'All Roles' : r}
                      </button>
                    ))}
                  </div>
                  <div className="sales-table-wrap">
                    <table className="sales-table">
                      <thead>
                        <tr><th>User</th><th>Role</th><th>Status</th><th>Action</th></tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u: any) => (
                          <tr key={u._id}>
                            <td>
                              <div style={{ fontWeight: 900 }}>{u.name}</div>
                              <div style={{ fontSize: '11px', color: '#64748B' }}>{u.email} • {u.employeeId || 'Portal'}</div>
                            </td>
                            <td><span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EFF6FF', color: '#1D4ED8' }}>{u.role}</span></td>
                            <td><span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: u.isActive !== false ? '#ECFDF5' : '#FFE4E6', color: u.isActive !== false ? '#047857' : '#BE123C' }}>{u.isActive !== false ? 'Active' : 'Suspended'}</span></td>
                            <td>
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminReq(`/business-admin/users/${u._id}`, 'PATCH', { isActive: u.isActive === false, accountStatus: u.isActive === false ? 'Approved' : 'Suspended' });
                                  setBanner(`Updated ${u.name} status.`);
                                  await loadAdmin();
                                }}
                                style={{ padding: '5px 10px', borderRadius: '7px', fontSize: '11px', fontWeight: 800, border: 'none', cursor: 'pointer', background: u.isActive !== false ? '#E11D48' : '#059669', color: '#FFFFFF' }}
                              >
                                {u.isActive !== false ? 'Suspend' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'org' && (
                <div className="sales-grid-2">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await adminReq('/business-admin/org-structure', 'POST', { kind: orgForm.kind, payload: { name: orgForm.name, code: orgForm.code, headName: orgForm.headName } });
                      setOrgForm({ kind: 'departments', name: '', code: '', headName: '' });
                      setBanner('Organization unit added!');
                      await loadAdmin();
                    }}
                    className="sales-card"
                    style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}
                  >
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Create Department / Team / Branch</h3>
                    <select value={orgForm.kind} onChange={(e) => setOrgForm((p) => ({ ...p, kind: e.target.value }))} className="sales-input">
                      <option value="departments">Department</option>
                      <option value="teams">Team</option>
                      <option value="branches">Branch</option>
                    </select>
                    <input required placeholder="Name *" value={orgForm.name} onChange={(e) => setOrgForm((p) => ({ ...p, name: e.target.value }))} className="sales-input" />
                    <input placeholder="Code / City" value={orgForm.code} onChange={(e) => setOrgForm((p) => ({ ...p, code: e.target.value }))} className="sales-input" />
                    <input placeholder="Head / Manager Name" value={orgForm.headName} onChange={(e) => setOrgForm((p) => ({ ...p, headName: e.target.value }))} className="sales-input" />
                    <button type="submit" className="sales-btn-primary">Add to Organization</button>
                  </form>
                  <div className="sales-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Departments ({config.departments?.length || 0}) & Teams ({config.teams?.length || 0})</h3>
                    {(config.departments || []).map((d: any, i: number) => (
                      <div key={i} style={{ padding: '8px 12px', borderRadius: '8px', background: '#EFF6FF', fontSize: '12.5px', fontWeight: 800 }}>{d.name} ({d.code}) — {d.headName}</div>
                    ))}
                    {(config.teams || []).map((t: any, i: number) => (
                      <div key={i} style={{ padding: '8px 12px', borderRadius: '8px', background: '#ECFDF5', fontSize: '12.5px', fontWeight: 800 }}>Team: {t.name} — {t.managerName}</div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'leads' && (
                <div className="sales-card" style={{ padding: '18px' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 900 }}>Organization Leads ({leads.length}) & Deals ({deals.length})</h3>
                  <div className="sales-table-wrap">
                    <table className="sales-table">
                      <thead><tr><th>Lead</th><th>Source</th><th>Stage</th><th>Assigned To</th><th>Budget</th></tr></thead>
                      <tbody>
                        {leads.slice(0, 30).map((l: any) => (
                          <tr key={l._id}>
                            <td style={{ fontWeight: 900 }}>{l.customerName} <span style={{ fontSize: '11px', color: '#64748B' }}>({l.leadId})</span></td>
                            <td>{l.source || 'Website'}</td>
                            <td>{l.lifecycleStage}</td>
                            <td>{l.assignedToName || 'Unassigned'}</td>
                            <td style={{ fontWeight: 900, color: '#059669' }}>{fmtINR(l.estimatedBudget || 0)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'sla' && (
                <div className="sales-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Portal Access & SLA Governance</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                    {['customerPortalEnabled', 'salesExecPortalEnabled', 'salesManagerPortalEnabled', 'selfRegistrationEnabled'].map((k) => (
                      <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontWeight: 800, fontSize: '12.5px' }}>
                        <span>{k}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(config.dashboardAccess?.[k])}
                          onChange={async (e) => {
                            await adminReq('/business-admin/config', 'PUT', { dashboardAccess: { ...config.dashboardAccess, [k]: e.target.checked } });
                            setBanner('Access policy updated!');
                            await loadAdmin();
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'audit' && (
                <div className="sales-card" style={{ padding: '18px' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 900 }}>Security & Audit Trail ({config.auditLogs?.length || 0})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[...(config.auditLogs || [])].reverse().map((a: any, i: number) => (
                      <div key={i} style={{ padding: '10px 12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <div><strong>{a.action}</strong> on <span style={{ color: '#1D4ED8', fontWeight: 800 }}>{a.target}</span> by {a.actorName}</div>
                        <span style={{ color: '#64748B' }}>{a.createdAt ? new Date(a.createdAt).toLocaleString('en-IN') : ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Create User Modal */}
      {createUserOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: '16px' }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminReq('/business-admin/users', 'POST', userForm);
              setCreateUserOpen(false);
              setUserForm({ name: '', email: '', password: '', mobile: '', role: 'Sales Executive', designation: '', department: 'Enterprise Sales' });
              setBanner('User created successfully!');
              await loadAdmin();
            }}
            className="sales-card"
            style={{ width: '100%', maxWidth: '460px', padding: '20px', borderRadius: '16px', background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Create Organization User</h3>
            <input required placeholder="Full Name *" value={userForm.name} onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))} className="sales-input" />
            <input required type="email" placeholder="Email *" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className="sales-input" />
            <input required type="password" placeholder="Password *" value={userForm.password} onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))} className="sales-input" />
            <select value={userForm.role} onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))} className="sales-input">
              <option value="Sales Executive">Sales Executive</option>
              <option value="Sales Manager">Sales Manager</option>
              <option value="Customer Portal User">Customer Portal User</option>
            </select>
            <input placeholder="Mobile" value={userForm.mobile} onChange={(e) => setUserForm((p) => ({ ...p, mobile: e.target.value }))} className="sales-input" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setCreateUserOpen(false)} className="sales-btn-secondary">Cancel</button>
              <button type="submit" className="sales-btn-primary">Create User</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
