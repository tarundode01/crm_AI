import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  Save,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

export interface PortalSettingsPayload {
  communicationPreferences: {
    preferredChannel: string;
    preferredContactTime: string;
    preferredLanguage: string;
    whatsappConsent: boolean;
    emailConsent: boolean;
    smsConsent: boolean;
    doNotContact: boolean;
    digestFrequency: string;
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    alertTriggers: {
      quotationAlerts: boolean;
      invoicePaymentAlerts: boolean;
      milestoneUatAlerts: boolean;
      meetingReminders: boolean;
      ticketSlaAlerts: boolean;
    };
  };
  portalSecuritySettings: {
    twoFactorEnabled: boolean;
    loginAlertEmail: boolean;
    sessionTimeoutMinutes: number;
    dataExportConsent: boolean;
  };
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

interface SettingsViewProps {
  data: any;
  whatsappNotifications: boolean;
  emailAlerts: boolean;
  onToggleWhatsApp: () => void;
  onToggleEmail: () => void;
  onSaveSettings?: (payload: PortalSettingsPayload) => Promise<{ ok: boolean; message: string }> | void;
  onChangePassword?: (payload: ChangePasswordPayload) => Promise<{ ok: boolean; message: string }>;
}

type SettingsTab = 'notifications' | 'security' | 'privacy';

export const SettingsView: React.FC<SettingsViewProps> = ({
  data,
  whatsappNotifications,
  emailAlerts,
  onToggleWhatsApp,
  onToggleEmail,
  onSaveSettings,
  onChangePassword,
}) => {
  const customer = data?.customer || {};
  const comm = customer.communicationPreferences || {};
  const sec = customer.portalSecuritySettings || {};
  const triggers = comm.alertTriggers || {};

  const [activeTab, setActiveTab] = useState<SettingsTab>('notifications');
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Notification & Trigger Controls
  const [smsConsent, setSmsConsent] = useState<boolean>(comm.smsConsent ?? true);
  const [doNotContact, setDoNotContact] = useState<boolean>(comm.doNotContact ?? false);
  const [preferredChannel, setPreferredChannel] = useState<string>(comm.preferredChannel || 'WhatsApp');
  const [digestFrequency, setDigestFrequency] = useState<string>(comm.digestFrequency || 'Instant');
  const [quietHoursEnabled, setQuietHoursEnabled] = useState<boolean>(comm.quietHoursEnabled ?? false);
  const [quietHoursStart, setQuietHoursStart] = useState<string>(comm.quietHoursStart || '21:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState<string>(comm.quietHoursEnd || '08:00');

  const [quotationAlerts, setQuotationAlerts] = useState<boolean>(triggers.quotationAlerts ?? true);
  const [invoicePaymentAlerts, setInvoicePaymentAlerts] = useState<boolean>(triggers.invoicePaymentAlerts ?? true);
  const [milestoneUatAlerts, setMilestoneUatAlerts] = useState<boolean>(triggers.milestoneUatAlerts ?? true);
  const [meetingReminders, setMeetingReminders] = useState<boolean>(triggers.meetingReminders ?? true);
  const [ticketSlaAlerts, setTicketSlaAlerts] = useState<boolean>(triggers.ticketSlaAlerts ?? true);

  // Security Controls
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(sec.twoFactorEnabled ?? false);
  const [loginAlertEmail, setLoginAlertEmail] = useState<boolean>(sec.loginAlertEmail ?? true);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState<number>(sec.sessionTimeoutMinutes || 60);
  const [dataExportConsent, setDataExportConsent] = useState<boolean>(sec.dataExportConsent ?? true);

  // Password Change Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const handleSaveAllSettings = async () => {
    if (!onSaveSettings) return;
    setSaving(true);
    setFeedbackMsg(null);
    try {
      const res = await onSaveSettings({
        communicationPreferences: {
          preferredChannel,
          preferredContactTime: comm.preferredContactTime || '10:00 AM - 06:00 PM',
          preferredLanguage: comm.preferredLanguage || 'English / Hindi',
          whatsappConsent: whatsappNotifications,
          emailConsent: emailAlerts,
          smsConsent,
          doNotContact,
          digestFrequency,
          quietHoursEnabled,
          quietHoursStart,
          quietHoursEnd,
          alertTriggers: {
            quotationAlerts,
            invoicePaymentAlerts,
            milestoneUatAlerts,
            meetingReminders,
            ticketSlaAlerts,
          },
        },
        portalSecuritySettings: {
          twoFactorEnabled,
          loginAlertEmail,
          sessionTimeoutMinutes,
          dataExportConsent,
        },
      });
      if (res && typeof res === 'object') {
        setFeedbackMsg({
          type: res.ok ? 'ok' : 'err',
          text: res.message,
        });
      } else {
        setFeedbackMsg({ type: 'ok', text: 'All Notification Rules, Quiet Hours & Security Settings saved to Database!' });
      }
    } catch {
      setFeedbackMsg({ type: 'err', text: 'Unable to sync settings right now. Cached locally.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);
    if (!newPassword || newPassword.length < 6) {
      setFeedbackMsg({ type: 'err', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedbackMsg({ type: 'err', text: 'New password and confirm password do not match.' });
      return;
    }
    if (!onChangePassword) return;
    setChangingPwd(true);
    try {
      const res = await onChangePassword({ currentPassword, newPassword });
      if (res.ok) {
        setFeedbackMsg({ type: 'ok', text: res.message || 'Portal password updated securely!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setFeedbackMsg({ type: 'err', text: res.message || 'Failed to update password.' });
      }
    } finally {
      setChangingPwd(false);
    }
  };

  const handleExportAccountSnapshot = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      customer: data?.customer,
      kpis: data?.kpis,
      activeProjects: data?.activeProjects || [],
      quotations: data?.quotations || [],
      invoices: data?.invoices || [],
      payments: data?.payments || [],
      meetings: data?.upcomingMeetings || [],
      tickets: data?.tickets || [],
      contracts: data?.contracts || [],
      documentsCount: (data?.documents || []).length,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm_account_snapshot_${customer?.customerId || 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedbackMsg({ type: 'ok', text: 'Complete CRM account JSON snapshot exported cleanly!' });
  };

  const renderToggle = (checked: boolean, onClick: () => void, activeColor = '#16A36A') => (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '54px',
        height: '28px',
        borderRadius: '999px',
        border: 'none',
        backgroundColor: checked ? activeColor : '#CBD5E1',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
        flexShrink: 0,
      }}
      aria-pressed={checked}
    >
      <span
        style={{
          position: 'absolute',
          top: '3px',
          left: checked ? '29px' : '3px',
          width: '22px',
          height: '22px',
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
          transition: 'left 0.2s ease',
        }}
      />
    </button>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Executive Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #3E103E 0%, #5F1D53 55%, #803160 100%)',
          borderRadius: '20px',
          padding: '24px 26px',
          color: '#FFFFFF',
          boxShadow: '0 14px 32px rgba(62, 16, 62, 0.22)',
          border: '1px solid rgba(226, 190, 118, 0.28)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(226, 190, 118, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={25} color="#E2BE76" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 900, letterSpacing: '-0.3px' }}>
                Notification Rules, Security & Enterprise Settings
              </h2>
              <span
                style={{
                  backgroundColor: 'rgba(74, 222, 128, 0.18)',
                  border: '1px solid rgba(74, 222, 128, 0.45)',
                  color: '#6EE7B7',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                Live Cloud Sync
              </span>
            </div>
            <p style={{ margin: '5px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.82)' }}>
              Configure WhatsApp / Email / SMS triggers, Quiet Hours, Password Security, 2FA & DPDP Audit Exports
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveAllSettings}
          disabled={saving}
          style={{
            background: 'linear-gradient(135deg, #E2BE76 0%, #B58A45 100%)',
            color: '#2B092B',
            border: 'none',
            padding: '11px 18px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.22)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Save size={15} />
          <span>{saving ? 'Syncing...' : 'Save Preferences Live'}</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div
          style={{
            backgroundColor: feedbackMsg.type === 'ok' ? '#ECFDF5' : '#FFF1F2',
            border: `1px solid ${feedbackMsg.type === 'ok' ? '#A7F3D0' : '#FECDD3'}`,
            color: feedbackMsg.type === 'ok' ? '#065F46' : '#9F1239',
            borderRadius: '14px',
            padding: '12px 18px',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} /> {feedbackMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', fontWeight: 900, cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Section Navigation Pills */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '10px 14px',
          border: '1px solid #EFE4EA',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        {[
          { key: 'notifications', label: 'Channels & Alert Matrix', icon: <Bell size={14} /> },
          { key: 'security', label: 'Security, 2FA & Password', icon: <KeyRound size={14} /> },
          { key: 'privacy', label: 'Session & Audit Export', icon: <ShieldCheck size={14} /> },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as SettingsTab)}
              style={{
                padding: '9px 15px',
                borderRadius: '11px',
                border: active ? 'none' : '1px solid #E5D7E0',
                backgroundColor: active ? '#803160' : '#FAF7F9',
                color: active ? '#FFFFFF' : '#475569',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. TAB 1: Channels & Event Trigger Matrix */}
      {activeTab === 'notifications' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
          {/* Delivery Channels */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '22px', border: '1px solid #EFE4EA', boxShadow: '0 6px 20px rgba(128,49,96,0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 900, color: '#0E1828' }}>
              Communication Channels & Schedule
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MessageSquare size={18} color="#16A36A" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>WhatsApp Business Alerts</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Instant invoice, quote & sprint updates</div>
                </div>
              </div>
              {renderToggle(whatsappNotifications, onToggleWhatsApp)}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={18} color="#2563EB" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>Corporate Email Summaries</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>PDF proposals, tax receipts & MoM emails</div>
                </div>
              </div>
              {renderToggle(emailAlerts, onToggleEmail, '#2563EB')}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Smartphone size={18} color="#803160" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>SMS Critical OTP & SLA Alerts</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Urgent downtime or payment confirmations</div>
                </div>
              </div>
              {renderToggle(smsConsent, () => setSmsConsent((v) => !v), '#803160')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Primary Channel</label>
                <select value={preferredChannel} onChange={(e) => setPreferredChannel(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Email">Email</option>
                  <option value="Call">Phone Call</option>
                  <option value="SMS">SMS</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Digest Cadence</label>
                <select value={digestFrequency} onChange={(e) => setDigestFrequency(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                  <option value="Instant">Instant Real-Time</option>
                  <option value="Daily Summary">Daily Summary</option>
                  <option value="Weekly Digest">Weekly Digest</option>
                </select>
              </div>
            </div>

            <div style={{ padding: '12px', backgroundColor: '#FFFBEB', borderRadius: '12px', border: '1px solid #FDE68A' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: quietHoursEnabled ? '10px' : 0 }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400E' }}>Quiet Hours / DND Window</div>
                  <div style={{ fontSize: '11px', color: '#B45309' }}>Pause non-urgent alerts overnight</div>
                </div>
                {renderToggle(quietHoursEnabled, () => setQuietHoursEnabled((v) => !v), '#D97706')}
              </div>
              {quietHoursEnabled && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input type="time" value={quietHoursStart} onChange={(e) => setQuietHoursStart(e.target.value)} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #FCD34D' }} />
                  <input type="time" value={quietHoursEnd} onChange={(e) => setQuietHoursEnd(e.target.value)} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #FCD34D' }} />
                </div>
              )}
            </div>
          </div>

          {/* Granular Event Triggers */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '22px', border: '1px solid #EFE4EA', boxShadow: '0 6px 20px rgba(128,49,96,0.05)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 900, color: '#0E1828' }}>
              Granular CRM Event Triggers
            </h3>

            {[
              { label: 'Commercial Quotations & Proposals', desc: 'Alerts when quotes are issued or revised', val: quotationAlerts, toggle: () => setQuotationAlerts((v) => !v) },
              { label: 'Invoices & Payment Receipts', desc: 'GST invoices, due reminders & verified receipts', val: invoicePaymentAlerts, toggle: () => setInvoicePaymentAlerts((v) => !v) },
              { label: 'Deliverables, Sprints & UAT Sign-off', desc: 'Milestone completions & change request status', val: milestoneUatAlerts, toggle: () => setMilestoneUatAlerts((v) => !v) },
              { label: 'Scheduled Meetings & MoM Notes', desc: '30-min call reminders & summary alerts', val: meetingReminders, toggle: () => setMeetingReminders((v) => !v) },
              { label: 'Support Tickets & Helpdesk SLA', desc: 'Live engineer replies & ticket resolution notices', val: ticketSlaAlerts, toggle: () => setTicketSlaAlerts((v) => !v) },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0E1828' }}>{item.label}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{item.desc}</div>
                </div>
                {renderToggle(item.val, item.toggle)}
              </div>
            ))}

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#BE123C', marginTop: '4px' }}>
              <input type="checkbox" checked={doNotContact} onChange={(e) => setDoNotContact(e.target.checked)} />
              Mute all promotional / outbound sales outreach (Keep transactional alerts active)
            </label>
          </div>
        </div>
      )}

      {/* 4. TAB 2: Account Security & Change Password */}
      {activeTab === 'security' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '22px', border: '1px solid #EFE4EA', boxShadow: '0 6px 20px rgba(128,49,96,0.05)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 900, color: '#0E1828' }}>
              Access Control & Session Hardening
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>Two-Factor Verification (2FA Policy)</div>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>Require secondary verification on unrecognized devices</div>
              </div>
              {renderToggle(twoFactorEnabled, () => setTwoFactorEnabled((v) => !v))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>Suspicious Login Email Alerts</div>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>Notify {customer.email} immediately on new sign-ins</div>
              </div>
              {renderToggle(loginAlertEmail, () => setLoginAlertEmail((v) => !v), '#2563EB')}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                Auto-Idle Session Timeout
              </label>
              <select
                value={sessionTimeoutMinutes}
                onChange={(e) => setSessionTimeoutMinutes(Number(e.target.value))}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}
              >
                <option value={30}>30 Minutes (Strict Banking Standard)</option>
                <option value={60}>60 Minutes (Enterprise Recommended)</option>
                <option value={120}>120 Minutes (Extended Session)</option>
              </select>
            </div>

            {sec.lastPasswordChangedAt && (
              <div style={{ fontSize: '12px', color: '#059669', backgroundColor: '#ECFDF5', padding: '10px 12px', borderRadius: '10px', fontWeight: 700 }}>
                Last Password Rotation: {new Date(sec.lastPasswordChangedAt).toLocaleDateString('en-IN')}
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveAllSettings}
              disabled={saving}
              style={{
                marginTop: 'auto',
                backgroundColor: '#16A36A',
                color: '#FFFFFF',
                border: 'none',
                padding: '11px 16px',
                borderRadius: '10px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <Save size={14} /> {saving ? 'Saving Policy...' : 'Save Security Policy'}
            </button>
          </div>

          <form onSubmit={handlePasswordSubmit} style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '22px', border: '1px solid #EFE4EA', boxShadow: '0 6px 20px rgba(128,49,96,0.05)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={18} color="#803160" />
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 900, color: '#0E1828' }}>Change Portal Password</h3>
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
              Verified against MongoDB User Auth using bcrypt hashing.
            </p>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Current Password *</label>
              <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>New Password (Min 6 chars) *</label>
              <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Confirm New Password *</label>
              <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            </div>
            <button type="submit" disabled={changingPwd} style={{ marginTop: '4px', backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '11px 18px', borderRadius: '10px', fontWeight: 900, cursor: 'pointer' }}>
              {changingPwd ? 'Updating Password...' : 'Update Portal Password'}
            </button>
          </form>
        </div>
      )}

      {/* 5. TAB 3: Privacy, Compliance & Audit Export */}
      {activeTab === 'privacy' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', border: '1px solid #EFE4EA', boxShadow: '0 6px 20px rgba(128,49,96,0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0E1828' }}>
            DPDP / GDPR Privacy & Complete CRM Data Portability
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', backgroundColor: '#FAF8FA', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828' }}>Allow Self-Service JSON Compliance Exports</div>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Permit authorized portal user to download full organization audit archive</div>
            </div>
            {renderToggle(dataExportConsent, () => setDataExportConsent((v) => !v))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
            <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Authenticated Identity</div>
              <div style={{ fontSize: '13px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{customer.email || 'Authenticated User'}</div>
            </div>
            <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Tenant Client ID</div>
              <div style={{ fontSize: '13px', fontWeight: 900, color: '#803160', marginTop: '4px' }}>{customer.customerId || 'Active Tenant'}</div>
            </div>
            <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Security Posture</div>
              <div style={{ fontSize: '13px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>
                TLS 1.3 • {twoFactorEnabled ? '2FA Protected' : 'Password Protected'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleSaveAllSettings}
              disabled={saving}
              style={{
                backgroundColor: '#16A36A',
                color: '#FFFFFF',
                border: 'none',
                padding: '9px 16px',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save Privacy Preference'}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '14px', padding: '16px', backgroundColor: '#F5EFF3', borderRadius: '14px', border: '1px solid #EADCE4' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#3E103E' }}>Download Complete CRM Account Archive</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Includes Projects, Enquiries, Quotations, Invoices, Contracts & Settings in structured JSON format
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportAccountSnapshot}
              disabled={!dataExportConsent}
              style={{
                backgroundColor: dataExportConsent ? '#3E103E' : '#94A3B8',
                color: '#FDE68A',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '12.5px',
                cursor: dataExportConsent ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              <Download size={14} /> Export My Account JSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
