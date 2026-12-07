import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  ArrowUpRight,
  Sparkles,
  Layers,
  Award
} from 'lucide-react';

interface MetricCardsGridProps {
  totalDealValue: number;
  totalPaidAmount: number;
  pendingAmount: number;
  healthStatus: string;
  engagementScore?: number;
  activeProjectsCount: number;
}

export const MetricCardsGrid: React.FC<MetricCardsGridProps> = ({
  totalDealValue,
  totalPaidAmount,
  pendingAmount,
  healthStatus,
  engagementScore = 95,
  activeProjectsCount,
}) => {
  const collectionPercentage = totalDealValue > 0 
    ? Math.min(100, Math.round((totalPaidAmount / totalDealValue) * 100))
    : 70;

  return (
    <div className="overview-kpi-grid">
      {/* 1. Total Deal Portfolio - Sapphire Wine Gradient */}
      <div 
        className="dashboard-animate-card overview-kpi-card"
        style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFC 100%)',
          borderRadius: '18px',
          padding: '20px 22px',
          border: '1px solid #E2E8F0',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
          animationDelay: '0ms',
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #2563EB 0%, #60A5FA 100%)'
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Total Contract Value
          </span>
          <div className="overview-kpi-icon" style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
            border: '1px solid #BFDBFE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1D4ED8'
          }}>
            <Layers size={18} />
          </div>
        </div>

        <div style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.5px', margin: '4px 0 10px' }}>
          ₹{totalDealValue.toLocaleString('en-IN')}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Sparkles size={13} /> {activeProjectsCount} Active Contracts
          </span>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, backgroundColor: '#F1F5F9', padding: '2px 8px', borderRadius: '6px' }}>
            All-Time
          </span>
        </div>
      </div>

      {/* 2. Total Paid / Settled - Radiant Emerald */}
      <div 
        className="dashboard-animate-card overview-kpi-card"
        style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
          borderRadius: '18px',
          padding: '20px 22px',
          border: '1px solid #DCFCE7',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(22, 163, 106, 0.05)',
          animationDelay: '80ms',
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #16A36A 0%, #34D399 100%)'
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Verified Received
          </span>
          <div className="overview-kpi-icon" style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
            border: '1px solid #A7F3D0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#059669'
          }}>
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 900, color: '#065F46', letterSpacing: '-0.5px', margin: '4px 0 10px' }}>
          ₹{totalPaidAmount.toLocaleString('en-IN')}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
          <span style={{ fontSize: '12px', color: '#059669', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ArrowUpRight size={14} /> {collectionPercentage}% Realized
          </span>
          <span style={{ fontSize: '11px', color: '#065F46', fontWeight: 700, backgroundColor: '#D1FAE5', padding: '2px 8px', borderRadius: '6px' }}>
            Cleared
          </span>
        </div>
      </div>

      {/* 3. Pending Balance - Warm Balaji Gold */}
      <div 
        className="dashboard-animate-card overview-kpi-card"
        style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FFFDF8 100%)',
          borderRadius: '18px',
          padding: '20px 22px',
          border: '1px solid #FDF2E2',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(181, 138, 69, 0.05)',
          animationDelay: '160ms',
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #B58A45 0%, #E2BE76 100%)'
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Pending Balance
          </span>
          <div className="overview-kpi-icon" style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #FAF5EA 0%, #F5E8CD 100%)',
            border: '1px solid #E8D5B0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#B58A45'
          }}>
            <Clock size={18} />
          </div>
        </div>

        <div style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 900, color: '#92400E', letterSpacing: '-0.5px', margin: '4px 0 10px' }}>
          ₹{pendingAmount.toLocaleString('en-IN')}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
          <span style={{ fontSize: '12px', color: '#B58A45', fontWeight: 800 }}>
            Next Sprint Inflow
          </span>
          <span style={{ fontSize: '11px', color: '#92400E', fontWeight: 700, backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: '6px' }}>
            Milestones
          </span>
        </div>
      </div>

      {/* 4. Relationship Health & CSAT - Deep Executive Wine */}
      <div 
        className="dashboard-animate-card overview-kpi-card"
        style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FAF2F7 100%)',
          borderRadius: '18px',
          padding: '20px 22px',
          border: '1px solid #F2E3EE',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(128, 49, 96, 0.06)',
          animationDelay: '240ms',
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #803160 0%, #B58A45 100%)'
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Engagement Status
          </span>
          <div className="overview-kpi-icon" style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #FAF2F7 0%, #F5DFEE 100%)',
            border: '1px solid #E8CDDE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#803160'
          }}>
            <Award size={18} />
          </div>
        </div>

        <div style={{ fontSize: 'clamp(20px, 2vw, 26px)', fontWeight: 900, color: '#5B1E43', letterSpacing: '-0.5px', margin: '4px 0 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>{healthStatus || 'Tier 1 Prime'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
          <span style={{ fontSize: '12px', color: '#803160', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
            ★ CSAT: {engagementScore}/100
          </span>
          <span style={{ fontSize: '11px', color: '#065F46', fontWeight: 800, backgroundColor: '#D1FAE5', padding: '2px 8px', borderRadius: '6px' }}>
            Top 5%
          </span>
        </div>
      </div>
    </div>
  );
};
