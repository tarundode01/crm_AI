import React from 'react';
import { EmptyStateCard } from './EmptyStateCard';
import { Download, CheckCircle2, FileText, ArrowUpRight } from 'lucide-react';

interface BillingViewProps {
  payments: any[];
  invoices: any[];
}

export const BillingView: React.FC<BillingViewProps> = ({ payments, invoices }) => {
  const handleDownloadSlip = (receiptNumber: string) => {
    alert(`Downloading verified payment acknowledgment for: ${receiptNumber}`);
  };

  const handleDownloadInvoice = (invoiceNumber: string) => {
    alert(`Generating GST Tax Invoice PDF for: ${invoiceNumber}`);
  };

  return (
    <div>
      {/* 1. Verified Payment Receipts */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0E1828', margin: 0 }}>
            Verified Payment Receipts & Settlements
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
            Audited banking inflows, transaction references and official settlement acknowledgments
          </p>
        </div>
      </div>

      {(!payments || payments.length === 0) ? (
        <EmptyStateCard
          icon="billing"
          title="No Payment Receipts Yet"
          subtitle="All verified milestone payments, bank transfers and digital settlements will be cataloged here with transaction slips."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px', marginBottom: '36px' }}>
          {payments.map(pmt => (
            <div 
              key={pmt._id} 
              className="btn-hover-lift"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '22px',
                border: '1px solid #F0E4EC',
                boxShadow: '0 4px 14px rgba(62, 16, 62, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#16A36A'
                    }}>
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <span style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828' }}>{pmt.receiptNumber}</span>
                      <span style={{ display: 'block', fontSize: '11px', color: '#64748B' }}>Verified Inflow</span>
                    </div>
                  </div>
                  <span style={{
                    backgroundColor: '#ECFDF5',
                    color: '#059669',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 800
                  }}>
                    ✓ {pmt.status}
                  </span>
                </div>

                <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginBottom: '4px' }}>
                  ₹{pmt.amount?.toLocaleString('en-IN') || '0'}
                </div>
                <div style={{ fontSize: '12px', color: '#475569', fontWeight: 500 }}>
                  Paid via <strong style={{ color: '#0E1828' }}>{pmt.paymentMode}</strong> on {pmt.paymentDate}
                </div>
                {pmt.transactionId && (
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
                    Bank Txn ID: <span style={{ fontFamily: 'monospace', color: '#475569' }}>{pmt.transactionId}</span>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid #F2EAEF', paddingTop: '14px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => handleDownloadSlip(pmt.receiptNumber)}
                  style={{
                    width: '100%',
                    backgroundColor: '#FAF5EA',
                    border: '1px solid #E8D5B0',
                    color: '#B58A45',
                    borderRadius: '8px',
                    padding: '7px 0',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Download size={13} />
                  <span>Download Bank Voucher</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Tax Invoices (GST Compliant) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0E1828', margin: 0 }}>
            GST Tax Invoices & Billing Statements
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
            Compliant e-invoices, credit ledgers, and due balances
          </p>
        </div>
      </div>

      {(!invoices || invoices.length === 0) ? (
        <EmptyStateCard
          icon="documents"
          title="No Tax Invoices Generated"
          subtitle="Official GST-compliant tax invoices and debit/credit notes will appear here once issued by accounting."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
          {invoices.map(inv => (
            <div 
              key={inv._id} 
              className="btn-hover-lift"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '22px',
                border: '1px solid #F0E4EC',
                boxShadow: '0 4px 14px rgba(62, 16, 62, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: '#FFFBEB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#D97706'
                    }}>
                      <FileText size={16} />
                    </div>
                    <div>
                      <span style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828' }}>{inv.invoiceNumber}</span>
                      <span style={{ display: 'block', fontSize: '11px', color: '#64748B' }}>Tax Invoice</span>
                    </div>
                  </div>
                  <span style={{
                    backgroundColor: inv.status === 'Paid' ? '#ECFDF5' : '#FFFBEB',
                    color: inv.status === 'Paid' ? '#059669' : '#D97706',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 800
                  }}>
                    {inv.status}
                  </span>
                </div>

                <div style={{ fontSize: '22px', fontWeight: 900, color: '#0E1828', marginBottom: '4px' }}>
                  Total: ₹{inv.totalAmount?.toLocaleString('en-IN') || '0'}
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                  Balance Due: <strong style={{ color: inv.balanceDue > 0 ? '#E11D48' : '#16A36A' }}>₹{inv.balanceDue?.toLocaleString('en-IN') || '0'}</strong>
                </div>
                <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '4px' }}>
                  Payment Terms Due by: {inv.dueDate || '30 Days Net'}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #F2EAEF', paddingTop: '14px', marginTop: '16px', display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleDownloadInvoice(inv.invoiceNumber)}
                  style={{
                    flex: 1,
                    backgroundColor: '#FAF7F9',
                    border: '1px solid #E8D2E2',
                    color: '#803160',
                    borderRadius: '8px',
                    padding: '7px 0',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <ArrowUpRight size={13} />
                  <span>Download GST Invoice</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
