import React, { useState } from 'react';
import {
  Bell,
  FileText,
  Headphones,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface TopbarProps {
  customerName: string;
  companyName: string;
  status: string;
  activeTitle: string;
  subTitle?: string;
  openTicketsCount: number;
  quotationsCount: number;
  onLogout: () => void;
  onOpenSupport: () => void;
  onOpenMobileMenu?: () => void;
  onOpenProfile?: () => void;
  onOpenQuotes?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  customerName,
  companyName,
  status,
  activeTitle,
  subTitle,
  openTicketsCount,
  quotationsCount,
  onLogout,
  onOpenSupport,
  onOpenMobileMenu,
  onOpenProfile,
  onOpenQuotes,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);

  const safeCompany = companyName && companyName !== 'Na' ? companyName : 'Enterprise Workspace';
  const userInitials = (customerName || safeCompany || 'CU').slice(0, 2).toUpperCase();
  const totalAlerts = (openTicketsCount || 0) + (quotationsCount || 0);

  return (
    <header className="topbar-executive-header">
      {/* Left: Responsive Hamburger + Animated Page Title & Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
        {onOpenMobileMenu && (
          <button
            type="button"
            className="mobile-only-menu-btn"
            onClick={onOpenMobileMenu}
            title="Open Navigation Menu"
            aria-label="Open Navigation Menu"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="topbar-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className="topbar-title-text">{activeTitle}</span>
            <span
              className="topbar-portal-badge gold-badge-glow"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10.5px',
                fontWeight: 900,
                background: 'rgba(226, 190, 118, 0.2)',
                border: '1px solid rgba(253, 230, 138, 0.5)',
                color: '#FDE68A',
                padding: '2px 9px',
                borderRadius: '999px',
                flexShrink: 0,
              }}
            >
              <Sparkles size={10} /> Portal Live
            </span>
          </div>
          {subTitle && <p className="topbar-subtitle-text">{subTitle}</p>}
        </div>
      </div>

      {/* Right: Responsive Animated Action Controls */}
      <div className="topbar-actions-group">
        {/* Multi-Tenant Security Seal */}
        <div className="topbar-ssl-pill web-hide-tablet" title="TLS Encrypted Multi-Tenant Session">
          <span
            className="pulse-status-dot"
            style={{ backgroundColor: '#4ADE80', marginRight: 0 }}
          />
          <ShieldCheck size={13} color="#4ADE80" />
          <span>256-Bit SSL</span>
        </div>

        {/* Help Desk Quick Action */}
        <button
          type="button"
          onClick={onOpenSupport}
          className="topbar-help-btn"
          title="Open Support Ticket Desk"
        >
          <Headphones size={14} color="#3E103E" />
          <span className="topbar-btn-label-sm">Help Desk</span>
        </button>

        {/* Interactive Notification Center */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="topbar-bell-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            title="Live Alerts & Notifications"
            aria-label="Notifications"
          >
            <Bell size={16} />
            {totalAlerts > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  minWidth: '17px',
                  height: '17px',
                  padding: '0 4px',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  borderRadius: '999px',
                  border: '2px solid #3E103E',
                  fontSize: '9.5px',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {totalAlerts > 9 ? '9+' : totalAlerts}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="topbar-dropdown-popover">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #F1E6ED',
                  paddingBottom: '8px',
                  marginBottom: '10px',
                }}
              >
                <span style={{ fontSize: '12.5px', fontWeight: 900, color: '#3E103E' }}>
                  Live Portal Alerts
                </span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 900,
                    color: '#64748B',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onOpenSupport();
                  }}
                  style={{
                    textAlign: 'left',
                    backgroundColor: '#FAF5F8',
                    border: '1px solid #EADCE4',
                    borderRadius: '10px',
                    padding: '9px 11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                  }}
                >
                  <Headphones size={15} color="#803160" />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0E1828' }}>
                      {openTicketsCount} Active Support / Enquiries
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Click to open Live Helpdesk</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (onOpenQuotes) onOpenQuotes();
                  }}
                  style={{
                    textAlign: 'left',
                    backgroundColor: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    borderRadius: '10px',
                    padding: '9px 11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                  }}
                >
                  <FileText size={15} color="#B45309" />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0E1828' }}>
                      {quotationsCount} Commercial Quotations
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Review & e-sign proposals</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Customer Identity Pill (Clickable to Company Profile) */}
        <button
          type="button"
          className="topbar-profile-chip"
          onClick={() => {
            if (onOpenProfile) onOpenProfile();
          }}
          title={`${customerName} • ${safeCompany}`}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #803160 0%, #B58A45 100%)',
              border: '2px solid #FDE68A',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.22)',
              flexShrink: 0,
            }}
          >
            {userInitials}
          </div>
          <div className="web-hide-tablet" style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#FFFFFF' }}>
                {customerName}
              </span>
              <span
                style={{
                  backgroundColor: '#FEF3C7',
                  color: '#92400E',
                  fontSize: '9px',
                  fontWeight: 900,
                  padding: '1px 6px',
                  borderRadius: '999px',
                }}
              >
                {status}
              </span>
            </div>
            <span style={{ fontSize: '10.5px', color: 'rgba(245, 224, 238, 0.85)' }}>
              {safeCompany}
            </span>
          </div>
        </button>

        {/* Sign Out */}
        <button
          type="button"
          onClick={onLogout}
          className="topbar-exit-btn"
          title="Sign Out from Portal"
        >
          <LogOut size={13} />
          <span className="topbar-btn-label-sm">Exit</span>
        </button>
      </div>

      {/* Animated Metallic Gold Bottom Border Trim */}
      <div className="topbar-gold-trim" />
    </header>
  );
};
