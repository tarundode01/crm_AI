import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSignature,
  FolderKanban,
  Printer,
  RefreshCw,
  Scale,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { RealIcon } from './RealIcon';

export interface CreateContractPayload {
  contractType: string;
  title: string;
  description: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  startDate: string;
  endDate: string;
  contractValue: number;
  autoRenew: boolean;
  slaTerms: {
    uptimeGuarantee: string;
    responseTimeP1: string;
    supportWindow: string;
    jurisdiction: string;
  };
  clauses: Array<{ heading: string; summary: string }>;
}

export interface RespondContractPayload {
  action: 'sign' | 'request_amendment' | 'renew' | 'terminate';
  signedByName?: string;
  signedByDesignation?: string;
  signedByMobile?: string;
  remarks?: string;
  reason?: string;
  newEndDate?: string;
  renewedValue?: number;
  autoRenew?: boolean;
  actorName?: string;
}

interface ContractsViewProps {
  contracts: any[];
  projects?: any[];
  customer?: {
    name?: string;
    companyName?: string;
    email?: string;
    mobile?: string;
    gstNumber?: string;
  };
  onCreateContract?: (payload: CreateContractPayload) => Promise<void> | void;
  onRespondContract: (id: string, payload: RespondContractPayload) => Promise<void> | void;
  onDeleteContract?: (id: string) => Promise<void> | void;
}

const CONTRACT_TYPES = [
  'MSA (Master Service Agreement)',
  'NDA (Non-Disclosure Agreement)',
  'SOW (Statement of Work)',
  'SLA (Service Level Agreement)',
  'DPA (Data Processing Addendum)',
  'AMC / Retainer',
];

const formatINR = (val: number) => `₹${Math.round(Number(val) || 0).toLocaleString('en-IN')}`;

