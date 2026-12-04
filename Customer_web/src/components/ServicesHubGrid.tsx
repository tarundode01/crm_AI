import React from 'react';
import { RealIcon } from './RealIcon';

interface ServicesHubGridProps {
  quotationsCount: number;
  meetingsCount: number;
  documentsCount: number;
  contractsCount: number;
  openTicketsCount: number;
  onSelectService: (service: any) => void;
}

export const ServicesHubGrid: React.FC<ServicesHubGridProps> = ({
  quotationsCount,
  meetingsCount,
  documentsCount,
  contractsCount,
  openTicketsCount,
  onSelectService,
}) => {
  const services = [
    { id: 'quotes', title: 'Quotations', sub: `${quotationsCount} Proposals`, icon: 'quotes', bg: '#FFFBEB' },
    { id: 'meetings', title: 'Meetings', sub: `${meetingsCount} Scheduled`, icon: 'meetings', bg: '#EFF6FF' },
    { id: 'documents', title: 'Documents', sub: `${documentsCount} Files`, icon: 'documents', bg: '#ECFDF5' },
    { id: 'contracts', title: 'Contracts', sub: `${contractsCount} Active`, icon: 'contracts', bg: '#F5F3FF' },
    { id: 'feedback', title: 'Reviews', sub: 'Rate CSAT', icon: 'feedback', bg: '#FFFBEB' },
    { id: 'tickets', title: 'Support Tickets', sub: `${openTicketsCount} Active`, icon: 'support', bg: '#FFF1F2' },
    { id: 'settings', title: 'Settings', sub: 'Alerts & Security', icon: 'settings', bg: '#EEF2FF' },
  ];

  return (
    <div>
      <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0E1828', marginBottom: '4px' }}>
        All Customer Services & Utilities
      </h2>
      <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748B' }}>
        Explore every enterprise module, document archive, and support ticket desk.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '16px'
      }}>
        {services.map(srv => (
          <div
            key={srv.id}
            onClick={() => onSelectService(srv.id)}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px 20px',
              border: '1px solid #F2EAEF',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(128,49,96,0.04)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(128,49,96,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px rgba(128,49,96,0.04)';
            }}
          >
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '18px',
              backgroundColor: srv.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px'
            }}>
              <RealIcon name={srv.icon} size={28} />
            </div>
            <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0E1828' }}>
              {srv.title}
            </h4>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginTop: '4px' }}>
              {srv.sub}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
