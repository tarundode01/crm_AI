import React from 'react';
import { RealIcon } from './RealIcon';

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyStateCard: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  actionText,
  onAction
}) => {
  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '36px 20px',
      textAlign: 'center',
      border: '1px solid #F2EAEF',
      margin: '16px 0',
      boxShadow: '0 2px 10px rgba(128, 49, 96, 0.04)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        width: '64px',
        height: '64px',
        borderRadius: '20px',
        backgroundColor: '#FAF7F9',
        border: '1px solid #F2EAEF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '14px'
      }}>
        <RealIcon name={icon} size={30} />
      </div>
      <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0E1828' }}>
        {title}
      </h4>
      <p style={{
        margin: '6px 0 0',
        fontSize: '13px',
        color: '#64748B',
        maxWidth: '420px',
        lineHeight: 1.5
      }}>
        {subtitle}
      </p>
      {actionText && onAction && (
        <button
          type="button"
          onClick={onAction}
          style={{
            marginTop: '16px',
            backgroundColor: '#803160',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '8px 18px',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(128, 49, 96, 0.2)'
          }}
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