const formatDateShort = (val?: string) => {
  if (!val) return 'TBD';
  const parsed = new Date(val);
  if (Number.isNaN(parsed.getTime())) return val;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getRemainingDaysLabel = (endDateStr?: string) => {
  if (!endDateStr) return null;
  const end = new Date(endDateStr).getTime();
  if (Number.isNaN(end)) return null;
  const diffDays = Math.ceil((end - Date.now()) / 86400000);
  if (diffDays < 0) return `Expired ${Math.abs(diffDays)}d ago`;
  if (diffDays === 0) return 'Expires Today';
  return `${diffDays} days remaining`;
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'Active':
      return { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', dot: '#10B981' };
    case 'Renewed':
      return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', dot: '#2563EB' };
    case 'Amendment Requested':
      return { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA', dot: '#EA580C' };
    case 'Cancelled':
    case 'Expired':
      return { bg: '#FFF1F2', text: '#BE123C', border: '#FECDD3', dot: '#E11D48' };
    default:
      return { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A', dot: '#D97706' };
  }
};

export const ContractsView: React.FC<ContractsViewProps> = ({
  contracts,
  projects = [],
  customer,
  onCreateContract,
  onRespondContract,
  onDeleteContract,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);

  // Create Contract Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [contractType, setContractType] = useState(CONTRACT_TYPES[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]);
  const [contractValue, setContractValue] = useState('150000');
  const [autoRenew, setAutoRenew] = useState(true);
  const [uptimeGuarantee, setUptimeGuarantee] = useState('99.9% Enterprise SLA');
  const [responseTimeP1, setResponseTimeP1] = useState('15 Minutes Critical SLA');
  const [jurisdiction, setJurisdiction] = useState('Indore / Mumbai, India');

  // Action Modals
  const [signContract, setSignContract] = useState<any | null>(null);
  const [signName, setSignName] = useState(customer?.name || '');
  const [signDesignation, setSignDesignation] = useState('Director / Authorized Signatory');
  const [signMobile, setSignMobile] = useState(customer?.mobile || '');
  const [signRemarks, setSignRemarks] = useState('Reviewed and accepted all MSA/SLA terms.');

  const [amendContract, setAmendContract] = useState<any | null>(null);
  const [amendNote, setAmendNote] = useState('');

  const [renewContract, setRenewContract] = useState<any | null>(null);
  const [renewEndDate, setRenewEndDate] = useState('');
  const [renewValue, setRenewValue] = useState('');

  const [previewContract, setPreviewContract] = useState<any | null>(null);

  const list = useMemo(() => (Array.isArray(contracts) ? contracts : []), [contracts]);

  const metrics = useMemo(() => {
    const active = list.filter((c) => c.status === 'Active' || c.status === 'Renewed');
    const pendingSign = list.filter((c) =>
      ['Sent for Signature', 'Pending Approval', 'Draft', 'Amendment Requested'].includes(c.status)
    );
    const executedValue = active.reduce((sum, c) => sum + (Number(c.contractValue) || 0), 0);
    return {
      total: list.length,
      activeCount: active.length,
      pendingCount: pendingSign.length,
      executedValue,
    };
  }, [list]);

  const filteredContracts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return list.filter((c) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Pending Signature'
          ? ['Sent for Signature', 'Pending Approval', 'Draft'].includes(c.status)
          : c.status === statusFilter);
      if (!matchesStatus) return false;
      if (!q) return true;
      const hay = `${c.contractNumber || ''} ${c.title || ''} ${c.contractType || ''} ${c.projectName || ''} ${c.projectCode || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [list, searchQuery, statusFilter]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateContract || !title.trim()) return;
    const chosenProj = projects.find((p) => p._id === selectedProjectId || p.projectId === selectedProjectId);
    setSubmitting(true);
    try {
      await onCreateContract({
        contractType,
        title: title.trim(),
        description:
          description.trim() ||
          `Enterprise ${contractType} governing deliverables, IP ownership, confidentiality, and SLA commitments.`,
        projectId: chosenProj?._id,
        projectCode: chosenProj?.projectId,
        projectName: chosenProj?.title,
        startDate,
        endDate,
        contractValue: Number(contractValue) || 0,
        autoRenew,
        slaTerms: {
          uptimeGuarantee,
          responseTimeP1,
          supportWindow: '24x7 Priority Desk',
          jurisdiction,
        },
        clauses: [
          {
            heading: 'Confidentiality & Mutual NDA',
            summary: 'ISO-27001 strict non-disclosure of source code, architecture, and business financials.',
          },
          {
            heading: 'Intellectual Property Transfer',
            summary: '100% custom code & deliverable ownership transfers to Client upon milestone settlement.',
          },
          {
            heading: 'Service Level Agreement (SLA)',
            summary: `${uptimeGuarantee} availability with ${responseTimeP1} incident escalation.`,
          },
        ],
      });
      setCreateOpen(false);
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signContract || !signName.trim()) return;
    setSubmitting(true);
    try {
      await onRespondContract(signContract._id, {
        action: 'sign',
        signedByName: signName.trim(),
        signedByDesignation: signDesignation.trim(),
        signedByMobile: signMobile.trim(),
        remarks: signRemarks.trim(),
      });
      setSignContract(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAmend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amendContract || !amendNote.trim()) return;
    setSubmitting(true);
    try {
      await onRespondContract(amendContract._id, {
        action: 'request_amendment',
        reason: amendNote.trim(),
        actorName: customer?.name,
      });
      setAmendContract(null);
      setAmendNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewContract) return;
    setSubmitting(true);
    try {
      await onRespondContract(renewContract._id, {
        action: 'renew',
        newEndDate: renewEndDate,
        renewedValue: renewValue ? Number(renewValue) : undefined,
        actorName: customer?.name,
      });
      setRenewContract(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Executive Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #3E103E 0%, #5F1D53 55%, #803160 100%)',
          borderRadius: '20px',
          padding: '24px 26px',
          color: '#FFFFFF',
          boxShadow: '0 14px 32px rgba(62, 16, 62, 0.22)',
          border: '1px solid rgba(226, 190, 118, 0.28)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(226, 190, 118, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RealIcon name="contracts" size={26} color="#E2BE76" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 900, letterSpacing: '-0.3px' }}>
                Legal Agreements, NDAs & SLA Governance
              </h2>
              <span
                style={{
                  backgroundColor: 'rgba(226, 190, 118, 0.18)',
                  border: '1px solid rgba(226, 190, 118, 0.5)',
                  color: '#FDE68A',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                Enterprise CLM Vault
              </span>
            </div>
            <p style={{ margin: '5px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.82)' }}>
              Execute Master Service Agreements (MSA), NDAs & SOWs with clause audit, digital e-signature, SLA terms & renewal tracking
            </p>
          </div>
        </div>

        {onCreateContract && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #E2BE76 0%, #B58A45 100%)',
              color: '#2B092B',
              border: 'none',
              padding: '11px 18px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(0, 0, 0, 0.22)',
            }}
          >
            + Initiate Legal Agreement (MSA / NDA)
          </button>
        )}
      </div>

      {/* 2. Enterprise CLM Lifecycle Stepper */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          padding: '12px 18px',
          border: '1px solid #EFE4EA',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          fontSize: '12px',
        }}
      >
        <span style={{ fontWeight: 800, color: '#3E103E', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
          Contract Lifecycle Management (CLM):
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          {[
            '1. Draft MSA / NDA / SOW',
            '2. SLA & Clause Review',
            '3. Redline / Amendment',
            '4. Dual E-Signature',
            '5. Active SLA & Renewal',
          ].map((step, i) => (
            <React.Fragment key={step}>
              <span
                style={{
                  backgroundColor: '#FAF5F8',
                  border: '1px solid #EADCE4',
                  color: '#5B2149',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontWeight: 700,
                }}
              >
                {step}
              </span>
              {i < 4 && <span style={{ color: '#B58A45', fontWeight: 900 }}>→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 3. KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #EFE4EA', borderTop: '4px solid #803160' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
            Total Legal Agreements
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#0E1828', marginTop: '6px' }}>
            {metrics.total}
          </div>
          <div style={{ fontSize: '12px', color: '#803160', fontWeight: 700, marginTop: '4px' }}>
            MSA, NDA, SOW & SLA Records
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #EFE4EA', borderTop: '4px solid #16A36A' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
            Active & Executed
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#059669', marginTop: '6px' }}>
            {metrics.activeCount}
          </div>
          <div style={{ fontSize: '12px', color: '#059669', fontWeight: 700, marginTop: '4px' }}>
            Legally Binding & Live
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #EFE4EA', borderTop: '4px solid #D97706' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
            Awaiting E-Sign / Redlines
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#B45309', marginTop: '6px' }}>
            {metrics.pendingCount}
          </div>
          <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 700, marginTop: '4px' }}>
            Legal Review Queue
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '18px', border: '1px solid #EFE4EA', borderTop: '4px solid #2563EB' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
            Active Committed Value
          </div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#1D4ED8', marginTop: '6px' }}>
            {formatINR(metrics.executedValue)}
          </div>
          <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: 700, marginTop: '4px' }}>
            Executed Contract Coverage
          </div>
        </div>
      </div>

      {/* 4. Search & Stage Filters */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '14px 18px',
          border: '1px solid #EFE4EA',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Contract #, title, MSA/NDA/SOW type, or project..."
          style={{
            flex: '1 1 260px',
            padding: '10px 14px',
            borderRadius: '10px',
            border: '1px solid #E2D5DD',
            backgroundColor: '#FAF7F9',
            fontSize: '13px',
            color: '#0E1828',
            outline: 'none',
          }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['All', 'Pending Signature', 'Active', 'Amendment Requested', 'Renewed', 'Cancelled'].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                style={{
                  padding: '7px 13px',
                  borderRadius: '999px',
                  border: active ? 'none' : '1px solid #E5D7E0',
                  backgroundColor: active ? '#803160' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#475569',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Contracts List or Empty State */}
      {filteredContracts.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            padding: '44px 24px',
            border: '1px dashed #DFC9D6',
            textAlign: 'center',
            boxShadow: '0 4px 14px rgba(128,49,96,0.04)',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              backgroundColor: '#FAF3F7',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
            }}
          >
            <RealIcon name="contracts" size={28} color="#803160" />
          </div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 900, color: '#0E1828' }}>
            {list.length === 0 ? 'No Active Legal Agreements Yet' : 'No Contracts Match Your Filter'}
          </h3>
          <p style={{ margin: '8px auto 18px', maxWidth: '520px', fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
            {list.length === 0
              ? 'Draft and digitally execute Master Service Agreements (MSA), Mutual NDAs, SOWs, and SLA Governance terms directly from this portal.'
              : 'Try clearing the search query or selecting a different status filter above.'}
          </p>
          {onCreateContract && list.length === 0 && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              style={{
                backgroundColor: '#803160',
                color: '#FFFFFF',
                border: 'none',
                padding: '11px 22px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              + Draft Your First MSA / NDA
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {filteredContracts.map((cnt) => {
            const st = getStatusStyle(cnt.status);
            const remainingLabel = getRemainingDaysLabel(cnt.endDate);
            const canSign = ['Draft', 'Pending Approval', 'Sent for Signature', 'Amendment Requested'].includes(cnt.status);
            const canRenew = ['Active', 'Expiring', 'Expired', 'Renewed'].includes(cnt.status);
            const clauses = Array.isArray(cnt.clauses) ? cnt.clauses : [];

            return (
              <div
                key={cnt._id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '18px',
                  border: '1px solid #EFE4EA',
                  boxShadow: '0 8px 24px rgba(62, 16, 62, 0.06)',
                  overflow: 'hidden',
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: '18px 22px',
                    backgroundColor: '#FCF9FB',
                    borderBottom: '1px solid #F1E6ED',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '14px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                      <span style={{ backgroundColor: '#3E103E', color: '#FDE68A', fontSize: '11.5px', fontWeight: 900, padding: '4px 10px', borderRadius: '8px' }}>
                        {cnt.contractNumber}
                      </span>
                      <span
                        style={{
                          backgroundColor: st.bg,
                          color: st.text,
                          border: `1px solid ${st.border}`,
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: st.dot }} />
                        {cnt.status}
                      </span>
                      <span style={{ backgroundColor: '#FAF3F7', color: '#803160', border: '1px solid #DFC9D6', fontSize: '11px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px' }}>
                        {cnt.contractType || 'MSA (Master Service Agreement)'}
                      </span>
                      {cnt.autoRenew && (
                        <span style={{ backgroundColor: '#F0FDF4', color: '#15803D', border: '1px solid #BBF7D0', fontSize: '11px', fontWeight: 800, padding: '4px 9px', borderRadius: '999px' }}>
                          Auto-Renew ON
                        </span>
                      )}
                      {(cnt.projectName || cnt.projectCode) && (
                        <span style={{ backgroundColor: '#EFF6FF', color: '#1E40AF', border: '1px solid #BFDBFE', fontSize: '11px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <FolderKanban size={12} />
                          {cnt.projectCode ? `${cnt.projectCode} • ` : ''}
                          {cnt.projectName}
                        </span>
                      )}
                    </div>

                    <h3 style={{ margin: '10px 0 4px', fontSize: '18px', fontWeight: 900, color: '#0E1828' }}>
                      {cnt.title}
                    </h3>
                    {cnt.description && (
                      <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>{cnt.description}</p>
                    )}
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
                      Committed Contract Value
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 900, color: '#3E103E', marginTop: '2px' }}>
                      {formatINR(cnt.contractValue)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                      Term: <strong>{formatDateShort(cnt.startDate)}</strong> → <strong>{formatDateShort(cnt.endDate)}</strong>
                      {remainingLabel ? <span style={{ color: '#B45309', fontWeight: 800 }}> ({remainingLabel})</span> : ''}
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* SLA Commitments */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                    <div style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '10px', padding: '10px 12px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Uptime SLA</div>
                      <div style={{ fontSize: '13px', fontWeight: 900, color: '#059669', marginTop: '3px' }}>
                        {cnt.slaTerms?.uptimeGuarantee || '99.9% Enterprise SLA'}
                      </div>
                    </div>
                    <div style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '10px', padding: '10px 12px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>P1 Critical Response</div>
                      <div style={{ fontSize: '13px', fontWeight: 900, color: '#803160', marginTop: '3px' }}>
                        {cnt.slaTerms?.responseTimeP1 || '15 Minutes Critical SLA'}
                      </div>
                    </div>
                    <div style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '10px', padding: '10px 12px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Support Coverage</div>
                      <div style={{ fontSize: '13px', fontWeight: 900, color: '#0E1828', marginTop: '3px' }}>
                        {cnt.slaTerms?.supportWindow || '24x7 Priority Desk'}
                      </div>
                    </div>
                    <div style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '10px', padding: '10px 12px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Governing Jurisdiction</div>
                      <div style={{ fontSize: '13px', fontWeight: 900, color: '#0E1828', marginTop: '3px' }}>
                        {cnt.slaTerms?.jurisdiction || 'Indore / Mumbai, India'}
                      </div>
                    </div>
                  </div>

                  {/* Legal Clauses */}
                  {clauses.length > 0 && (
                    <div style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '12px', padding: '12px 16px' }}>
                      <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#3E103E', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Scale size={14} /> Binding Legal Covenants & Clauses
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {clauses.map((cl: any, idx: number) => (
                          <div key={`${cnt._id}_cl_${idx}`} style={{ fontSize: '12.5px', color: '#334155' }}>
                            <strong style={{ color: '#0E1828' }}>{idx + 1}. {cl.heading}:</strong> {cl.summary}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Signature Verification Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                    <div style={{ backgroundColor: '#FAF5F8', border: '1px solid #EADCE4', borderRadius: '12px', padding: '10px 14px', fontSize: '12px' }}>
                      <div style={{ fontWeight: 900, color: '#3E103E', marginBottom: '3px' }}>Vendor Counter-Signatory</div>
                      <div>
                        <strong>{cnt.vendorSignatory?.name || 'Vikram Mehta'}</strong> ({cnt.vendorSignatory?.designation || 'Account Director'})
                      </div>
                      <div style={{ color: '#059669', fontWeight: 700, marginTop: '2px' }}>✓ Pre-authorized & Issued</div>
                    </div>

                    <div
                      style={{
                        backgroundColor: cnt.clientSignature?.signedByName ? '#ECFDF5' : '#FFFBEB',
                        border: cnt.clientSignature?.signedByName ? '1px solid #A7F3D0' : '1px solid #FDE68A',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ fontWeight: 900, color: cnt.clientSignature?.signedByName ? '#065F46' : '#B45309', marginBottom: '3px' }}>
                        Client E-Signature Status
                      </div>
                      {cnt.clientSignature?.signedByName ? (
                        <div style={{ color: '#065F46' }}>
                          <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                          Signed by <strong>{cnt.clientSignature.signedByName}</strong>
                          {cnt.clientSignature.signedByDesignation ? ` (${cnt.clientSignature.signedByDesignation})` : ''}
                          {cnt.clientSignature.signedByMobile ? ` • ${cnt.clientSignature.signedByMobile}` : ''}
                          {cnt.clientSignature.signedAt ? ` on ${formatDateShort(cnt.clientSignature.signedAt)}` : ''}
                        </div>
                      ) : (
                        <div style={{ color: '#92400E', fontWeight: 700 }}>Awaiting Client Authorized Digital Signature</div>
                      )}
                    </div>
                  </div>

                  {/* Audit Trail */}
                  {Array.isArray(cnt.amendmentHistory) && cnt.amendmentHistory.length > 0 && (
                    <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', color: '#1E3A8A' }}>
                      <strong>Compliance & Redline Audit:</strong>{' '}
                      {cnt.amendmentHistory.map((h: any) => `${h.action} by ${h.actor}: "${h.note}"`).join(' | ')}
                    </div>
                  )}

                  {/* Actions */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      paddingTop: '12px',
                      borderTop: '1px solid #F3EAEF',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewContract(cnt)}
                      style={{
                        backgroundColor: '#FAF7F9',
                        color: '#3E103E',
                        border: '1px solid #DECBD7',
                        padding: '9px 14px',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Printer size={14} /> Preview Formal Agreement / Print PDF
                    </button>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {canSign && (
                        <button
                          type="button"
                          onClick={() => {
                            setSignName(customer?.name || '');
                            setSignMobile(customer?.mobile || '');
                            setSignContract(cnt);
                          }}
                          style={{
                            backgroundColor: '#16A36A',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '10px 16px',
                            borderRadius: '10px',
                            fontSize: '12.5px',
                            fontWeight: 900,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <FileSignature size={14} /> E-Sign & Execute
                        </button>
                      )}
                      {cnt.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAmendNote('');
                            setAmendContract(cnt);
                          }}
                          style={{
                            backgroundColor: '#FFF7ED',
                            color: '#C2410C',
                            border: '1px solid #FED7AA',
                            padding: '9px 14px',
                            borderRadius: '10px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Request Amendment
                        </button>
                      )}
                      {canRenew && (
                        <button
                          type="button"
                          onClick={() => {
                            setRenewEndDate(
                              new Date((cnt.endDate ? new Date(cnt.endDate).getTime() : Date.now()) + 365 * 86400000)
                                .toISOString()
                                .split('T')[0]
                            );
                            setRenewValue(String(cnt.contractValue || 0));
                            setRenewContract(cnt);
                          }}
                          style={{
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE',
                            padding: '9px 14px',
                            borderRadius: '10px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <RefreshCw size={13} /> Renew Term
                        </button>
                      )}
                      {onDeleteContract && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete contract ${cnt.contractNumber}?`)) {
                              onDeleteContract(cnt._id);
                            }
                          }}
                          style={{
                            backgroundColor: '#FFF1F2',
                            color: '#E11D48',
                            border: '1px solid #FECDD3',
                            padding: '9px 10px',
                            borderRadius: '10px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                          title="Delete Contract"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Initiate New Legal Contract */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', backdropFilter: 'blur(4px)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleCreateSubmit} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)', color: '#FFFFFF', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Initiate Legal Agreement / NDA / SLA</h3>
                <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.82)' }}>
                  Generate a legally structured agreement linked to your project & SLA commitments
                </p>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'rgba(255,255,255,0.16)', border: 'none', color: '#FFFFFF', width: '32px', height: '32px', borderRadius: '8px', fontWeight: 900, cursor: 'pointer' }}>
                ✕
              </button>
            </div>

            <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Agreement Type *
                  </label>
                  <select value={contractType} onChange={(e) => setContractType(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                    {CONTRACT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Link to Project (Optional)
                  </label>
                  <select value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                    <option value="">Master Organization Agreement</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>{p.projectId ? `[${p.projectId}] ` : ''}{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  Agreement Title *
                </label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mutual NDA & SaaS Master Service Agreement 2026" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Effective Start Date</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Expiry / Renewal Date</label>
                  <input type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Contract Value (₹)</label>
                  <input type="number" min={0} value={contractValue} onChange={(e) => setContractValue(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Uptime SLA</label>
                  <input type="text" value={uptimeGuarantee} onChange={(e) => setUptimeGuarantee(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Critical P1 SLA</label>
                  <input type="text" value={responseTimeP1} onChange={(e) => setResponseTimeP1(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Jurisdiction</label>
                  <input type="text" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Legal Scope & Purpose</label>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Scope of services, confidentiality coverage, and payment terms..." style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: '#3E103E' }}>
                <input type="checkbox" checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} />
                Enable Annual Auto-Renewal Clause (30-Day Prior Notice)
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setCreateOpen(false)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 900, cursor: 'pointer' }}>
                  {submitting ? 'Creating...' : 'Draft & Send for Signature'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: Digital E-Sign Agreement */}
      {signContract && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleConfirmSign} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '500px', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #065F46 0%, #16A36A 100%)', color: '#FFFFFF', padding: '18px 22px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Execute Agreement via Digital E-Signature</h3>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.88)' }}>
                {signContract.contractNumber} • {signContract.title}
              </p>
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Authorized Signatory Name *</label>
                <input type="text" required value={signName} onChange={(e) => setSignName(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Designation *</label>
                  <input type="text" required value={signDesignation} onChange={(e) => setSignDesignation(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Mobile Number</label>
                  <input type="text" value={signMobile} onChange={(e) => setSignMobile(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Execution Remarks</label>
                <textarea rows={2} value={signRemarks} onChange={(e) => setSignRemarks(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ backgroundColor: '#ECFDF5', borderRadius: '10px', padding: '10px 12px', fontSize: '11.5px', color: '#065F46', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} /> Timestamped e-signature binds this agreement & activates SLA monitoring.
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setSignContract(null)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ backgroundColor: '#16A36A', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 900, cursor: 'pointer' }}>
                  {submitting ? 'Signing...' : 'Confirm & Execute Contract'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: Request Redline / Amendment */}
      {amendContract && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleConfirmAmend} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '480px', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #C2410C 0%, #EA580C 100%)', color: '#FFFFFF', padding: '18px 22px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Request Clause Amendment / Redline</h3>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.88)' }}>{amendContract.contractNumber}</p>
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea rows={3} required value={amendNote} onChange={(e) => setAmendNote(e.target.value)} placeholder="Specify requested clause edit, indemnity cap, or SLA revision..." style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setAmendContract(null)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ backgroundColor: '#EA580C', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                  {submitting ? 'Submitting...' : 'Submit Redline Request'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: Renew Contract */}
      {renewContract && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleConfirmRenew} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '460px', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)', color: '#FFFFFF', padding: '18px 22px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Renew Contract Term</h3>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.88)' }}>{renewContract.contractNumber}</p>
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>New Expiry Date *</label>
                <input type="date" required value={renewEndDate} onChange={(e) => setRenewEndDate(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Renewal Contract Value (₹)</label>
                <input type="number" min={0} value={renewValue} onChange={(e) => setRenewValue(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setRenewContract(null)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                  {submitting ? 'Renewing...' : 'Confirm Renewal'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 5: Formal Legal Agreement Print Preview */}
      {previewContract && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.72)', zIndex: 1300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '760px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ borderBottom: '2px solid #3E103E', paddingBottom: '14px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#803160', textTransform: 'uppercase' }}>
                  {previewContract.contractType} • {previewContract.contractNumber}
                </div>
                <h2 style={{ margin: '4px 0 0', fontSize: '21px', fontWeight: 900, color: '#0E1828' }}>{previewContract.title}</h2>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  Effective: {formatDateShort(previewContract.startDate)} – {formatDateShort(previewContract.endDate)} • Value: {formatINR(previewContract.contractValue)}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#475569' }}>
                <div><strong>Party A (Vendor):</strong> Enterprise CRM Solutions</div>
                <div><strong>Party B (Client):</strong> {customer?.companyName || customer?.name}</div>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>{previewContract.description}</p>

            <h4 style={{ margin: '16px 0 8px', fontSize: '13px', fontWeight: 900, color: '#3E103E', textTransform: 'uppercase' }}>
              Binding Legal Clauses & SLA Schedule
            </h4>
            {(Array.isArray(previewContract.clauses) ? previewContract.clauses : []).map((c: any, idx: number) => (
              <div key={`p_cl_${idx}`} style={{ marginBottom: '10px', fontSize: '12.5px', color: '#334155', backgroundColor: '#FAF8FA', padding: '10px 12px', borderRadius: '8px' }}>
                <strong>{idx + 1}. {c.heading}:</strong> {c.summary}
              </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid #E2E8F0', fontSize: '12px' }}>
              <div>
                <strong>Vendor Authorized Signature:</strong>
                <div style={{ marginTop: '6px', color: '#059669', fontWeight: 800 }}>
                  {previewContract.vendorSignatory?.name || 'Vikram Mehta'} ({previewContract.vendorSignatory?.designation || 'Account Director'})
                </div>
              </div>
              <div>
                <strong>Client Authorized Signature:</strong>
                <div style={{ marginTop: '6px', color: previewContract.clientSignature?.signedByName ? '#059669' : '#B45309', fontWeight: 800 }}>
                  {previewContract.clientSignature?.signedByName
                    ? `${previewContract.clientSignature.signedByName} (${previewContract.clientSignature.signedByDesignation || 'Signatory'})`
                    : 'Pending Digital Signature'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
              <button type="button" onClick={() => window.print()} style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                Print / Save PDF
              </button>
              <button type="button" onClick={() => setPreviewContract(null)} style={{ backgroundColor: '#F1F5F9', color: '#334155', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
