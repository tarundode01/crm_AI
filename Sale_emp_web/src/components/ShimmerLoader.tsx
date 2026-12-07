import React from 'react';
import type { SalesNavSection } from '../types/sales';

interface PageSectionSkeletonProps {
  section?: SalesNavSection;
}

export const PageSectionSkeleton: React.FC<PageSectionSkeletonProps> = ({ section = 'dashboard' }) => {
  if (section === 'inbox') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="sales-header-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <div className="sales-shimmer" style={{ height: '22px', width: '240px' }} />
            <div className="sales-shimmer" style={{ height: '13px', width: '65%', maxWidth: '420px' }} />
          </div>
          <div className="sales-shimmer" style={{ height: '36px', width: '130px', borderRadius: '12px' }} />
        </div>
        <div className="sales-inbox-grid">
          <div className="sales-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="sales-shimmer" style={{ height: '36px', width: '100%' }} />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="sales-shimmer" style={{ height: '64px', width: '100%' }} />
            ))}
          </div>
          <div className="sales-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '460px' }}>
            <div className="sales-shimmer" style={{ height: '48px', width: '100%' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px 0' }}>
              <div className="sales-shimmer" style={{ height: '54px', width: '68%' }} />
              <div className="sales-shimmer" style={{ height: '54px', width: '60%', alignSelf: 'flex-end' }} />
              <div className="sales-shimmer" style={{ height: '46px', width: '72%' }} />
            </div>
            <div className="sales-shimmer" style={{ height: '66px', width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (section === 'deals') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="sales-header-card">
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="sales-shimmer" style={{ height: '44px', width: '140px' }} />
            <div className="sales-shimmer" style={{ height: '44px', width: '140px' }} />
            <div className="sales-shimmer" style={{ height: '44px', width: '140px' }} />
          </div>
          <div className="sales-shimmer" style={{ height: '38px', width: '180px' }} />
        </div>
        <div className="sales-kanban-row">
          {[1, 2, 3, 4].map((col) => (
            <div key={col} className="sales-card" style={{ width: '286px', flexShrink: 0, padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="sales-shimmer" style={{ height: '24px', width: '70%' }} />
              <div className="sales-shimmer" style={{ height: '108px', width: '100%' }} />
              <div className="sales-shimmer" style={{ height: '108px', width: '100%' }} />
              <div className="sales-shimmer" style={{ height: '90px', width: '100%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section !== 'dashboard') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="sales-header-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <div className="sales-shimmer" style={{ height: '22px', width: '220px' }} />
            <div className="sales-shimmer" style={{ height: '13px', width: '60%', maxWidth: '380px' }} />
          </div>
          <div className="sales-shimmer" style={{ height: '38px', width: '145px', borderRadius: '12px' }} />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="sales-shimmer" style={{ height: '32px', width: '92px', borderRadius: '999px' }} />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="sales-card" style={{ padding: '18px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 240px' }}>
                <div className="sales-shimmer" style={{ height: '14px', width: '42%' }} />
                <div className="sales-shimmer" style={{ height: '18px', width: '75%' }} />
                <div className="sales-shimmer" style={{ height: '12px', width: '55%' }} />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="sales-shimmer" style={{ height: '34px', width: '88px' }} />
                <div className="sales-shimmer" style={{ height: '34px', width: '104px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Hero Banner Shimmer */}
      <div
        style={{
          background: 'linear-gradient(125deg, #2b072b 0%, #4e1647 55%, #803160 100%)',
          borderRadius: '22px',
          padding: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 280px' }}>
          <div className="sales-shimmer-dark" style={{ height: '26px', width: '260px' }} />
          <div className="sales-shimmer-dark" style={{ height: '14px', width: '75%', maxWidth: '420px' }} />
          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            <div className="sales-shimmer-dark" style={{ height: '36px', width: '140px', borderRadius: '11px' }} />
            <div className="sales-shimmer-dark" style={{ height: '36px', width: '140px', borderRadius: '11px' }} />
          </div>
        </div>
        <div className="sales-shimmer-dark" style={{ height: '90px', width: '240px', borderRadius: '16px' }} />
      </div>

      {/* 4 Hero KPI Sparkline Shimmers */}
      <div className="sales-hero-4">
        {[1, 2, 3, 4].map((c) => (
          <div key={c} className="sales-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="sales-shimmer" style={{ height: '12px', width: '110px' }} />
              <div className="sales-shimmer" style={{ height: '30px', width: '30px', borderRadius: '9px' }} />
            </div>
            <div className="sales-shimmer" style={{ height: '28px', width: '58%' }} />
            <div className="sales-shimmer" style={{ height: '13px', width: '85%' }} />
          </div>
        ))}
      </div>

      {/* Charts Row Shimmer */}
      <div className="sales-charts-grid">
        <div className="sales-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="sales-shimmer" style={{ height: '20px', width: '210px' }} />
            <div className="sales-shimmer" style={{ height: '24px', width: '90px', borderRadius: '999px' }} />
          </div>
          <div className="sales-shimmer" style={{ height: '220px', width: '100%', borderRadius: '16px' }} />
        </div>
        <div className="sales-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="sales-shimmer" style={{ height: '20px', width: '180px' }} />
          <div className="sales-shimmer" style={{ height: '104px', width: '100%', borderRadius: '14px' }} />
          <div className="sales-shimmer" style={{ height: '94px', width: '100%', borderRadius: '14px' }} />
        </div>
      </div>

      {/* 20-KPI Grid Shimmer */}
      <div className="sales-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="sales-shimmer" style={{ height: '20px', width: '240px' }} />
        <div className="sales-kpi-grid-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => (
            <div key={k} className="sales-shimmer" style={{ height: '64px', width: '100%', borderRadius: '14px' }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const WorkspaceFullSkeleton: React.FC = () => {
  return (
    <div className="sales-shell">
      {/* Desktop Sidebar Shimmer */}
      <div
        className="sales-desktop-sidebar"
        style={{
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #EFE4EA',
          padding: '16px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div className="sales-shimmer" style={{ height: '38px', width: '100%' }} />
        <div className="sales-shimmer" style={{ height: '34px', width: '100%' }} />
        <div className="sales-shimmer" style={{ height: '38px', width: '100%' }} />
        <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="sales-shimmer" style={{ height: '36px', width: '100%' }} />
          ))}
        </div>
        <div className="sales-shimmer" style={{ height: '36px', width: '100%' }} />
      </div>

      {/* Topbar + Body Shimmer */}
      <div className="sales-main-area">
        <div className="sales-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="sales-shimmer-dark" style={{ width: '34px', height: '34px' }} />
            <div className="sales-shimmer-dark" style={{ width: '210px', height: '22px' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="sales-shimmer-dark sales-hide-xs" style={{ width: '170px', height: '32px', borderRadius: '999px' }} />
            <div className="sales-shimmer-dark" style={{ width: '96px', height: '32px', borderRadius: '999px' }} />
            <div className="sales-shimmer-dark" style={{ width: '64px', height: '32px', borderRadius: '10px' }} />
          </div>
          <div className="sales-gold-trim" />
        </div>

        <main className="sales-scroll-body">
          <PageSectionSkeleton section="dashboard" />
        </main>
      </div>
    </div>
  );
};
