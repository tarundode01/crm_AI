import React from 'react';
import { Bell, LogOut } from 'lucide-react';
import { RealIcon } from './RealIcon';

interface HeaderProps {
  customerName: string;
  companyName: string;
  status: string;
  activeTab: string;
  subScreen: string;
  openTicketsCount: number;
  quotationsCount: number;
  onTabChange: (tab: any) => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  customerName,
  companyName,
  status,
  activeTab,
  subScreen,
  openTicketsCount,
  quotationsCount,
  onTabChange,
  onLogout,
}) => {
  const userInitials = (customerName || 'CU').slice(0, 2).toUpperCase();

  const navTabs = [
    { id: 'home', label: 'Home Dashboard', icon: 'home' },
    { id: 'projects', label: 'Projects & Sprints', icon: 'projects' },
    { id: 'services', label: 'All Services Hub', icon: 'services' },
    { id: 'billing', label: 'Billing & Invoices', icon: 'billing' },
    { id: 'profile', label: 'Company Profile', icon: 'profile' },
  ];

  return (
    <header style={{
      backgroundColor: '#3E103E',
      borderBottom: '2.5px solid #B58A45',
      boxShadow: '0 4px 16px rgba(181, 138, 69, 0.25)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Customer Identity Avatar & Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '23px',
            backgroundColor: '#803160',
            border: '2px solid #D49BBF',
            color: '#FFFFFF',
            fontWeight: 900,
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
          }}>
            {userInitials}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '17px', fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.3px' }}>
                {customerName.toUpperCase()}
              </span>
              <span style={{
                backgroundColor: '#FAF5EA',
                border: '1px solid #E8D5B0',
                color: '#B58A45',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 800
              }}>
                ★ {status}
              </span>
            </div>
            <span style={{ fontSize: '12px', color: '#EAD7E5', fontWeight: 500 }}>
              {companyName}
            </span>
          </div>
        </div>

        {/* Right Header Navigation & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => alert(`You have ${openTicketsCount} active support tickets and ${quotationsCount} quotes.`)}
            style={{
              backgroundColor: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#FFFFFF'
            }}
            title="Notifications"
          >
            <Bell size={18} />
          </button>

          <button
            type="button"
            onClick={onLogout}
            style={{
              backgroundColor: '#E11D48',
              border: 'none',
              color: '#FFFFFF',
              borderRadius: '20px',
              padding: '8px 16px',
              fontWeight: 800,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(225, 29, 72, 0.4)'
            }}
          >
            <LogOut size={15} /> Exit
          </button>
        </div>
      </div>

      {/* Sub-Nav Tabs */}
      <div style={{
        backgroundColor: '#2F082F',
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 20px',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto'
        }}>
          {navTabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              style={{
                padding: '12px 18px',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id && subScreen === 'none' ? '3px solid #B58A45' : '3px solid transparent',
                color: activeTab === tab.id && subScreen === 'none' ? '#FFFFFF' : '#D1B4C9',
                fontWeight: activeTab === tab.id && subScreen === 'none' ? 800 : 600,
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
            >
              <RealIcon name={tab.icon} size={17} focused={activeTab === tab.id && subScreen === 'none'} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
