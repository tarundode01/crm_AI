import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';

interface AuthScreenProps {
  apiBaseUrl: string;
  onLoginSuccess: (user: any, token: string, seedDemo?: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ apiBaseUrl, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginPortal, setLoginPortal] = useState<'employee' | 'manager' | 'admin' | 'owner'>('employee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showManagerKey, setShowManagerKey] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [designation, setDesignation] = useState('Senior Sales Executive');
  const [department, setDepartment] = useState('Enterprise Sales & Revenue');
  const [role, setRole] = useState<'Sales Executive' | 'Sales Manager' | 'Admin' | 'Owner'>('Sales Executive');
  const [companyName, setCompanyName] = useState('');
  const [companyMasterKey, setCompanyMasterKey] = useState('');
  const [companies, setCompanies] = useState<Array<{ _id: string; name: string; industry?: string; slug: string }>>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companyLoadError, setCompanyLoadError] = useState('');
  const [gstin, setGstin] = useState('');
  const [industry, setIndustry] = useState('');
  const [address, setAddress] = useState('');
  const [managerKey, setManagerKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<{ email: string; status: 'Pending' | 'Approved' | 'Rejected'; message: string } | null>(null);

  useEffect(() => {
    if (mode !== 'login' || loginPortal === 'owner') return;
    let isCurrent = true;
    setCompaniesLoading(true);
    setCompanyLoadError('');
    fetch(`${apiBaseUrl}/crm/companies`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error(json.message || 'Unable to load active companies.');
        if (isCurrent) {
          const activeCompanies = Array.isArray(json.data) ? json.data : [];
          setCompanies(activeCompanies);
          setSelectedCompanyId((current) => activeCompanies.some((company: any) => company._id === current) ? current : '');
        }
      })
      .catch((err: any) => {
        if (isCurrent) setCompanyLoadError(err.message || 'Unable to load active companies.');
      })
      .finally(() => {
        if (isCurrent) setCompaniesLoading(false);
      });
    return () => { isCurrent = false; };
  }, [apiBaseUrl, loginPortal, mode]);

