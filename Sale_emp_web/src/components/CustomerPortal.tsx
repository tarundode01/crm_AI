import React, { useState } from 'react';

export const CustomerPortal: React.FC = () => {
  const params = new URLSearchParams(window.location.search);
  const initialTenant = params.get('tenant') || 'default';

  const [form, setForm] = useState({
    tenantId: initialTenant,
    customerName: '',
    companyName: '',
    phone: '',
    email: '',
    productInterestedIn: 'Enterprise CRM Suite',
    estimatedBudget: '150000',
    source: 'SaaS Customer Portal',
    businessRequirements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const resp = await fetch(`${apiBase}/sales/public-lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          estimatedBudget: Number(form.estimatedBudget) || 0,
        }),
      });
      const res: any = await resp.json();
      if (!resp.ok || !res?.success) {
        throw new Error(res?.message || 'Failed to submit inquiry');
      }
      setResult({
        ok: true,
        msg: `Inquiry submitted! Reference ID: ${res?.data?.leadId || 'Created'} (Workspace: ${res?.data?.tenantId || form.tenantId}). A Sales Manager will assign an executive shortly.`,
      });
      setForm((prev) => ({
        ...prev,
        customerName: '',
        companyName: '',
        phone: '',
        email: '',
        businessRequirements: '',
      }));
    } catch (err: any) {
      setResult({ ok: false, msg: err?.message || 'Failed to submit inquiry. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #0D9488 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '580px', background: '#FFFFFF', borderRadius: '20px', padding: '28px', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 900, color: '#0D9488', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              SaaS Multi-Tenant Customer Portal
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: '21px', fontWeight: 900, color: '#0F172A' }}>
              Submit Your Business Inquiry
            </h2>
          </div>
          <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, background: '#EFF6FF', color: '#1D4ED8' }}>
            Isolated Workspace
          </span>
        </div>

        {result && (
          <div style={{ marginBottom: '14px', padding: '12px 14px', borderRadius: '10px', fontSize: '12.5px', fontWeight: 700, background: result.ok ? '#ECFDF5' : '#FFE4E6', color: result.ok ? '#047857' : '#BE123C', border: `1px solid ${result.ok ? '#A7F3D0' : '#FECDD3'}` }}>
            {result.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Client Workspace / Tenant ID</label>
            <input className="sales-input" value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })} placeholder="e.g. default or acme-corp" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Your Full Name *</label>
            <input className="sales-input" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="e.g. Rahul Sharma" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Company Name</label>
            <input className="sales-input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. Sharma Tech Pvt Ltd" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Phone Number *</label>
            <input className="sales-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Work Email</label>
            <input type="email" className="sales-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="rahul@company.com" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Product / Service</label>
            <input className="sales-input" value={form.productInterestedIn} onChange={(e) => setForm({ ...form, productInterestedIn: e.target.value })} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Estimated Budget (INR)</label>
            <input type="number" className="sales-input" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>Requirements / Message</label>
            <textarea className="sales-input" rows={3} value={form.businessRequirements} onChange={(e) => setForm({ ...form, businessRequirements: e.target.value })} placeholder="Describe your requirements..." />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button type="submit" disabled={submitting} className="sales-btn-primary" style={{ padding: '10px 20px', fontSize: '13px' }}>
              {submitting ? 'Submitting...' : 'Submit Inquiry to Sales Manager'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
