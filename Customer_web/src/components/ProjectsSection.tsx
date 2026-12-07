import React, { useState } from 'react';
import { EmptyStateCard } from './EmptyStateCard';
import {
  CheckCircle2,
  Clock,
  Briefcase,
  Sparkles,
  Plus,
  Search,
  Edit3,
  X,
  Check,
  ShieldCheck,
  IndianRupee,
  Calendar,
  TrendingUp,
  Layers,
  RotateCcw,
  FileText,
  ExternalLink,
  GitPullRequest,
  User,
  AlertCircle
} from 'lucide-react';

export interface MilestoneItem {
  _id?: string;
  title: string;
  sprintTag?: string;
  deliverableUrl?: string;
  releaseNotes?: string;
  status: 'Pending' | 'In Progress' | 'Ready for Review' | 'Changes Requested' | 'Completed';
  dueDate?: string;
  clientReview?: {
    decision?: string;
    reviewedByName?: string;
    reviewedByMobile?: string;
    reviewedAt?: string;
    comment?: string;
  };
}

export interface ProjectFormPayload {
  name: string;
  description: string;
  deliveryLeadName?: string;
  currentSprint?: string;
  stagingUrl?: string;
  repositoryOrDocsUrl?: string;
  budget: number;
  expectedCompletionDate: string;
  priority: string;
  status: string;
  milestones: MilestoneItem[];
}

interface ProjectsSectionProps {
  projects: any[];
  completedProjects?: any[];
  title?: string;
  customerName?: string;
  customerMobile?: string;
  onViewAll?: () => void;
  showViewAll?: boolean;
  enableFullManagement?: boolean;
  onCreateProject?: (payload: ProjectFormPayload) => Promise<void> | void;
  onUpdateProject?: (
    id: string,
    payload: Partial<ProjectFormPayload> & { progress?: number }
  ) => Promise<void> | void;
  onReviewMilestone?: (
    projectId: string,
    milestoneId: string,
    decision: 'Approved' | 'Changes Requested',
    comment: string
  ) => Promise<void> | void;
  onRequestChange?: (
    projectId: string,
    payload: { title: string; description: string; priority: string }
  ) => Promise<void> | void;
  onApproveProject?: (id: string, isApproved: boolean, feedback: string) => Promise<void> | void;
}

