import React, { useState } from 'react';
import { 
  Search, 
  SendHorizontal, 
  Clock, 
  Building2, 
  User, 
  Mail, 
  FileText,
  MessageSquarePlus,
  Edit3,
  Trash2,
  X,
  Check,
  Phone,
  Layers,
  IndianRupee,
  Sparkles,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import { EmptyStateCard } from './EmptyStateCard';

interface EnquiryDeskViewProps {
  tickets: any[];
  onOpenEnquiryModal: () => void;
  onUpdateEnquiry: (id: string, updatedTitle: string, updatedDesc: string, updatedPriority: string, updatedStatus: string) => void;
  onDeleteEnquiry: (id: string) => void;
}

export const EnquiryDeskView: React.FC<EnquiryDeskViewProps> = ({
  tickets = [],
  onOpenEnquiryModal,
  onUpdateEnquiry,
  onDeleteEnquiry,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [selectedVertical, setSelectedVertical] = useState<string>('All');

  // Edit Modal State (Structured Fields matching Enterprise Enquiry Form)
  const [editingTicket, setEditingTicket] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editIndustry, setEditIndustry] = useState('Information Technology (IT / SaaS)');
  const [editScope, setEditScope] = useState('Custom Software / Web App');
  const [editContact, setEditContact] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editBudget, setEditBudget] = useState('');
  const [editTimeline, setEditTimeline] = useState('1 to 2 Months');
  const [editReqNotes, setEditReqNotes] = useState('');
  const [editPriority, setEditPriority] = useState('High');
  const [editStatus, setEditStatus] = useState('Open');

  // Filter methods
  const filteredTickets = tickets.filter((tck) => {
    const titleMatch = (tck.subject || tck.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const descMatch = (tck.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const ticketIdMatch = (tck.ticketNumber || tck.ticketId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSearch = titleMatch || descMatch || ticketIdMatch;

    const matchesStatus = selectedStatus === 'All' 
      ? true 
      : (tck.status || '').toLowerCase() === selectedStatus.toLowerCase();

    const matchesPriority = selectedPriority === 'All'
      ? true
      : (tck.priority || '').toLowerCase() === selectedPriority.toLowerCase();

    const matchesVertical = selectedVertical === 'All'
      ? true
      : (tck.subject || tck.title || tck.description || '').toLowerCase().includes(selectedVertical.toLowerCase());

    return matchesSearch && matchesStatus && matchesPriority && matchesVertical;
  });

  // Calculate live metric counts
  const totalEnquiries = tickets.length;
  const openCount = tickets.filter(t => (t.status || '').toLowerCase() === 'open').length;
  const resolvedCount = tickets.filter(t => (t.status || '').toLowerCase() === 'resolved').length;
  const inProgressCount = totalEnquiries - openCount - resolvedCount;

  // Helper parser for structured enquiry fields
  const parseEnquiryDetails = (desc: string) => {
    if (!desc) return null;
    const lines = desc.split('\n');
    const details: Record<string, string> = {};
    let reqText = '';
    let captureReq = false;

    lines.forEach(line => {
      if (line.includes('Requirements:')) {
        captureReq = true;
        return;
      }
      if (captureReq) {
        reqText += line + '\n';
      } else {
        const parts = line.split(':');
        if (parts.length >= 2) {
          details[parts[0].trim()] = parts.slice(1).join(':').trim();
        }
      }
    });

    return { details, reqText: reqText.trim() };
  };

  const handleStartEdit = (tck: any) => {
    const parsed = parseEnquiryDetails(tck.description || '');
    const details = parsed?.details || {};
    const rawEmailMobile = details['Email'] || '';
    const [parsedEmail = '', parsedMobile = ''] = rawEmailMobile.split('| Mobile:').map((s: string) => s.trim());
    const cleanedBudget = (details['Budget'] || '').replace(/[₹,\s]/g, '');

    setEditingTicket(tck);
    setEditTitle(tck.subject || tck.title || '');
    setEditIndustry(details['Target Industry'] || 'Information Technology (IT / SaaS)');
    setEditScope(details['Scope'] || 'Custom Software / Web App');
    setEditContact(details['Contact Person'] || '');
    setEditCompany(details['Company'] || '');
    setEditEmail(parsedEmail);
    setEditMobile(parsedMobile || details['Mobile'] || '');
    setEditBudget(cleanedBudget);
    setEditTimeline(details['Timeline'] || '1 to 2 Months');
    setEditReqNotes(parsed?.reqText || (!Object.keys(details).length ? (tck.description || '') : ''));
    setEditPriority(tck.priority || 'High');
    setEditStatus(tck.status || 'Open');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    const numericBudget = Number(editBudget.replace(/[^0-9.]/g, ''));
    const formattedBudget = !Number.isNaN(numericBudget) && editBudget.trim() !== ''
      ? `₹${numericBudget.toLocaleString('en-IN')}`
      : (editBudget.trim() || '₹1,50,000');

    const rebuiltDescription = [
      `Target Industry: ${editIndustry}`,
      `Scope: ${editScope}`,
      `Contact Person: ${editContact || 'Client Representative'}`,
      `Company: ${editCompany || 'Enterprise Client'}`,
      `Email: ${editEmail || 'Not Provided'} | Mobile: ${editMobile || 'Not Provided'}`,
      `Budget: ${formattedBudget}`,
      `Timeline: ${editTimeline}`,
      '',
      'Requirements:',
      editReqNotes.trim() || 'Project requirements updated via Customer Portal.'
    ].join('\n');

    onUpdateEnquiry(editingTicket._id, editTitle.trim(), rebuiltDescription, editPriority, editStatus);
    setEditingTicket(null);
  };

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to permanently delete enquiry: "${title}"?`)) {
      onDeleteEnquiry(id);
    }
  };

  // Format ISO dates cleanly for executive presentation
  const formatEnquiryDate = (raw?: string) => {
    if (!raw || raw === 'Just now' || raw === 'Recently') return raw || 'Just now';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }) + ', ' + d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Strip duplicate [Industry] suffix from display title when industry chip is shown
  const cleanDisplayTitle = (rawTitle: string, industry?: string) => {
    if (!rawTitle) return 'Project Enquiry';
    if (industry) {
      return rawTitle.replace(`[${industry}]`, '').trim() || rawTitle;
    }
    return rawTitle;
  };

  const hasActiveFilters = Boolean(
    searchTerm.trim() || selectedStatus !== 'All' || selectedPriority !== 'All' || selectedVertical !== 'All'
  );

  return (
    <div>
      {/* 1. Executive Header Banner */}
      <div
        className="dashboard-animate-card"
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF2F7 65%, #FAF5EA 100%)',
          borderRadius: '18px',
          border: '1px solid #EBDCE6',
          padding: '20px 24px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 4px 18px rgba(62, 16, 62, 0.05)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #3E103E 0%, #803160 55%, #B58A45 100%)'
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FAF5EA',
            boxShadow: '0 4px 12px rgba(62, 16, 62, 0.25)',
            flexShrink: 0
          }}>
            <MessageSquarePlus size={22} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
                Project Enquiries &amp; RFPs
              </h2>
              <span style={{
                backgroundColor: '#FAF5EA',
                border: '1px solid #E8D5B0',
                color: '#92400E',
                padding: '3px 10px',
                borderRadius: '10px',
                fontSize: '11px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Sparkles size={11} color="#B58A45" /> CRM Cloud Synced
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
              Submit enterprise RFPs, refine active project scopes, and monitor real-time review milestones
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenEnquiryModal}
          className="btn-hover-lift"
          style={{
            background: 'linear-gradient(135deg, #9C3E77 0%, #3E103E 100%)',
            border: '1px solid rgba(181, 138, 69, 0.4)',
            color: '#FFFFFF',
            borderRadius: '12px',
            padding: '11px 20px',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(62, 16, 62, 0.28)'
          }}
        >
          <SendHorizontal size={15} color="#F5E8CD" />
          <span>+ Submit New Enquiry</span>
        </button>
      </div>

      {/* 2. Luxury Status Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
      }}>
        {/* All Enquiries */}
        <div className="enquiry-metric-pill" style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FAF2F7 100%)',
          borderRadius: '16px',
          border: '1px solid #F0E0EB',
          padding: '18px 20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(128,49,96,0.05)'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #3E103E, #803160)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Total Enquiries</span>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#FAF2F7', border: '1px solid #E8D2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#803160' }}>
              <Layers size={15} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#3E103E', marginTop: '6px' }}>{totalEnquiries}</div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#803160', marginTop: '2px' }}>All Registered RFPs</div>
        </div>

        {/* Open Enquiries */}
        <div className="enquiry-metric-pill" style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF1F2 100%)',
          borderRadius: '16px',
          border: '1px solid #FECDD3',
          padding: '18px 20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(225,29,72,0.05)'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #E11D48, #FB7185)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#9F1239', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Open Active</span>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#FFE4E6', border: '1px solid #FECDD3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E11D48' }}>
              <MessageSquarePlus size={15} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#BE123C', marginTop: '6px' }}>{openCount}</div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#E11D48', marginTop: '2px' }}>Awaiting Assignment</div>
        </div>

        {/* Under Review */}
        <div className="enquiry-metric-pill" style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FFFDF5 100%)',
          borderRadius: '16px',
          border: '1px solid #FDE68A',
          padding: '18px 20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(181,138,69,0.05)'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #B58A45, #F59E0B)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Under Review</span>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#FEF3C7', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#B45309' }}>
              <Clock size={15} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#92400E', marginTop: '6px' }}>{Math.max(0, inProgressCount)}</div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#B58A45', marginTop: '2px' }}>In Evaluation</div>
        </div>

        {/* Resolved / Approved */}
        <div className="enquiry-metric-pill" style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
          borderRadius: '16px',
          border: '1px solid #BBF7D0',
          padding: '18px 20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(22,163,106,0.05)'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #16A36A, #34D399)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#065F46', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Approved</span>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#D1FAE5', border: '1px solid #A7F3D0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#065F46', marginTop: '6px' }}>{resolvedCount}</div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>Converted / Closed</div>
        </div>
      </div>

      {/* 3. Real-Time Search & Multi-Filter Bar */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #EBE0E8',
        padding: '14px 18px',
        marginBottom: '22px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        boxShadow: '0 4px 14px rgba(62, 16, 62, 0.04)'
      }}>
        {/* Search input */}
        <div
          className="input-focus-glow"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FAF7F9',
            border: '1px solid #EFE4EC',
            borderRadius: '10px',
            padding: '8px 12px',
            flex: '1 1 260px'
          }}
        >
          <Search size={15} color="#803160" />
          <input
            type="text"
            placeholder="Search enquiries by title, industry, or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#0E1828',
              width: '100%'
            }}
          />
        </div>

        {/* Filter Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{
                backgroundColor: '#FAF7F9',
                border: '1px solid #EFE4EC',
                borderRadius: '9px',
                padding: '7px 10px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#3E103E',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              style={{
                backgroundColor: '#FAF7F9',
                border: '1px solid #EFE4EC',
                borderRadius: '9px',
                padding: '7px 10px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#3E103E',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Vertical:</span>
            <select
              value={selectedVertical}
              onChange={(e) => setSelectedVertical(e.target.value)}
              style={{
                backgroundColor: '#FAF7F9',
                border: '1px solid #EFE4EC',
                borderRadius: '9px',
                padding: '7px 10px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#3E103E',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Verticals</option>
              <option value="Information Technology">IT / SaaS</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Finance">Fintech / Banking</option>
              <option value="Retail">Retail &amp; E-Com</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Real Estate">Real Estate</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('All');
                setSelectedPriority('All');
                setSelectedVertical('All');
              }}
              style={{
                backgroundColor: '#FAF2F7',
                border: '1px solid #E8D2E2',
                color: '#803160',
                borderRadius: '9px',
                padding: '7px 10px',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Filtered Enquiries Executive Cards */}
      {filteredTickets.length === 0 ? (
        <EmptyStateCard
          icon="support"
          title="No Matching Enquiries Found"
          subtitle={
            tickets.length === 0
              ? "You haven't submitted any enquiries or proposals yet. Click '+ Submit New Enquiry' to send your project requirements."
              : "No enquiries match your active filter criteria. Try resetting the filters or search keywords."
          }
          actionText="+ Submit New Enquiry"
          onAction={onOpenEnquiryModal}
        />
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: filteredTickets.length === 1 ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(460px, 1fr))',
          gap: '20px'
        }}>
          {filteredTickets.map((tck: any) => {
            const parsed = parseEnquiryDetails(tck.description);
            const industryName = parsed?.details?.['Target Industry'];
            const displayTitle = cleanDisplayTitle(tck.subject || tck.title, industryName);
            const isResolved = tck.status === 'Resolved';
            const isInProgress = tck.status === 'In Progress';
            const isUrgent = ['urgent', 'critical', 'high'].includes((tck.priority || '').toLowerCase());

            return (
              <div
                key={tck._id}
                className="enquiry-card-anim"
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFBFD 100%)',
                  borderRadius: '20px',
                  padding: '24px 26px',
                  border: '1px solid #EEDCE8',
                  boxShadow: '0 6px 22px rgba(62, 16, 62, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Top Luxury Gradient Accent Line */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: isResolved
                    ? 'linear-gradient(90deg, #16A36A 0%, #34D399 100%)'
                    : isUrgent
                    ? 'linear-gradient(90deg, #803160 0%, #E11D48 55%, #B58A45 100%)'
                    : 'linear-gradient(90deg, #2563EB 0%, #803160 100%)'
                }} />

                <div>
                  {/* Card Header: Title, Ref & Status Badges */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '220px' }}>
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: isUrgent
                          ? 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)'
                          : 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                        border: isUrgent ? '1px solid #FECDD3' : '1px solid #BFDBFE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isUrgent ? '#E11D48' : '#2563EB',
                        flexShrink: 0
                      }}>
                        <MessageSquarePlus size={20} />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '17px', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.2px' }}>
                            {displayTitle}
                          </span>
                          {industryName && (
                            <span style={{
                              backgroundColor: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              color: '#1D4ED8',
                              fontSize: '10.5px',
                              fontWeight: 800,
                              padding: '2px 9px',
                              borderRadius: '8px'
                            }}>
                              {industryName}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span>
                            Ref: <strong style={{ color: '#803160' }}>{tck.ticketNumber || tck.ticketId}</strong>
                          </span>
                          <span>•</span>
                          <span>Logged {formatEnquiryDate(tck.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span style={{
                        backgroundColor: isResolved ? '#ECFDF5' : isInProgress ? '#FEF3C7' : '#FFF1F2',
                        border: isResolved ? '1px solid #A7F3D0' : isInProgress ? '1px solid #FDE68A' : '1px solid #FECDD3',
                        color: isResolved ? '#059669' : isInProgress ? '#B45309' : '#E11D48',
                        padding: '4px 11px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <span
                          className="pulse-status-dot"
                          style={{ backgroundColor: isResolved ? '#059669' : isInProgress ? '#D97706' : '#E11D48' }}
                        />
                        {tck.status || 'Open'}
                      </span>
                      <span style={{
                        background: 'linear-gradient(135deg, #FAF5EA 0%, #F5E8CD 100%)',
                        border: '1px solid #E8D5B0',
                        color: '#92400E',
                        padding: '4px 11px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: 800
                      }}>
                        {tck.priority || 'Medium'}
                      </span>
                    </div>
                  </div>

                  {/* Structured Executive Meta Tiles */}
                  {parsed && parsed.details && Object.keys(parsed.details).length > 0 ? (
                    <div style={{
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #EFE4EC',
                      borderRadius: '14px',
                      padding: '14px 16px',
                      margin: '12px 0',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                      gap: '12px',
                      fontSize: '12px'
                    }}>
                      {parsed.details['Target Industry'] && (
                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px 12px', borderRadius: '10px', border: '1px solid #F1E8EE' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            <Building2 size={12} color="#2563EB" /> Target Industry
                          </span>
                          <strong style={{ color: '#0F172A', fontSize: '12.5px', display: 'block', marginTop: '3px' }}>
                            {parsed.details['Target Industry']}
                          </strong>
                        </div>
                      )}
                      {parsed.details['Scope'] && (
                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px 12px', borderRadius: '10px', border: '1px solid #F1E8EE' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            <Layers size={12} color="#7C3AED" /> Service Scope
                          </span>
                          <strong style={{ color: '#0F172A', fontSize: '12.5px', display: 'block', marginTop: '3px' }}>
                            {parsed.details['Scope']}
                          </strong>
                        </div>
                      )}
                      {parsed.details['Contact Person'] && (
                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px 12px', borderRadius: '10px', border: '1px solid #F1E8EE' }}>
                          <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            <User size={12} color="#803160" /> Lead Contact
                          </span>
                          <strong style={{ color: '#3E103E', fontSize: '12.5px', display: 'block', marginTop: '3px' }}>
                            {parsed.details['Contact Person']}
                          </strong>
                        </div>
                      )}
                      {parsed.details['Company'] && (
                        <div style={{ backgroundColor: '#FFFFFF', padding: '10px 12px', borderRadius: '10px', border: '1px solid #F1E8EE' }}>
                          <span style={{ color: '#64748B', display: 'block', fontWeight: 700, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            Organization
                          </span>
                          <strong style={{ color: '#0F172A', fontSize: '12.5px', display: 'block', marginTop: '3px' }}>
                            {parsed.details['Company']}
                          </strong>
                        </div>
                      )}
                      {parsed.details['Budget'] && (
                        <div style={{ backgroundColor: '#ECFDF5', padding: '10px 12px', borderRadius: '10px', border: '1px solid #A7F3D0' }}>
                          <span style={{ color: '#065F46', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            <IndianRupee size={12} color="#059669" /> Budget Allocation
                          </span>
                          <strong style={{ color: '#047857', fontSize: '14px', fontWeight: 900, display: 'block', marginTop: '3px' }}>
                            {parsed.details['Budget']}
                          </strong>
                        </div>
                      )}
                      {parsed.details['Timeline'] && (
                        <div style={{ backgroundColor: '#FAF5EA', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E8D5B0' }}>
                          <span style={{ color: '#92400E', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, fontSize: '10.5px', textTransform: 'uppercase' }}>
                            <Clock size={12} color="#B58A45" /> Target Delivery
                          </span>
                          <strong style={{ color: '#92400E', fontSize: '13px', fontWeight: 900, display: 'block', marginTop: '3px' }}>
                            {parsed.details['Timeline']}
                          </strong>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Requirements Note */}
                  <div style={{ marginTop: '10px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#803160', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <FileText size={12} color="#803160" /> Requirement Brief
                    </span>
                    <div style={{
                      fontSize: '13px',
                      color: '#1E293B',
                      lineHeight: '1.55',
                      margin: '6px 0 0',
                      backgroundColor: '#FCFAFC',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #F0E4EC',
                      borderLeft: '3.5px solid #803160',
                      fontWeight: 500
                    }}>
                      {parsed?.reqText || tck.description || 'Detailed specifications logged with assigned technical manager.'}
                    </div>
                  </div>
                </div>

                {/* Footer Info & CRUD Action Buttons (Edit & Delete) */}
                <div style={{
                  borderTop: '1px solid #F2E8EE',
                  paddingTop: '14px',
                  marginTop: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                  fontSize: '11.5px',
                  color: '#64748B'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#059669', fontWeight: 700 }}>
                    <CheckCircle2 size={14} color="#16A36A" />
                    <span>Synced in Enterprise CRM Database</span>
                  </div>

                  {/* Edit and Delete Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(tck)}
                      className="btn-hover-lift"
                      style={{
                        background: 'linear-gradient(135deg, #FAF5EA 0%, #F5E8CD 100%)',
                        border: '1px solid #E8D5B0',
                        color: '#92400E',
                        borderRadius: '9px',
                        padding: '7px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                      title="Edit Enquiry Scope"
                    >
                      <Edit3 size={13} />
                      <span>Edit Enquiry</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(tck._id, tck.subject || tck.title)}
                      className="btn-hover-lift"
                      style={{
                        backgroundColor: '#FFF1F2',
                        border: '1px solid #FECDD3',
                        color: '#E11D48',
                        borderRadius: '9px',
                        padding: '7px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                      title="Delete Enquiry Record"
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. EDIT ENQUIRY MODAL (Luxury Structured Form Matching Enterprise Design) */}
      {editingTicket && (
        <div
          onClick={() => setEditingTicket(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 6, 28, 0.68)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 160,
            padding: '16px',
            boxSizing: 'border-box'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="auth-card-anim"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '720px',
              width: '100%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(62, 16, 62, 0.35)',
              border: '1px solid #F0E4EC',
              overflow: 'hidden'
            }}
          >
            {/* Luxury Deep Wine Header with Gold Trim */}
            <div style={{
              background: 'linear-gradient(135deg, #3E103E 0%, #581845 100%)',
              borderBottom: '2.5px solid #B58A45',
              padding: '16px 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#FFFFFF',
              flexShrink: 0
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={13} color="#D4AF37" />
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Edit Project Enquiry
                  </span>
                  <span style={{ fontSize: '11px', color: '#E4CFDF' }}>•</span>
                  <span style={{
                    fontSize: '10.5px',
                    fontWeight: 800,
                    backgroundColor: 'rgba(255,255,255,0.14)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    padding: '1px 8px',
                    borderRadius: '8px',
                    color: '#FAF5EA'
                  }}>
                    Ref: {editingTicket.ticketNumber || editingTicket.ticketId}
                  </span>
                </div>
                <h3 style={{ margin: '4px 0 0', fontSize: '17px', fontWeight: 900, color: '#FFFFFF' }}>
                  Update Scope, Commercials &amp; Requirement Details
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: '10px',
                  color: '#FFFFFF',
                  width: '34px',
                  height: '34px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Structured Form Body */}
            <form
              onSubmit={handleSaveEdit}
              style={{
                overflowY: 'auto',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Row 1: Enquiry Title */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  <FileText size={13} color="#B58A45" />
                  <span>Enquiry Title / Proposed Deliverable *</span>
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  className="input-focus-glow"
                  placeholder="Enter clear project or requirement title..."
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    backgroundColor: '#FAF7F9',
                    border: '1px solid #F0E4EC',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0E1828',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Row 2: Industry Sector & Engagement Scope */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Building2 size={13} color="#2563EB" />
                    <span>Target Industry Vertical</span>
                  </label>
                  <select
                    value={editIndustry}
                    onChange={(e) => setEditIndustry(e.target.value)}
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      color: '#0E1828',
                      fontWeight: 600,
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {![
                      'Information Technology (IT / SaaS)',
                      'Manufacturing & Industrial Logistics',
                      'Finance, Banking & Fintech',
                      'Retail, E-Commerce & FMCG',
                      'Healthcare & Pharmaceuticals',
                      'Real Estate & Infrastructure',
                      'Education & EdTech Solutions',
                      'Other Enterprise Vertical'
                    ].includes(editIndustry) && editIndustry && (
                      <option value={editIndustry}>{editIndustry}</option>
                    )}
                    <option value="Information Technology (IT / SaaS)">Information Technology (IT / SaaS)</option>
                    <option value="Manufacturing & Industrial Logistics">Manufacturing &amp; Industrial Logistics</option>
                    <option value="Finance, Banking & Fintech">Finance, Banking &amp; Fintech</option>
                    <option value="Retail, E-Commerce & FMCG">Retail, E-Commerce &amp; FMCG</option>
                    <option value="Healthcare & Pharmaceuticals">Healthcare &amp; Pharmaceuticals</option>
                    <option value="Real Estate & Infrastructure">Real Estate &amp; Infrastructure</option>
                    <option value="Education & EdTech Solutions">Education &amp; EdTech Solutions</option>
                    <option value="Other Enterprise Vertical">Other Enterprise Vertical</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Layers size={13} color="#7C3AED" />
                    <span>Required Service / Scope</span>
                  </label>
                  <select
                    value={editScope}
                    onChange={(e) => setEditScope(e.target.value)}
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      color: '#0E1828',
                      fontWeight: 600,
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {![
                      'Custom Software / Web App',
                      'Enterprise CRM & ERP Development',
                      'Mobile Application (Android / iOS)',
                      'Cloud Migration & DevOps SLA',
                      'Dedicated Engineering Squad SLA',
                      'Technical Consulting & Audit'
                    ].includes(editScope) && editScope && (
                      <option value={editScope}>{editScope}</option>
                    )}
                    <option value="Custom Software / Web App">Custom Software / Web App</option>
                    <option value="Enterprise CRM & ERP Development">Enterprise CRM &amp; ERP Development</option>
                    <option value="Mobile Application (Android / iOS)">Mobile Application (Android / iOS)</option>
                    <option value="Cloud Migration & DevOps SLA">Cloud Migration &amp; DevOps SLA</option>
                    <option value="Dedicated Engineering Squad SLA">Dedicated Engineering Squad SLA</option>
                    <option value="Technical Consulting & Audit">Technical Consulting &amp; Audit</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Contact Person & Organization */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <User size={13} color="#803160" />
                    <span>Lead Person / Contact Name</span>
                  </label>
                  <input
                    type="text"
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    placeholder="e.g. Rajesh Sharma"
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Building2 size={13} color="#803160" />
                    <span>Organization / Company</span>
                  </label>
                  <input
                    type="text"
                    value={editCompany}
                    onChange={(e) => setEditCompany(e.target.value)}
                    placeholder="e.g. Sharma Infotech Pvt Ltd"
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 4: Email & Mobile */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Mail size={13} color="#803160" />
                    <span>Work Email</span>
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Phone size={13} color="#16A36A" />
                    <span>Mobile Number</span>
                  </label>
                  <input
                    type="text"
                    value={editMobile}
                    onChange={(e) => setEditMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 5: Budget, Timeline, Priority & Status */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <IndianRupee size={13} color="#16A36A" />
                    <span>Budget (INR)</span>
                  </label>
                  <input
                    type="number"
                    value={editBudget}
                    onChange={(e) => setEditBudget(e.target.value)}
                    step={5000}
                    placeholder="150000"
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 10px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#065F46',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Clock size={13} color="#D97706" />
                    <span>Timeline</span>
                  </label>
                  <select
                    value={editTimeline}
                    onChange={(e) => setEditTimeline(e.target.value)}
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 10px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#0E1828',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {![
                      'Urgent (Within 2 Weeks)',
                      '1 to 2 Months',
                      '3 to 6 Months',
                      'Long Term (> 6 Months)'
                    ].includes(editTimeline) && editTimeline && (
                      <option value={editTimeline}>{editTimeline}</option>
                    )}
                    <option value="Urgent (Within 2 Weeks)">Urgent (2 Weeks)</option>
                    <option value="1 to 2 Months">1 to 2 Months</option>
                    <option value="3 to 6 Months">3 to 6 Months</option>
                    <option value="Long Term (> 6 Months)">Long Term (&gt; 6 Mo)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Priority Level
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 10px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#803160',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {!['Critical', 'High', 'Medium', 'Low'].includes(editPriority) && editPriority && (
                      <option value={editPriority}>{editPriority}</option>
                    )}
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="input-focus-glow"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #F0E4EC',
                      borderRadius: '10px',
                      padding: '9px 10px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: editStatus === 'Resolved' ? '#059669' : '#0E1828',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Clean Requirement Brief Textarea (ONLY Requirements Text, No Raw Metadata Clutter) */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  <span>Requirement Brief &amp; Scope Notes *</span>
                  <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#803160' }}>Clean Structured Sync</span>
                </label>
                <textarea
                  rows={4}
                  value={editReqNotes}
                  onChange={(e) => setEditReqNotes(e.target.value)}
                  required
                  placeholder="Describe updated features, deliverables, or special notes..."
                  className="input-focus-glow"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    backgroundColor: '#FAF7F9',
                    border: '1px solid #F0E4EC',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '12.5px',
                    lineHeight: '1.55',
                    color: '#0E1828',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Action Footer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: '1px solid #F0E4EC',
                paddingTop: '16px',
                marginTop: '4px',
                gap: '10px',
                flexWrap: 'wrap'
              }}>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                  Changes sync directly with CRM &amp; Account Lead
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setEditingTicket(null)}
                    style={{
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #E2E8F0',
                      color: '#64748B',
                      padding: '9px 18px',
                      borderRadius: '10px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-hover-lift"
                    style={{
                      background: 'linear-gradient(135deg, #9C3E77 0%, #803160 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      padding: '9px 22px',
                      borderRadius: '10px',
                      fontSize: '12.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(128, 49, 96, 0.3)'
                    }}
                  >
                    <Check size={15} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
