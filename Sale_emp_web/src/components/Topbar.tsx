import React, { useState } from 'react';
import { Bell, LogOut, Menu, Search, Sparkles } from 'lucide-react';
import type { AvailabilityStatus, SalesEmployeeProfile, SalesNavSection } from '../types/sales';

interface TopbarProps {
  employee: SalesEmployeeProfile;
  activeTitle: string;
  unreadNotifsCount: number;
  globalSearch: string;
  onChangeGlobalSearch: (q: string) => void;
  onChangeAvailability: (status: AvailabilityStatus) => void;
  onSelectSection: (sec: SalesNavSection) => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

const AVAIL_COLORS: Record<AvailabilityStatus, { bg: string; color: string; dot: string }> = {
  Available: { bg: 'rgba(16, 185, 129, 0.2)', color: '#6EE7B7', dot: '#34D399' },
  Busy: { bg: 'rgba(245, 158, 11, 0.22)', color: '#FDE68A', dot: '#FBBF24' },
  'On Leave': { bg: 'rgba(225, 29, 72, 0.22)', color: '#FDA4AF', dot: '#FB7185' },
  Offline: { bg: 'rgba(148, 163, 184, 0.22)', color: '#CBD5E1', dot: '#94A3B8' },
};

export const Topbar: React.FC<TopbarProps> = ({
  employee,
  activeTitle,
  unreadNotifsCount,
  globalSearch,
  onChangeGlobalSearch,
  onChangeAvailability,
  onSelectSection,
  onOpenMobileMenu,
  onLogout,
}) => {
  const [availOpen, setAvailOpen] = useState(false);
  const availStyle = AVAIL_COLORS[employee.availabilityStatus || 'Available'];
  const initials = (employee.name || 'SE').slice(0, 2).toUpperCase();

  return (
    <header className="sales-topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
        <button
          type="button"
          className="sales-mobile-menu-btn"
          title="Toggle Sidebar"
          aria-label="Toggle Sidebar"
          onClick={onOpenMobileMenu}
          style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(226,190,118,0.4)', borderRadius: '9px', padding: '7px', color: '#FFFFFF', cursor: 'pointer' }}
        >
          <Menu size={19} />
        </button>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '17px', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeTitle}
            </span>
            <span
              className="sales-hide-xs"
              style={{
                backgroundColor: 'rgba(226, 190, 118, 0.2)',
                border: '1px solid rgba(253, 230, 138, 0.5)',
                color: '#FDE68A',
                fontSize: '10.5px',
                fontWeight: 800,
                padding: '2px 9px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Sparkles size={10} /> {employee.employeeId}
            </span>
          </div>
          <div className="sales-hide-xs" style={{ fontSize: '11px', color: 'rgba(245, 224, 238, 0.85)' }}>
            {employee.designation} • {employee.department}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {/* Global Search */}
        <div
          className="sales-hide-xs"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '999px',
            padding: '5px 12px',
            width: '210px',
          }}
        >
          <Search size={13} color="#FDE68A" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onChangeGlobalSearch(e.target.value)}
            placeholder="Global search leads, deals..."
            style={{ background: 'transparent', border: 'none', outline: 'none', color: '#FFFFFF', fontSize: '11.5px', width: '100%' }}
          />
        </div>

        {/* Work Availability Switcher */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setAvailOpen((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: availStyle.bg,
              border: `1px solid ${availStyle.color}`,
              color: availStyle.color,
              padding: '5px 11px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <span className="sales-pulse-dot" style={{ backgroundColor: availStyle.dot }} />
            <span>{employee.availabilityStatus || 'Available'}</span>
          </button>

          {availOpen && (
            <div
              style={{
                position: 'absolute',
                top: '38px',
                right: 0,
                backgroundColor: '#FFFFFF',
                color: '#0E1828',
                borderRadius: '12px',
                border: '1px solid #EADCE4',
                boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
                padding: '6px',
                width: '150px',
                zIndex: 90,
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              {(['Available', 'Busy', 'On Leave', 'Offline'] as AvailabilityStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    onChangeAvailability(st);
                    setAvailOpen(false);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: employee.availabilityStatus === st ? '#FAF2F7' : 'transparent',
                    color: employee.availabilityStatus === st ? '#803160' : '#334155',
                    fontWeight: 800,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <button
          type="button"
          onClick={() => onSelectSection('notifications')}
          style={{
            position: 'relative',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.24)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Bell size={16} />
          {unreadNotifsCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-3px',
                minWidth: '17px',
                height: '17px',
                borderRadius: '999px',
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                border: '2px solid #3E103E',
                fontSize: '9.5px',
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {unreadNotifsCount}
            </span>
          )}
        </button>

        {/* Profile Pill */}
        <button
          type="button"
          onClick={() => onSelectSection('profile')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(255,255,255,0.09)',
            border: '1px solid rgba(226,190,118,0.35)',
            borderRadius: '999px',
            padding: '3px 10px 3px 4px',
            color: '#FFFFFF',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #803160 0%, #B58A45 100%)',
              border: '1.5px solid #FDE68A',
              fontSize: '11.5px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {initials}
          </div>
          <span className="sales-hide-xs" style={{ fontSize: '12px', fontWeight: 800 }}>
            {employee.name}
          </span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          style={{
            backgroundColor: '#E11D48',
            border: 'none',
            borderRadius: '9px',
            padding: '7px 11px',
            color: '#FFFFFF',
            fontSize: '11.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <LogOut size={13} />
          <span className="sales-hide-xs">Exit</span>
        </button>
      </div>

      <div className="sales-gold-trim" />
    </header>
  );
};