const DELIVERY_STAGES = [
  { key: 'Planning', label: '1. Discovery & Plan' },
  { key: 'In Progress', label: '2. Sprint Build' },
  { key: 'Under Review', label: '3. Client UAT' },
  { key: 'Completed', label: '4. Live Sign-Off' },
];

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects = [],
  completedProjects = [],
  title = 'Ongoing Engagements & Sprints',
  customerName = 'Client',
  customerMobile = '',
  onViewAll,
  showViewAll = true,
  enableFullManagement = false,
  onCreateProject,
  onUpdateProject,
  onReviewMilestone,
  onRequestChange,
  onApproveProject,
}) => {
  const safeCustomerName = customerName && customerName !== 'Na' ? customerName : 'Client';
  const safeCustomerMobile = customerMobile && customerMobile !== 'Na' ? customerMobile : '';

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');

  // Create / Edit Project Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formLead, setFormLead] = useState('Vikram Mehta (Delivery Lead)');
  const [formSprint, setFormSprint] = useState('Sprint 1 • Core Architecture & Portal');
  const [formStagingUrl, setFormStagingUrl] = useState('');
  const [formDocsUrl, setFormDocsUrl] = useState('');
  const [formBudget, setFormBudget] = useState('150000');
  const [formTargetDate, setFormTargetDate] = useState('');
  const [formPriority, setFormPriority] = useState('High');
  const [formStatus, setFormStatus] = useState('In Progress');
  const [formMilestones, setFormMilestones] = useState<MilestoneItem[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  // Per-Milestone Client UAT Review Modal
  const [reviewContext, setReviewContext] = useState<{
    project: any;
    milestone: any;
    milestoneKey: string;
    decision: 'Approved' | 'Changes Requested';
  } | null>(null);
  const [reviewComment, setReviewComment] = useState('');

  // Formal Scope Change Request Modal
  const [changeRequestProject, setChangeRequestProject] = useState<any>(null);
  const [crTitle, setCrTitle] = useState('');
  const [crPriority, setCrPriority] = useState('Medium');
  const [crDesc, setCrDesc] = useState('');

  // Final Project UAT Sign-off Modal
  const [approvingProject, setApprovingProject] = useState<any>(null);
  const [approvalFeedback, setApprovalFeedback] = useState('');

  const allProjects = enableFullManagement
    ? [
        ...(projects || []),
        ...(completedProjects || []).filter(
          (cp) => !(projects || []).some((ap) => ap._id === cp._id || ap.projectId === cp.projectId)
        ),
      ]
    : projects || [];

  const formatDate = (raw?: string) => {
    if (!raw) return 'On Track';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getStageIndex = (status?: string) => {
    if (status === 'Completed') return 3;
    if (status === 'Under Review') return 2;
    if (status === 'In Progress' || status === 'On Hold') return 1;
    return 0;
  };

  const filteredProjects = allProjects.filter((prj) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (prj.name || '').toLowerCase().includes(q) ||
      (prj.projectId || '').toLowerCase().includes(q) ||
      (prj.currentSprint || '').toLowerCase().includes(q) ||
      (prj.milestones || []).some((m: any) => (m.title || m.name || '').toLowerCase().includes(q));

    const matchesStatus =
      selectedStatus === 'All' || (prj.status || '').toLowerCase() === selectedStatus.toLowerCase();

    const matchesPriority =
      selectedPriority === 'All' || (prj.priority || 'Medium').toLowerCase() === selectedPriority.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // KPI Metrics
  const totalCount = allProjects.length;
  const completedCount = allProjects.filter(
    (p) => p.status === 'Completed' || p.customerApproval?.isApproved
  ).length;
  const reviewPendingCount = allProjects.reduce(
    (acc, p) =>
      acc +
      (p.milestones || []).filter((m: any) => m.status === 'Ready for Review' || p.status === 'Under Review').length,
    0
  );
  const avgProgress =
    totalCount > 0
      ? Math.round(allProjects.reduce((acc, p) => acc + (Number(p.progress) || 0), 0) / totalCount)
      : 0;

  const hasFilters = Boolean(searchTerm.trim() || selectedStatus !== 'All' || selectedPriority !== 'All');

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormName('');
    setFormDesc('');
    setFormLead('Vikram Mehta (Delivery Lead)');
    setFormSprint('Sprint 1 • Discovery & Core Build');
    setFormStagingUrl('https://staging-crm-preview.vercel.app');
    setFormDocsUrl('');
    setFormBudget('150000');
    setFormTargetDate('');
    setFormPriority('High');
    setFormStatus('Under Review');
    setFormMilestones([
      {
        title: 'UI/UX Architecture & Wireframe Sign-off',
        sprintTag: 'Sprint 1',
        status: 'Ready for Review',
        releaseNotes: 'Design system, Wine & Gold layout, and navigation flows ready for UAT.',
      },
      {
        title: 'Core API & Multi-Tenant DB Deployment',
        sprintTag: 'Sprint 2',
        status: 'In Progress',
        releaseNotes: 'MongoDB Atlas integration and REST API verification.',
      },
      {
        title: 'Production UAT & Final Handover',
        sprintTag: 'Sprint 3',
        status: 'Pending',
      },
    ]);
    setNewMilestoneTitle('');
    setModalOpen(true);
  };

  const handleOpenEdit = (prj: any) => {
    setEditingProject(prj);
    setFormName(prj.name || '');
    setFormDesc(prj.description || '');
    setFormLead(prj.deliveryLeadName || 'Vikram Mehta (Delivery Lead)');
    setFormSprint(prj.currentSprint || 'Sprint 1 • Core Build');
    setFormStagingUrl(prj.stagingUrl || '');
    setFormDocsUrl(prj.repositoryOrDocsUrl || '');
    setFormBudget(String(prj.budget ?? 0));
    setFormTargetDate(prj.expectedCompletionDate ? String(prj.expectedCompletionDate).slice(0, 10) : '');
    setFormPriority(prj.priority || 'Medium');
    setFormStatus(prj.status || 'In Progress');
    setFormMilestones(
      Array.isArray(prj.milestones)
        ? prj.milestones.map((m: any, idx: number) => ({
            _id: m._id,
            title: m.title || m.name || '',
            sprintTag: m.sprintTag || `Sprint ${idx + 1}`,
            deliverableUrl: m.deliverableUrl || '',
            releaseNotes: m.releaseNotes || '',
            status: m.status || (m.completed ? 'Completed' : 'Pending'),
            dueDate: m.dueDate ? String(m.dueDate).slice(0, 10) : '',
            clientReview: m.clientReview,
          }))
        : []
    );
    setNewMilestoneTitle('');
    setModalOpen(true);
  };

  const handleAddFormMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    setFormMilestones((prev) => [
      ...prev,
      {
        title: newMilestoneTitle.trim(),
        sprintTag: `Sprint ${prev.length + 1}`,
        status: 'Ready for Review',
      },
    ]);
    setNewMilestoneTitle('');
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const payload: ProjectFormPayload = {
      name: formName.trim(),
      description: formDesc.trim(),
      deliveryLeadName: formLead.trim(),
      currentSprint: formSprint.trim(),
      stagingUrl: formStagingUrl.trim(),
      repositoryOrDocsUrl: formDocsUrl.trim(),
      budget: Number(formBudget) || 0,
      expectedCompletionDate: formTargetDate,
      priority: formPriority,
      status: formStatus,
      milestones: formMilestones.filter((m) => m.title.trim()),
    };

    if (editingProject && onUpdateProject) {
      await onUpdateProject(editingProject._id || editingProject.projectId, payload);
    } else if (onCreateProject) {
      await onCreateProject(payload);
    }

    setModalOpen(false);
    setEditingProject(null);
  };

  const handleSubmitMilestoneReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewContext || !onReviewMilestone) return;
    await onReviewMilestone(
      reviewContext.project._id || reviewContext.project.projectId,
      reviewContext.milestoneKey,
      reviewContext.decision,
      reviewComment.trim()
    );
    setReviewContext(null);
    setReviewComment('');
  };

  const handleSubmitChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeRequestProject || !onRequestChange || !crTitle.trim() || !crDesc.trim()) return;
    await onRequestChange(changeRequestProject._id || changeRequestProject.projectId, {
      title: crTitle.trim(),
      description: crDesc.trim(),
      priority: crPriority,
    });
    setChangeRequestProject(null);
    setCrTitle('');
    setCrDesc('');
    setCrPriority('Medium');
  };

  const handleConfirmFinalApproval = async (e: React.FormEvent, isApproved: boolean) => {
    e.preventDefault();
    if (!approvingProject || !onApproveProject) return;
    await onApproveProject(approvingProject._id || approvingProject.projectId, isApproved, approvalFeedback.trim());
    setApprovingProject(null);
    setApprovalFeedback('');
  };

  // Compact Home Dashboard Preview Empty State
  if (!enableFullManagement && (!allProjects || allProjects.length === 0)) {
    return (
      <EmptyStateCard
        icon="projects"
        title="No Active Engagements Yet"
        subtitle="Once your proposal is accepted, live delivery sprints, staging previews, and UAT approvals appear here."
        actionText={onViewAll ? 'Open Deliverables Workspace' : undefined}
        onAction={onViewAll}
      />
    );
  }

  return (
    <div>
      {/* 1. REAL-WORLD EXECUTIVE HEADER BANNER */}
      {enableFullManagement ? (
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
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: 'linear-gradient(90deg, #3E103E 0%, #2563EB 55%, #B58A45 100%)',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FAF5EA',
                boxShadow: '0 4px 12px rgba(62, 16, 62, 0.25)',
                flexShrink: 0,
              }}
            >
              <Briefcase size={22} />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
                  {title}
                </h2>
                <span
                  style={{
                    backgroundColor: '#FAF5EA',
                    border: '1px solid #E8D5B0',
                    color: '#92400E',
                    padding: '3px 10px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Sparkles size={11} color="#B58A45" /> Client Delivery &amp; UAT Portal
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
                Review staging builds, approve sprint milestones (UAT), or submit formal scope change requests
              </p>
            </div>
          </div>

          {onCreateProject && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="btn-hover-lift"
              style={{
                background: 'linear-gradient(135deg, #9C3E77 0%, #3E103E 100%)',
                border: '1px solid rgba(181, 138, 69, 0.45)',
                color: '#FFFFFF',
                borderRadius: '12px',
                padding: '11px 20px',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(62, 16, 62, 0.28)',
              }}
            >
              <Plus size={16} color="#F5E8CD" />
              <span>Request New Engagement</span>
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#0E1828', margin: 0 }}>{title}</h3>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
              Live delivery lifecycle, staging previews, and milestone UAT status
            </p>
          </div>
          {showViewAll && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="btn-hover-lift"
              style={{
                background: '#FAF2F7',
                border: '1px solid #E8D2E2',
                color: '#803160',
                fontWeight: 800,
                fontSize: '12px',
                padding: '6px 14px',
                borderRadius: '20px',
                cursor: 'pointer',
              }}
            >
              View All ({allProjects.length}) →
            </button>
          )}
        </div>
      )}

      {/* 2. KPI SUMMARY STRIP & SEARCH (Full Management Mode) */}
      {enableFullManagement && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '20px',
            }}
          >
            <div
              className="enquiry-metric-pill"
              style={{
                background: 'linear-gradient(145deg, #FFFFFF 0%, #FAF2F7 100%)',
                borderRadius: '16px',
                border: '1px solid #F0E0EB',
                padding: '18px 20px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(128,49,96,0.05)',
              }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #3E103E, #803160)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Contracted Projects
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#FAF2F7', border: '1px solid #E8D2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#803160' }}>
                  <Layers size={15} />
                </div>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#3E103E', marginTop: '6px' }}>{totalCount}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#803160', marginTop: '2px' }}>Active Client Portfolio</div>
            </div>

            <div
              className="enquiry-metric-pill"
              style={{
                background: 'linear-gradient(145deg, #FFFFFF 0%, #EFF6FF 100%)',
                borderRadius: '16px',
                border: '1px solid #DBEAFE',
                padding: '18px 20px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(37,99,235,0.05)',
              }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #2563EB, #60A5FA)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#1E40AF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Pending Client UAT
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#DBEAFE', border: '1px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                  <Clock size={15} />
                </div>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#1E3A8A', marginTop: '6px' }}>{reviewPendingCount}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#2563EB', marginTop: '2px' }}>Awaiting Your Approval</div>
            </div>

            <div
              className="enquiry-metric-pill"
              style={{
                background: 'linear-gradient(145deg, #FFFFFF 0%, #FFFDF5 100%)',
                borderRadius: '16px',
                border: '1px solid #FDE68A',
                padding: '18px 20px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(181,138,69,0.05)',
              }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #B58A45, #E2BE76)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Delivery Completion
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#FEF3C7', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#B45309' }}>
                  <TrendingUp size={15} />
                </div>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#92400E', marginTop: '6px' }}>{avgProgress}%</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#B58A45', marginTop: '2px' }}>Verified UAT Progress</div>
            </div>

            <div
              className="enquiry-metric-pill"
              style={{
                background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
                borderRadius: '16px',
                border: '1px solid #BBF7D0',
                padding: '18px 20px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(22,163,106,0.05)',
              }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.5px', background: 'linear-gradient(90deg, #16A36A, #34D399)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#065F46', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Signed Off &amp; Live
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#D1FAE5', border: '1px solid #A7F3D0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
                  <ShieldCheck size={15} />
                </div>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#065F46', marginTop: '6px' }}>{completedCount}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#059669', marginTop: '2px' }}>Production Handover Done</div>
            </div>
          </div>

          <div
            style={{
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
              boxShadow: '0 4px 14px rgba(62, 16, 62, 0.04)',
            }}
          >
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
                flex: '1 1 260px',
              }}
            >
              <Search size={15} color="#803160" />
              <input
                type="text"
                placeholder="Search deliverables by project name, PRJ ID, sprint, or milestone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#0E1828',
                  width: '100%',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Stage:</span>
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
                    cursor: 'pointer',
                  }}
                >
                  <option value="All">All Stages</option>
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Under Review">Under Review</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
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
                    cursor: 'pointer',
                  }}
                >
                  <option value="All">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedStatus('All');
                    setSelectedPriority('All');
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
                    gap: '4px',
                  }}
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* 3. PROJECT DELIVERABLE CARDS */}
      {filteredProjects.length === 0 ? (
        <EmptyStateCard
          icon="projects"
          title={allProjects.length === 0 ? 'No Active Contract Deliverables Yet' : 'No Matching Deliverables Found'}
          subtitle={
            allProjects.length === 0
              ? 'When your proposal is approved, sprint releases, staging preview links, UAT approvals, and scope change requests appear here.'
              : 'No engagements match your active search or stage filter.'
          }
          actionText={allProjects.length === 0 && onCreateProject ? '+ Request New Engagement' : undefined}
          onAction={allProjects.length === 0 && onCreateProject ? handleOpenCreate : undefined}
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              enableFullManagement && filteredProjects.length === 1
                ? 'minmax(0, 1fr)'
                : 'repeat(auto-fill, minmax(min(100%, 430px), 1fr))',
            gap: '20px',
          }}
        >
          {filteredProjects.map((item, idx) => {
            const isCompleted = item.status === 'Completed' || item.customerApproval?.isApproved;
            const isReview = item.status === 'Under Review';
            const barGradient = isCompleted
              ? 'linear-gradient(90deg, #16A36A 0%, #34D399 100%)'
              : idx % 2 === 0
              ? 'linear-gradient(90deg, #3E103E 0%, #803160 65%, #B58A45 100%)'
              : 'linear-gradient(90deg, #1D4ED8 0%, #3B82F6 100%)';

            const accentColor = isCompleted ? '#059669' : idx % 2 === 0 ? '#803160' : '#2563EB';
            const badgeBg = isCompleted ? '#ECFDF5' : isReview ? '#FEF3C7' : idx % 2 === 0 ? '#FAF2F7' : '#EFF6FF';
            const badgeColor = isCompleted ? '#047857' : isReview ? '#B45309' : accentColor;
            const badgeBorder = isCompleted ? '#A7F3D0' : isReview ? '#FDE68A' : idx % 2 === 0 ? '#E8D2E2' : '#BFDBFE';
            const cardKey = item._id || item.projectId;
            const progressVal = Math.max(0, Math.min(100, Number(item.progress) || 0));
            const activeStageIdx = getStageIndex(item.status);
            const changeReqs = Array.isArray(item.changeRequests) ? item.changeRequests : [];

            return (
              <div
                key={cardKey}
                className="enquiry-card-anim"
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFBFD 100%)',
                  borderRadius: '20px',
                  padding: '24px',
                  border: '1px solid #EEDCE8',
                  boxShadow: '0 6px 22px rgba(62, 16, 62, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: barGradient }} />

                <div>
                  {/* Header Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '200px' }}>
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '12px',
                          backgroundColor: badgeBg,
                          border: `1px solid ${badgeBorder}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: accentColor,
                          flexShrink: 0,
                        }}
                      >
                        <Briefcase size={20} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <span style={{ fontSize: '17px', fontWeight: 900, color: '#0F172A', display: 'block', letterSpacing: '-0.2px' }}>
                          {item.name}
                        </span>
                        <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span>ID: <strong style={{ color: '#803160' }}>{item.projectId}</strong></span>
                          {item.currentSprint && (
                            <>
                              <span>•</span>
                              <span style={{ color: '#2563EB', fontWeight: 700 }}>{item.currentSprint}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          backgroundColor: badgeBg,
                          border: `1px solid ${badgeBorder}`,
                          color: badgeColor,
                          padding: '4px 11px',
                          borderRadius: '20px',
                          fontSize: '11px',
                          fontWeight: 800,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <span className="pulse-status-dot" style={{ backgroundColor: badgeColor }} />
                        {item.status || 'In Progress'}
                      </span>

                      {item.priority && (
                        <span
                          style={{
                            background: 'linear-gradient(135deg, #FAF5EA 0%, #F5E8CD 100%)',
                            border: '1px solid #E8D5B0',
                            color: '#92400E',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '10.5px',
                            fontWeight: 800,
                          }}
                        >
                          {item.priority}
                        </span>
                      )}

                      {item.customerApproval?.isApproved && (
                        <span
                          style={{
                            backgroundColor: '#ECFDF5',
                            border: '1px solid #A7F3D0',
                            color: '#047857',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <ShieldCheck size={12} /> Client Signed Off
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Delivery Lifecycle Stepper (Industry Standard Phase Tracker) */}
                  {enableFullManagement && (
                    <div
                      style={{
                        backgroundColor: '#FCFAFC',
                        border: '1px solid #EFE4EC',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        marginBottom: '12px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                        gap: '8px',
                      }}
                    >
                      {DELIVERY_STAGES.map((stg, sIdx) => {
                        const done = sIdx < activeStageIdx || isCompleted;
                        const current = sIdx === activeStageIdx && !isCompleted;
                        return (
                          <div
                            key={stg.key}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 8px',
                              borderRadius: '8px',
                              backgroundColor: done ? '#ECFDF5' : current ? '#FAF2F7' : '#FFFFFF',
                              border: done ? '1px solid #BBF7D0' : current ? '1px solid #E8D2E2' : '1px solid #F1F5F9',
                            }}
                          >
                            <span
                              style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                backgroundColor: done ? '#16A36A' : current ? '#803160' : '#CBD5E1',
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: done || current ? 800 : 600,
                                color: done ? '#065F46' : current ? '#803160' : '#94A3B8',
                              }}
                            >
                              {stg.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Delivery Lead & Staging Preview Links Bar */}
                  {enableFullManagement && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '10px',
                        marginBottom: '12px',
                        padding: '10px 14px',
                        backgroundColor: '#FAF7F9',
                        borderRadius: '12px',
                        border: '1px solid #F0E4EC',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155' }}>
                        <User size={14} color="#803160" />
                        <span>
                          Delivery Lead: <strong style={{ color: '#0F172A' }}>{item.deliveryLeadName || 'Vikram Mehta (Delivery Lead)'}</strong>
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {item.stagingUrl && (
                          <a
                            href={item.stagingUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              backgroundColor: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              color: '#1D4ED8',
                              padding: '4px 10px',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: 800,
                              textDecoration: 'none',
                            }}
                          >
                            <span>Staging Preview</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                        {item.repositoryOrDocsUrl && (
                          <a
                            href={item.repositoryOrDocsUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              backgroundColor: '#FAF5EA',
                              border: '1px solid #E8D5B0',
                              color: '#92400E',
                              padding: '4px 10px',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: 800,
                              textDecoration: 'none',
                            }}
                          >
                            <span>Tech Specs / Docs</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Scope Description */}
                  {item.description && (
                    <p
                      style={{
                        fontSize: '12.5px',
                        color: '#475569',
                        lineHeight: '1.5',
                        margin: '0 0 12px',
                        backgroundColor: '#FCFAFC',
                        padding: '9px 12px',
                        borderRadius: '10px',
                        border: '1px solid #F1E8EE',
                      }}
                    >
                      {item.description}
                    </p>
                  )}

                  {/* Sprint Delivery Progress Bar */}
                  <div style={{ margin: '12px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                      <span>Sprint Delivery Progress</span>
                      <span style={{ color: accentColor, fontWeight: 900 }}>{progressVal}% Completed</span>
                    </div>
                    <div style={{ height: '10px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                      <div
                        style={{
                          width: `${progressVal}%`,
                          height: '100%',
                          background: barGradient,
                          borderRadius: '999px',
                          transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Real-Industry Milestones & Client UAT Sign-off Checkpoints */}
                  <div
                    style={{
                      backgroundColor: '#FAF7F9',
                      border: '1px solid #EFE4EC',
                      borderRadius: '14px',
                      padding: '14px',
                      margin: '12px 0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#3E103E', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                        Sprint Deliverables &amp; UAT Sign-Off ({(item.milestones || []).filter((m: any) => m.status === 'Completed').length}/{(item.milestones || []).length})
                      </span>
                      {enableFullManagement && (
                        <span style={{ fontSize: '10.5px', color: '#803160', fontWeight: 700 }}>
                          Approve or request revisions per milestone
                        </span>
                      )}
                    </div>

                    {item.milestones && item.milestones.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {item.milestones.map((ms: any, mIdx: number) => {
                          const isDone = ms.status === 'Completed' || ms.completed;
                          const isChangesReq = ms.status === 'Changes Requested';
                          const isReadyReview = ms.status === 'Ready for Review';
                          const msKey = ms._id || String(mIdx);

                          return (
                            <div
                              key={msKey}
                              style={{
                                backgroundColor: '#FFFFFF',
                                padding: '10px 14px',
                                borderRadius: '10px',
                                border: isDone
                                  ? '1px solid #BBF7D0'
                                  : isChangesReq
                                  ? '1px solid #FECDD3'
                                  : isReadyReview
                                  ? '1px solid #FDE68A'
                                  : '1px solid #F0E4EC',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '180px' }}>
                                  {isDone ? (
                                    <CheckCircle2 size={16} color="#16A36A" />
                                  ) : isChangesReq ? (
                                    <AlertCircle size={16} color="#E11D48" />
                                  ) : (
                                    <Clock size={16} color={isReadyReview ? '#D97706' : '#64748B'} />
                                  )}
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                      {ms.sprintTag && (
                                        <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#FAF2F7', color: '#803160', padding: '1px 6px', borderRadius: '6px' }}>
                                          {ms.sprintTag}
                                        </span>
                                      )}
                                      <span style={{ fontSize: '12.5px', color: '#0F172A', fontWeight: 800 }}>
                                        {ms.title || ms.name}
                                      </span>
                                    </div>
                                    {ms.releaseNotes && (
                                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                                        {ms.releaseNotes}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  <span
                                    style={{
                                      fontSize: '10.5px',
                                      fontWeight: 800,
                                      padding: '3px 9px',
                                      borderRadius: '8px',
                                      backgroundColor: isDone
                                        ? '#ECFDF5'
                                        : isChangesReq
                                        ? '#FFF1F2'
                                        : isReadyReview
                                        ? '#FEF3C7'
                                        : '#F1F5F9',
                                      color: isDone
                                        ? '#059669'
                                        : isChangesReq
                                        ? '#E11D48'
                                        : isReadyReview
                                        ? '#B45309'
                                        : '#475569',
                                    }}
                                  >
                                    {ms.status || 'Pending'}
                                  </span>

                                  {enableFullManagement && onReviewMilestone && !isDone && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setReviewContext({
                                            project: item,
                                            milestone: ms,
                                            milestoneKey: msKey,
                                            decision: 'Approved',
                                          });
                                          setReviewComment('');
                                        }}
                                        style={{
                                          backgroundColor: '#16A36A',
                                          color: '#FFFFFF',
                                          border: 'none',
                                          borderRadius: '7px',
                                          padding: '4px 9px',
                                          fontSize: '10.5px',
                                          fontWeight: 800,
                                          cursor: 'pointer',
                                        }}
                                      >
                                        ✓ Approve UAT
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setReviewContext({
                                            project: item,
                                            milestone: ms,
                                            milestoneKey: msKey,
                                            decision: 'Changes Requested',
                                          });
                                          setReviewComment('');
                                        }}
                                        style={{
                                          backgroundColor: '#FFF1F2',
                                          color: '#E11D48',
                                          border: '1px solid #FECDD3',
                                          borderRadius: '7px',
                                          padding: '4px 9px',
                                          fontSize: '10.5px',
                                          fontWeight: 800,
                                          cursor: 'pointer',
                                        }}
                                      >
                                        Request Changes
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>

                              {ms.clientReview?.reviewedByName && (
                                <div style={{ fontSize: '11px', color: isChangesReq ? '#BE123C' : '#047857', backgroundColor: isChangesReq ? '#FFF1F2' : '#ECFDF5', padding: '4px 8px', borderRadius: '6px' }}>
                                  <strong>{ms.clientReview.decision}</strong> by {ms.clientReview.reviewedByName}
                                  {ms.clientReview.reviewedByMobile ? ` (${ms.clientReview.reviewedByMobile})` : ''}
                                  {ms.clientReview.comment ? ` — "${ms.clientReview.comment}"` : ''}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: '#64748B', fontStyle: 'italic' }}>
                        Awaiting sprint milestone breakdown from Delivery Lead.
                      </div>
                    )}
                  </div>

                  {/* Scope Change Requests Log (if any) */}
                  {enableFullManagement && changeReqs.length > 0 && (
                    <div style={{ backgroundColor: '#FFFDF5', border: '1px solid #FDE68A', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <GitPullRequest size={13} /> Scope Change Requests ({changeReqs.length})
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {changeReqs.map((cr: any, cIdx: number) => (
                          <div key={cr._id || cIdx} style={{ backgroundColor: '#FFFFFF', border: '1px solid #F5E8CD', borderRadius: '8px', padding: '8px 10px', fontSize: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <strong style={{ color: '#0F172A' }}>
                                <span style={{ color: '#B58A45' }}>{cr.requestId}:</span> {cr.title}
                              </strong>
                              <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#FEF3C7', color: '#92400E', padding: '2px 7px', borderRadius: '6px' }}>
                                {cr.status || 'Submitted'}
                              </span>
                            </div>
                            <div style={{ color: '#475569', fontSize: '11.5px', marginTop: '2px' }}>{cr.description}</div>
                            {(cr.requestedByName || cr.requestedByMobile) && (
                              <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px' }}>
                                Requested by: {cr.requestedByName}{cr.requestedByMobile ? ` • ${cr.requestedByMobile}` : ''}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Budget, Target Date & Real-World Client Actions Footer */}
                <div
                  style={{
                    borderTop: '1px solid #F2E8EE',
                    paddingTop: '14px',
                    marginTop: '6px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '10px', padding: '6px 12px' }}>
                      <span style={{ fontSize: '10px', display: 'flex', alignItems: 'center', gap: '3px', color: '#065F46', fontWeight: 800 }}>
                        <IndianRupee size={10} /> APPROVED BUDGET
                      </span>
                      <strong style={{ color: '#047857', fontSize: '13.5px', fontWeight: 900 }}>
                        ₹{Number(item.budget || 0).toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div style={{ backgroundColor: '#FAF5EA', border: '1px solid #E8D5B0', borderRadius: '10px', padding: '6px 12px' }}>
                      <span style={{ fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px', color: '#92400E', fontWeight: 800 }}>
                        <Calendar size={10} /> TARGET DELIVERY
                      </span>
                      <strong style={{ color: '#92400E', fontSize: '12.5px', fontWeight: 900 }}>
                        {formatDate(item.expectedCompletionDate)}
                      </strong>
                    </div>
                  </div>

                  {enableFullManagement && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {onRequestChange && (
                        <button
                          type="button"
                          onClick={() => {
                            setChangeRequestProject(item);
                            setCrTitle('');
                            setCrDesc('');
                            setCrPriority('Medium');
                          }}
                          className="btn-hover-lift"
                          style={{
                            backgroundColor: '#FAF2F7',
                            border: '1px solid #E8D2E2',
                            color: '#803160',
                            borderRadius: '9px',
                            padding: '7px 12px',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <GitPullRequest size={13} />
                          <span>Scope Change</span>
                        </button>
                      )}

                      {onApproveProject && !item.customerApproval?.isApproved && (
                        <button
                          type="button"
                          onClick={() => {
                            setApprovingProject(item);
                            setApprovalFeedback('');
                          }}
                          className="btn-hover-lift"
                          style={{
                            background: 'linear-gradient(135deg, #16A36A 0%, #059669 100%)',
                            border: 'none',
                            color: '#FFFFFF',
                            borderRadius: '9px',
                            padding: '7px 13px',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <ShieldCheck size={13} />
                          <span>Final Sign-Off</span>
                        </button>
                      )}

                      {onUpdateProject && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="btn-hover-lift"
                          style={{
                            background: 'linear-gradient(135deg, #FAF5EA 0%, #F5E8CD 100%)',
                            border: '1px solid #E8D5B0',
                            color: '#92400E',
                            borderRadius: '9px',
                            padding: '7px 12px',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Edit3 size={12} />
                          <span>Update Specs</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. CREATE / UPDATE ENGAGEMENT SPECS MODAL */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 6, 28, 0.68)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 165,
            padding: '16px',
            boxSizing: 'border-box',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="auth-card-anim"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '700px',
              width: '100%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(62, 16, 62, 0.35)',
              border: '1px solid #F0E4EC',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #3E103E 0%, #581845 100%)',
                borderBottom: '2.5px solid #B58A45',
                padding: '16px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#FFFFFF',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={13} color="#D4AF37" />
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    {editingProject ? `Update Specs • ${editingProject.projectId}` : 'New Engagement Kickoff'}
                  </span>
                </div>
                <h3 style={{ margin: '4px 0 0', fontSize: '17px', fontWeight: 900 }}>
                  {editingProject ? 'Update Deliverable Specs & Staging Links' : 'Request New Engagement & Sprint Plan'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '10px',
                  color: '#FFFFFF',
                  width: '34px',
                  height: '34px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} style={{ overflowY: 'auto', padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    <Briefcase size={13} color="#803160" />
                    <span>Project / Deliverable Name *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Multi-Tenant SaaS E-Commerce Portal"
                    className="input-focus-glow"
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12.5px', fontWeight: 700, outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Active Sprint Label
                  </label>
                  <input
                    type="text"
                    value={formSprint}
                    onChange={(e) => setFormSprint(e.target.value)}
                    placeholder="e.g. Sprint 2 • API & Staging QA"
                    className="input-focus-glow"
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12.5px', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Delivery Lead
                  </label>
                  <input
                    type="text"
                    value={formLead}
                    onChange={(e) => setFormLead(e.target.value)}
                    className="input-focus-glow"
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12px', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Staging Preview URL
                  </label>
                  <input
                    type="text"
                    value={formStagingUrl}
                    onChange={(e) => setFormStagingUrl(e.target.value)}
                    placeholder="https://staging-preview.vercel.app"
                    className="input-focus-glow"
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12px', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Specs / Figma Docs URL
                  </label>
                  <input
                    type="text"
                    value={formDocsUrl}
                    onChange={(e) => setFormDocsUrl(e.target.value)}
                    placeholder="https://docs.company.com/specs"
                    className="input-focus-glow"
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12px', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  <FileText size={13} color="#B58A45" />
                  <span>Deliverable Scope &amp; Release Notes</span>
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Scope overview and release summary..."
                  className="input-focus-glow"
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12.5px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Approved Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={formBudget}
                    onChange={(e) => setFormBudget(e.target.value)}
                    step={5000}
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 10px', fontSize: '12.5px', fontWeight: 700, color: '#065F46', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Target Delivery
                  </label>
                  <input
                    type="date"
                    value={formTargetDate}
                    onChange={(e) => setFormTargetDate(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Priority
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 10px', fontSize: '12px', fontWeight: 700, outline: 'none' }}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    Lifecycle Stage
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 10px', fontSize: '12px', fontWeight: 700, outline: 'none' }}
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div style={{ backgroundColor: '#FAF7F9', border: '1px solid #EFE4EC', borderRadius: '12px', padding: '14px' }}>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#3E103E', marginBottom: '8px' }}>
                  Sprint Milestones ({formMilestones.length})
                </label>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                  {formMilestones.map((ms, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', padding: '6px 10px', borderRadius: '8px', border: '1px solid #E8D2E2' }}>
                      <input
                        type="text"
                        value={ms.sprintTag || `Sprint ${i + 1}`}
                        onChange={(e) => {
                          const next = [...formMilestones];
                          next[i] = { ...next[i], sprintTag: e.target.value };
                          setFormMilestones(next);
                        }}
                        style={{ width: '72px', border: '1px solid #F0E4EC', borderRadius: '6px', padding: '3px 6px', fontSize: '11px', fontWeight: 800, color: '#803160' }}
                      />
                      <input
                        type="text"
                        value={ms.title}
                        onChange={(e) => {
                          const next = [...formMilestones];
                          next[i] = { ...next[i], title: e.target.value };
                          setFormMilestones(next);
                        }}
                        style={{ flex: 1, border: 'none', outline: 'none', fontSize: '12px', fontWeight: 600 }}
                      />
                      <select
                        value={ms.status}
                        onChange={(e) => {
                          const next = [...formMilestones];
                          next[i] = { ...next[i], status: e.target.value as MilestoneItem['status'] };
                          setFormMilestones(next);
                        }}
                        style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '3px 6px', fontSize: '11px', fontWeight: 700 }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Ready for Review">Ready for Review</option>
                        <option value="Changes Requested">Changes Requested</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setFormMilestones((prev) => prev.filter((_, idx) => idx !== i))}
                        style={{ background: 'none', border: 'none', color: '#E11D48', cursor: 'pointer', padding: '2px' }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFormMilestone();
                      }
                    }}
                    placeholder="Add sprint milestone..."
                    style={{ flex: 1, backgroundColor: '#FFFFFF', border: '1px solid #E8D2E2', borderRadius: '8px', padding: '7px 10px', fontSize: '12px', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={handleAddFormMilestone}
                    style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '7px 14px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #F0E4EC', paddingTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ backgroundColor: '#FAF7F9', border: '1px solid #E2E8F0', color: '#64748B', padding: '9px 18px', borderRadius: '10px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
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
                  }}
                >
                  <Check size={15} />
                  <span>{editingProject ? 'Save Deliverable Updates' : 'Create Engagement'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. PER-MILESTONE CLIENT UAT REVIEW MODAL */}
      {reviewContext && (
        <div
          onClick={() => setReviewContext(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 6, 28, 0.68)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 170,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="auth-card-anim"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '500px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(62, 16, 62, 0.35)',
              border: '1px solid #F0E4EC',
            }}
          >
            <div
              style={{
                background:
                  reviewContext.decision === 'Approved'
                    ? 'linear-gradient(135deg, #065F46 0%, #16A36A 100%)'
                    : 'linear-gradient(135deg, #9F1239 0%, #E11D48 100%)',
                padding: '16px 20px',
                color: '#FFFFFF',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <span style={{ fontSize: '10.5px', fontWeight: 800, opacity: 0.9, textTransform: 'uppercase' }}>
                  {reviewContext.decision === 'Approved' ? 'Milestone UAT Sign-Off' : 'Milestone Revision Request'} • {reviewContext.project.projectId}
                </span>
                <h3 style={{ margin: '3px 0 0', fontSize: '16px', fontWeight: 900 }}>{reviewContext.milestone.title}</h3>
              </div>
              <button type="button" onClick={() => setReviewContext(null)} style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitMilestoneReview} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ fontSize: '11.5px', color: '#475569', backgroundColor: '#FAF7F9', padding: '8px 12px', borderRadius: '8px', border: '1px solid #EFE4EC' }}>
                Signing as: <strong style={{ color: '#3E103E' }}>{safeCustomerName}</strong>
                {safeCustomerMobile ? ` (${safeCustomerMobile})` : ''}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                  {reviewContext.decision === 'Approved' ? 'Approval Notes (Optional)' : 'Describe Requested Changes *'}
                </label>
                <textarea
                  rows={3}
                  required={reviewContext.decision === 'Changes Requested'}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={
                    reviewContext.decision === 'Approved'
                      ? 'Verified on staging build, approved for production...'
                      : 'Specify UI/API adjustments needed before sign-off...'
                  }
                  className="input-focus-glow"
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '10px 12px', fontSize: '12.5px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setReviewContext(null)}
                  style={{ backgroundColor: '#FAF7F9', border: '1px solid #E2E8F0', color: '#64748B', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-hover-lift"
                  style={{
                    backgroundColor: reviewContext.decision === 'Approved' ? '#16A36A' : '#E11D48',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '8px 18px',
                    borderRadius: '9px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {reviewContext.decision === 'Approved' ? '✓ Confirm UAT Approval' : 'Submit Revision Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. SCOPE CHANGE REQUEST MODAL */}
      {changeRequestProject && (
        <div
          onClick={() => setChangeRequestProject(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 6, 28, 0.68)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 170,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="auth-card-anim"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '520px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(62, 16, 62, 0.35)',
              border: '1px solid #F0E4EC',
            }}
          >
            <div style={{ background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)', borderBottom: '2.5px solid #B58A45', padding: '16px 20px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#D4AF37', textTransform: 'uppercase' }}>
                  Formal Change Request • {changeRequestProject.projectId}
                </span>
                <h3 style={{ margin: '3px 0 0', fontSize: '16px', fontWeight: 900 }}>{changeRequestProject.name}</h3>
              </div>
              <button type="button" onClick={() => setChangeRequestProject(null)} style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitChangeRequest} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  Change Request Title *
                </label>
                <input
                  type="text"
                  required
                  value={crTitle}
                  onChange={(e) => setCrTitle(e.target.value)}
                  placeholder="e.g. Add Razorpay UPI AutoPay Integration"
                  className="input-focus-glow"
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '9px 12px', fontSize: '12.5px', fontWeight: 700, outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  Priority
                </label>
                <select
                  value={crPriority}
                  onChange={(e) => setCrPriority(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '8px 10px', fontSize: '12.5px', fontWeight: 700, outline: 'none' }}
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                  Scope Change Details *
                </label>
                <textarea
                  rows={3}
                  required
                  value={crDesc}
                  onChange={(e) => setCrDesc(e.target.value)}
                  placeholder="Explain the new requirement or workflow adjustment..."
                  className="input-focus-glow"
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '10px 12px', fontSize: '12.5px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setChangeRequestProject(null)} style={{ backgroundColor: '#FAF7F9', border: '1px solid #E2E8F0', color: '#64748B', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-hover-lift" style={{ backgroundColor: '#803160', border: 'none', color: '#FFFFFF', padding: '8px 18px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}>
                  Submit Change Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. FINAL PROJECT UAT SIGN-OFF MODAL */}
      {approvingProject && (
        <div
          onClick={() => setApprovingProject(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 6, 28, 0.68)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 170,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="auth-card-anim"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '500px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(62, 16, 62, 0.35)',
              border: '1px solid #F0E4EC',
            }}
          >
            <div style={{ background: 'linear-gradient(135deg, #065F46 0%, #16A36A 100%)', padding: '16px 20px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#D1FAE5', textTransform: 'uppercase' }}>
                  Final Project Sign-Off • {approvingProject.projectId}
                </span>
                <h3 style={{ margin: '3px 0 0', fontSize: '16px', fontWeight: 900 }}>{approvingProject.name}</h3>
              </div>
              <button type="button" onClick={() => setApprovingProject(null)} style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                  Final Client Acceptance Notes
                </label>
                <textarea
                  rows={3}
                  value={approvalFeedback}
                  onChange={(e) => setApprovalFeedback(e.target.value)}
                  placeholder="Share final UAT acceptance remarks or revision requests..."
                  className="input-focus-glow"
                  style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#FAF7F9', border: '1px solid #F0E4EC', borderRadius: '10px', padding: '10px 12px', fontSize: '12.5px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={(e) => handleConfirmFinalApproval(e, false)}
                  style={{ backgroundColor: '#FEF3C7', border: '1px solid #FDE68A', color: '#92400E', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Request Revision
                </button>
                <button
                  type="button"
                  onClick={(e) => handleConfirmFinalApproval(e, true)}
                  className="btn-hover-lift"
                  style={{ backgroundColor: '#16A36A', border: 'none', color: '#FFFFFF', padding: '8px 18px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <ShieldCheck size={14} /> Approve Final Delivery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
