import React from 'react';
import { RealIcon } from './RealIcon';
import { MessageSquarePlus, ChevronRight } from 'lucide-react';

interface QuickAccessRowProps {
  upcomingMeeting?: {
    date: string;
    startTime: string;
  };
  documentsCount: number;
  openTicketsCount?: number;
  onOpenMeetings: () => void;
  onOpenDocuments: () => void;
  onOpenEnquiry?: () => void;
}

export const QuickAccessRow: React.FC<QuickAccessRowProps> = ({
  upcomingMeeting,
  documentsCount,
  openTicketsCount = 0,
  onOpenMeetings,
  onOpenDocuments,
  onOpenEnquiry,
}) => {
  return (
    <div className="overview-quick-grid">
      {/* 1. Quick Enquiry Trigger Widget (Primary Customer Action) */}
      <div
        onClick={onOpenEnquiry}
        className="dashboard-animate-card overview-quick-card"
        style={{
          background: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)',
          border: '1px solid #FECDD3',
          borderRadius: '16px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(225, 29, 72, 0.08)',
          animationDelay: '100ms',
        }}
      >
        <div className="quick-icon-box" style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #FECDD3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#E11D48',
          boxShadow: '0 2px 8px rgba(225, 29, 72, 0.12)',
          flexShrink: 0,
        }}>
          <MessageSquarePlus size={22} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <span style={{ fontSize: '14px', fontWeight: 900, color: '#9F1239' }}>Submit New Enquiry</span>
            <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#E11D48', color: '#FFFFFF', padding: '2px 8px', borderRadius: '10px', flexShrink: 0 }}>
              {openTicketsCount > 0 ? `${openTicketsCount} Active` : 'Instant'}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: '#BE123C', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Direct Account Manager Lead</span>
            <ChevronRight size={14} className="quick-arrow" />
          </div>
        </div>
      </div>

      {/* 2. Next Sync Meeting */}
      <div
        onClick={onOpenMeetings}
        className="dashboard-animate-card overview-quick-card"
        style={{
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
          border: '1px solid #BFDBFE',
          borderRadius: '16px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(37, 99, 235, 0.06)',
          animationDelay: '180ms',
        }}
      >
        <div className="quick-icon-box" style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #BFDBFE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(37, 99, 235, 0.12)',
          flexShrink: 0,
        }}>
          <RealIcon name="meetings" size={24} color="#2563EB" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: 900, color: '#1E3A8A' }}>Next Sync Call</div>
          <div style={{ fontSize: '12px', color: '#2563EB', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{upcomingMeeting?.date || 'Dec 05'} at {upcomingMeeting?.startTime || '03:30 PM'}</span>
            <ChevronRight size={14} className="quick-arrow" />
          </div>
        </div>
      </div>

      {/* 3. Verified Document Vault */}
      <div
        onClick={onOpenDocuments}
        className="dashboard-animate-card overview-quick-card"
        style={{
          background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
          border: '1px solid #A7F3D0',
          borderRadius: '16px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(22, 163, 106, 0.06)',
          animationDelay: '260ms',
        }}
      >
        <div className="quick-icon-box" style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #A7F3D0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(22, 163, 106, 0.12)',
          flexShrink: 0,
        }}>
          <RealIcon name="documents" size={24} color="#16A36A" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: 900, color: '#065F46' }}>Document Repository</div>
          <div style={{ fontSize: '12px', color: '#059669', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{documentsCount} Verified Deliverables</span>
            <ChevronRight size={14} className="quick-arrow" />
          </div>
        </div>
      </div>
    </div>
  );
};