  useEffect(() => {
    if (!pendingStatus || pendingStatus.status !== 'Pending') return;
    const id = window.setInterval(async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/auth/account-status?email=${encodeURIComponent(pendingStatus.email)}`);
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.data?.accountStatus && json.data.accountStatus !== 'Pending') {
          const nextSt = json.data.accountStatus as 'Approved' | 'Rejected';
          setPendingStatus({
            email: pendingStatus.email,
            status: nextSt,
            message: nextSt === 'Approved'
              ? 'Your account has been APPROVED by the Sales Manager! You can now log in.'
              : 'Your account request was REJECTED by the Sales Manager.',
          });
        }
      } catch {
        // ignore polling error
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [apiBaseUrl, pendingStatus]);

  const isManagerTheme =
    (mode === 'login' && loginPortal === 'manager') ||
    (mode === 'register' && role === 'Sales Manager');
  const isOwnerTheme =
    (mode === 'login' && loginPortal === 'owner') ||
    (mode === 'register' && role === 'Owner');
  const isAdminTheme =
    (mode === 'login' && loginPortal === 'admin') ||
    (mode === 'register' && role === 'Admin');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login' && loginPortal !== 'owner' && !selectedCompanyId) {
      setError('Please select your company before signing in.');
      return;
    }

    if (mode === 'register' && (role === 'Sales Manager' || role === 'Admin') && managerKey.trim() !== '123456789') {
      setError(`Invalid Security Key. Enter 123456789 to create a ${role === 'Admin' ? 'Business Admin' : 'Sales Manager'} account.`);
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register-sales';
      const body =
        mode === 'login'
          ? {
              email: email.trim(),
              password,
              companyId: loginPortal === 'owner' ? undefined : selectedCompanyId,
              managerSecretKey: loginPortal === 'owner' ? undefined : managerKey.trim(),
              companyMasterKey: loginPortal === 'owner' ? undefined : managerKey.trim(),
            }
          : {
              name: name.trim(),
              email: email.trim(),
              password,
              mobile: mobile.trim(),
              designation,
              department,
              role,
              managerSecretKey: managerKey.trim(),
              companyMasterKey: companyMasterKey.trim(),
              companyName: companyName.trim(),
              gstin: gstin.trim(),
              industry: industry.trim(),
              address: address.trim(),
            };

      const res = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) {
        if (json.accountStatus === 'Pending' || json.accountStatus === 'Rejected') {
          setPendingStatus({ email, status: json.accountStatus, message: json.message });
        }
        setError(json.message || 'Authentication failed. Check credentials.');
        return;
      }

      if (json.pendingApproval) {
        setPendingStatus({
          email,
          status: 'Pending',
          message: json.message || 'Account request submitted! Waiting for Sales Manager approval.',
        });
        setError(null);
        return;
      }

      if (json.user?.role === 'Customer Portal User') {
        setError('This account is a Customer Portal account. Use a Sales Executive or Sales Manager account.');
        return;
      }

      if (mode === 'login' && loginPortal === 'manager' && json.user?.role !== 'Sales Manager') {
        setError('This account is not a Sales Manager account. Use Employee or Admin Login.');
        return;
      }
      if (mode === 'login' && loginPortal === 'admin' && json.user?.role !== 'Admin' && json.user?.role !== 'Business Admin') {
        setError('This account is not a Business Admin account.');
        return;
      }
      if (mode === 'login' && loginPortal === 'owner' && json.user?.role !== 'Owner' && json.user?.role !== 'Business Owner') {
        setError('This account is not a Business Owner account.');
        return;
      }

      onLoginSuccess(json.user, json.token, mode === 'register' && role !== 'Sales Manager');
    } catch (err: any) {
      setError(err.message || 'Unable to reach CRM server. Verify connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const demoEmail = 'sales.demo@balajicrm.in';
      const demoPass = 'Sales@123';
      const loginRes = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const loginJson = await loginRes.json().catch(() => ({}));
      if (loginRes.ok && loginJson.success && loginJson.token) {
        onLoginSuccess(loginJson.user, loginJson.token, false);
        return;
      }
      const regRes = await fetch(`${apiBaseUrl}/auth/register-sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Aarav Sharma',
          email: demoEmail,
          password: demoPass,
          mobile: '+91 98260 55110',
          designation: 'Senior Sales Executive',
          department: 'Enterprise Revenue Desk',
          role: 'Sales Executive',
          monthlySalesTarget: 500000,
        }),
      });
      const regJson = await regRes.json().catch(() => ({}));
      if (regRes.ok && regJson.success && regJson.token) {
        onLoginSuccess(regJson.user, regJson.token, true);
        return;
      }
      setError(regJson.message || 'Unable to start demo workspace.');
    } catch (err: any) {
      setError(err.message || 'Backend server unreachable.');
    } finally {
      setLoading(false);
    }
  };

  const handleManagerDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const demoEmail = 'sales.manager.demo@balajicrm.in';
      const demoPass = 'Manager@123';
      const loginRes = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const loginJson = await loginRes.json().catch(() => ({}));
      if (loginRes.ok && loginJson.success && loginJson.token) {
        onLoginSuccess(loginJson.user, loginJson.token, false);
        return;
      }
      const regRes = await fetch(`${apiBaseUrl}/auth/register-sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Vikram Mehta',
          email: demoEmail,
          password: demoPass,
          mobile: '+91 98260 99000',
          designation: 'Sales Manager',
          department: 'Enterprise Revenue Desk',
          role: 'Sales Manager',
          managerSecretKey: '123456789',
          monthlySalesTarget: 2500000,
        }),
      });
      const regJson = await regRes.json().catch(() => ({}));
      if (regRes.ok && regJson.success && regJson.token) {
        onLoginSuccess(regJson.user, regJson.token, false);
        return;
      }
      setError(regJson.message || 'Unable to start Sales Manager workspace.');
    } catch (err: any) {
      setError(err.message || 'Backend server unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        overflowY: 'auto',
        background: isOwnerTheme
          ? 'radial-gradient(circle at 20% 20%, #4338CA 0%, #1E1B4B 55%, #0F0E2E 100%)'
          : isAdminTheme
          ? 'radial-gradient(circle at 20% 20%, #0F766E 0%, #134E4A 55%, #042F2E 100%)'
          : isManagerTheme
            ? 'radial-gradient(circle at 20% 20%, #1E3A8A 0%, #0F172A 55%, #090D16 100%)'
            : 'radial-gradient(circle at 20% 20%, #5B194D 0%, #3E103E 52%, #240724 100%)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '28px 20px',
        transition: 'background 0.25s ease',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: mode === 'register' ? '560px' : '470px',
          backgroundColor: '#FFFFFF',
          borderRadius: '22px',
          boxShadow: '0 28px 65px rgba(10, 6, 20, 0.45)',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        <div
          style={{
            background: isOwnerTheme
          ? 'radial-gradient(circle at 20% 20%, #4338CA 0%, #1E1B4B 55%, #0F0E2E 100%)'
          : isAdminTheme
              ? 'linear-gradient(135deg, #042F2E 0%, #0F766E 100%)'
              : isManagerTheme
                ? 'linear-gradient(135deg, #0B132B 0%, #1E3A8A 100%)'
                : 'linear-gradient(135deg, #3E103E 0%, #803160 100%)',
            padding: '22px 26px',
            color: '#FFFFFF',
            borderBottom: '3px solid #D4AF37',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(253, 230, 138, 0.16)',
                border: '1px solid rgba(253, 230, 138, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isAdminTheme ? (
                <ShieldCheck size={22} color="#FDE68A" />
              ) : isManagerTheme ? (
                <Crown size={22} color="#FDE68A" />
              ) : (
                <Briefcase size={22} color="#FDE68A" />
              )}
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '19px', fontWeight: 900 }}>
                {isOwnerTheme
                  ? 'Business Owner Suite'
                  : isAdminTheme
                  ? 'Business Admin Command Center'
                  : isManagerTheme
                    ? 'Sales Manager Command Center'
                    : 'Sales Executive Workspace'}
              </h1>
              <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.82)' }}>
                Balaji Enterprise CRM • Role-Based Secure Access
              </p>
            </div>
          </div>
        </div>

        <div style={{ padding: '22px 26px' }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', backgroundColor: '#F5F1F4', padding: '4px', borderRadius: '12px' }}>
            {[
              { id: 'emp_login', label: 'Employee Login', m: 'login' as const, p: 'employee' as const },
              { id: 'mgr_login', label: 'Manager Login', m: 'login' as const, p: 'manager' as const },
              { id: 'admin_login', label: 'Admin Login', m: 'login' as const, p: 'admin' as const },
              { id: 'owner_login', label: 'Owner Login', m: 'login' as const, p: 'owner' as const },
              { id: 'register', label: 'Create Account', m: 'register' as const, p: 'employee' as const },
            ].map((tab) => {
              const isActive =
                tab.id === 'register'
                  ? mode === 'register'
                  : mode === 'login' && loginPortal === tab.p;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.m);
                    setLoginPortal(tab.p);
                    setError(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '9px 6px',
                    borderRadius: '9px',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '12px',
                    cursor: 'pointer',
                    backgroundColor: isActive ? (isManagerTheme ? '#1E3A8A' : '#803160') : 'transparent',
                    color: isActive ? '#FFFFFF' : '#475569',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {pendingStatus && (
            <div style={{
              marginBottom: '14px',
              padding: '12px 14px',
              borderRadius: '10px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: pendingStatus.status === 'Approved' ? '#ECFDF5' : pendingStatus.status === 'Rejected' ? '#FFE4E6' : '#FFFBEB',
              color: pendingStatus.status === 'Approved' ? '#047857' : pendingStatus.status === 'Rejected' ? '#BE123C' : '#B45309',
              border: `1px solid ${pendingStatus.status === 'Approved' ? '#A7F3D0' : pendingStatus.status === 'Rejected' ? '#FECDD3' : '#FDE68A'}`,
            }}>
              <div>Live Account Status: <strong>{pendingStatus.status}</strong></div>
              <div style={{ marginTop: '2px', fontWeight: 600 }}>{pendingStatus.message}</div>
            </div>
          )}

          {error && (
            <div style={{ marginBottom: '14px', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#FFF1F2', border: '1px solid #FECDD3', color: '#BE123C', fontSize: '12px', fontWeight: 700 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {mode === 'login' && loginPortal !== 'owner' && (
              <div>
                <label htmlFor="staff-company-select" style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#1E3A8A', marginBottom: '4px' }}>
                  Select Company *
                </label>
                <select
                  id="staff-company-select"
                  required
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  disabled={companiesLoading || companies.length === 0}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #93C5FD', backgroundColor: '#EFF6FF', fontSize: '13px', fontWeight: 700, color: '#1E3A8A' }}
                >
                  <option value="">{companiesLoading ? 'Loading active companies...' : companies.length ? 'Choose your company' : 'No active companies found'}</option>
                  {companies.map((company) => (
                    <option key={company._id} value={company._id}>
                      {company.name}{company.industry ? ` — ${company.industry}` : ''}
                    </option>
                  ))}
                </select>
                {companyLoadError && <div style={{ marginTop: '4px', color: '#BE123C', fontSize: '11px', fontWeight: 700 }}>{companyLoadError}</div>}
              </div>
            )}

            {mode === 'register' && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                    Full Name *
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '0 12px' }}>
                    <UserCheck size={15} color="#803160" />
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Priya Nair" style={{ border: 'none', outline: 'none', padding: '10px 0', width: '100%', fontSize: '13px' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                      Account Role *
                    </label>
                    <select
                      value={role}
                      onChange={(e) => {
                        const r = e.target.value as 'Sales Executive' | 'Sales Manager';
                        setRole(r);
                        setDesignation(r === 'Sales Manager' ? 'Sales Manager' : 'Senior Sales Executive');
                      }}
                      style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 700 }}
                    >
                      <option value="Sales Executive">Sales Executive</option>
                      <option value="Sales Manager">Sales Manager</option>
                  <option value="Admin">Business Admin</option>
                  <option value="Owner">Business Owner</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                      Mobile Number
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '0 10px' }}>
                      <Phone size={14} color="#803160" />
                      <input type="text" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 98260..." style={{ border: 'none', outline: 'none', padding: '9px 0', width: '100%', fontSize: '12.5px' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Designation</label>
                    <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Department</label>
                    <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                Work Email *
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '0 12px' }}>
                <Mail size={15} color="#803160" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" style={{ border: 'none', outline: 'none', padding: '10px 0', width: '100%', fontSize: '13px' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                Password *
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '0 12px' }}>
                <KeyRound size={15} color="#803160" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ border: 'none', outline: 'none', padding: '10px 0', width: '100%', fontSize: '13px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#3730A3', marginBottom: '4px' }}>
                  {role === 'Owner' ? 'Set Company Master Key *' : 'Company Master Key * (for Multi-Tenant Isolation)'}
                </label>
                <input
                  type="text"
                  required
                  value={companyMasterKey}
                  onChange={(e) => setCompanyMasterKey(e.target.value)}
                  placeholder={role === 'Owner' ? 'Create unique Master Key (e.g. ACME-2026)' : 'Enter your Company Master Key'}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1.5px solid #C7D2FE', backgroundColor: '#EEF2FF', fontSize: '13px', fontWeight: 700, boxSizing: 'border-box' }}
                />
              </div>
            )}

            {mode === 'register' && role === 'Owner' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '10px', background: '#EEF2FF', borderRadius: '10px', border: '1px solid #C7D2FE' }}>
                <input required placeholder="Company Name *" value={companyName} onChange={(e) => setCompanyName(e.target.value)} style={{ gridColumn: '1 / -1', padding: '8px 10px', borderRadius: '8px', border: '1px solid #C7D2FE', fontSize: '12.5px' }} />
                <input placeholder="GSTIN" value={gstin} onChange={(e) => setGstin(e.target.value)} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #C7D2FE', fontSize: '12.5px' }} />
                <input placeholder="Industry Type" value={industry} onChange={(e) => setIndustry(e.target.value)} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #C7D2FE', fontSize: '12.5px' }} />
                <input placeholder="Registered Address" value={address} onChange={(e) => setAddress(e.target.value)} style={{ gridColumn: '1 / -1', padding: '8px 10px', borderRadius: '8px', border: '1px solid #C7D2FE', fontSize: '12.5px' }} />
              </div>
            )}

            {(mode === 'login' && loginPortal !== 'owner') || (mode === 'register' && (role === 'Sales Manager' || role === 'Admin')) ? (
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#1E3A8A', marginBottom: '4px' }}>
                  {mode === 'login' ? 'Company Master Key *' : role === 'Admin' ? 'Business Admin Security Key *' : 'Manager Security Key *'}
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1.5px solid #93C5FD', backgroundColor: '#EFF6FF', borderRadius: '10px', padding: '0 12px' }}>
                  <ShieldCheck size={15} color="#1E3A8A" />
                  <input
                    type={showManagerKey ? 'text' : 'password'}
                    required
                    value={managerKey}
                    onChange={(e) => setManagerKey(e.target.value)}
                    placeholder={mode === 'login' ? 'Enter your Company Master Key' : role === 'Admin' ? 'Enter Security Key (123456789)' : 'Enter Manager Security Key'}
                    style={{ border: 'none', background: 'transparent', outline: 'none', padding: '10px 0', width: '100%', fontSize: '13px', fontWeight: 700 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowManagerKey((prev) => !prev)}
                    title={showManagerKey ? 'Hide security key' : 'Show security key'}
                    aria-label={showManagerKey ? 'Hide security key' : 'Show security key'}
                    style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                  >
                    {showManagerKey ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '4px',
                background: isOwnerTheme
          ? 'radial-gradient(circle at 20% 20%, #4338CA 0%, #1E1B4B 55%, #0F0E2E 100%)'
          : isAdminTheme
                  ? 'linear-gradient(135deg, #042F2E 0%, #0F766E 100%)'
                  : isManagerTheme
                    ? 'linear-gradient(135deg, #0B132B 0%, #1E3A8A 100%)'
                    : 'linear-gradient(135deg, #3E103E 0%, #803160 100%)',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px',
                borderRadius: '11px',
                fontWeight: 900,
                fontSize: '13.5px',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.22)',
              }}
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? loginPortal === 'owner'
                    ? 'Sign In to Business Owner'
                    : loginPortal === 'admin'
                      ? 'Sign In to Business Admin'
                      : loginPortal === 'manager'
                        ? 'Sign In to Manager Dashboard'
                        : 'Sign In to Sales Desk'
                  : role === 'Owner'
                    ? 'Create Business Owner Account'
                    : role === 'Sales Manager'
                      ? 'Create Sales Manager Account'
                      : role === 'Admin'
                        ? 'Create Business Admin Account'
                        : 'Create Sales Employee Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #F1E6ED', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              onClick={handleInstantDemo}
              disabled={loading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #FEF3C7 0%, #E2BE76 100%)',
                color: '#3E103E',
                border: '1px solid #D9B464',
                padding: '10px 14px',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <Sparkles size={15} /> Launch Live Sales Workspace (Demo)
            </button>
            <button
              type="button"
              onClick={handleManagerDemo}
              disabled={loading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #0B132B 0%, #1E3A8A 100%)',
                color: '#FDE68A',
                border: '1px solid #1E3A8A',
                padding: '10px 14px',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <Crown size={15} /> Launch Sales Manager Command Center (Demo)
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setLoading(true);
                setError(null);
                try {
                  const demoEmail = 'business.admin.demo@balajicrm.in';
                  const demoPass = 'Admin@123';
                  const loginRes = await fetch(`${apiBaseUrl}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: demoEmail, password: demoPass }),
                  });
                  const loginJson = await loginRes.json().catch(() => ({}));
                  if (loginRes.ok && loginJson.success && (loginJson.user?.role === 'Admin' || loginJson.user?.role === 'Business Admin')) {
                    onLoginSuccess(loginJson.user, loginJson.token, false);
                    return;
                  }
                  const regRes = await fetch(`${apiBaseUrl}/auth/register-sales`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: 'Business Admin',
                      email: demoEmail,
                      password: demoPass,
                      mobile: '+91 98260 00001',
                      role: 'Admin',
                      managerSecretKey: '123456789',
                    }),
                  });
                  const regJson = await regRes.json().catch(() => ({}));
                  if (!regRes.ok || !regJson.success) throw new Error(regJson.message || 'Demo Admin login failed');
                  onLoginSuccess(regJson.user, regJson.token, false);
                } catch (err: any) {
                  setError(err.message || 'Unable to launch Business Admin demo.');
                } finally {
                  setLoading(false);
                }
              }}
              style={{
                width: '100%',
                marginTop: '8px',
                padding: '10px 14px',
                borderRadius: '11px',
                border: '1px solid #99F6E4',
                background: 'linear-gradient(135deg, #0F172A 0%, #0D9488 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              🛡️ Launch Business Admin Command Center (Demo)
            </button>

            <button
              type="button"
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  const demoEmail = 'business.owner.demo@balajicrm.in';
                  const demoPass = 'Owner@123';
                  const loginRes = await fetch(`${apiBaseUrl}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: demoEmail, password: demoPass }),
                  });
                  const loginJson = await loginRes.json().catch(() => ({}));
                  if (loginRes.ok && loginJson.success && (loginJson.user?.role === 'Owner' || loginJson.user?.role === 'Business Owner')) {
                    onLoginSuccess(loginJson.user, loginJson.token, false);
                    return;
                  }
                  const regRes = await fetch(`${apiBaseUrl}/auth/register-sales`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: 'Business Owner',
                      email: demoEmail,
                      password: demoPass,
                      role: 'Owner',
                      companyName: 'Balaji Enterprise Demo',
                      companyMasterKey: `BALAJI-DEMO-${Date.now().toString().slice(-5)}`,
                    }),
                  });
                  const regJson = await regRes.json().catch(() => ({}));
                  if (!regRes.ok || !regJson.success || !regJson.token) {
                    setError(regJson.message || 'Unable to launch Business Owner demo.');
                    return;
                  }
                  onLoginSuccess(regJson.user, regJson.token, false);
                } catch (err: any) {
                  setError(err.message || 'Unable to launch Business Owner demo.');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)',
                color: '#FFFFFF',
                border: 'none',
                padding: '11px',
                borderRadius: '11px',
                fontWeight: 900,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              👑 Launch Business Owner Suite (Demo)
            </button>
            <div style={{ marginTop: '2px', fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <ShieldCheck size={13} color="#16A36A" /> Multi-Tenant JWT + Owner-Scoped RBAC Protected
            </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
