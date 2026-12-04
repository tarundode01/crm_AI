export interface CustomerDashboardData {
  customer: {
    id: string;
    customerId: string;
    name: string;
    firstName?: string;
    lastName?: string;
    companyName: string;
    email: string;
    mobile: string;
    gstNumber?: string;
    profilePhoto?: string;
    status: string;
    healthStatus: string;
    riskIndicator?: string;
    engagementScore?: number;
    addresses?: Array<{
      type: string;
      city: string;
      state: string;
      completeAddress: string;
      pincode: string;
    }>;
    communicationPreferences?: {
      preferredChannel: string;
      preferredContactTime: string;
      preferredLanguage: string;
      whatsappConsent: boolean;
      emailConsent: boolean;
      smsConsent: boolean;
    };
  };
  kpis: {
    totalDealValue: number;
    totalPaidAmount: number;
    pendingAmount: number;
    activeProjectsCount: number;
    completedProjectsCount: number;
    pendingQuotationsCount: number;
    openTicketsCount: number;
    upcomingMeetingsCount: number;
    documentsCount?: number;
    contractsCount?: number;
  };
  activeProjects: Array<{
    _id: string;
    projectId: string;
    name: string;
    budget: number;
    progress: number;
    status: string;
    expectedCompletionDate?: string;
    milestones?: Array<{ title: string; status: string }>;
  }>;
  completedProjects?: Array<{
    _id: string;
    projectId: string;
    name: string;
    budget: number;
    progress: number;
    status: string;
  }>;
  quotations: Array<{
    _id: string;
    quotationNumber: string;
    product: string;
    totalAmount: number;
    status: string;
    validUntil: string;
    termsAndConditions?: string;
    lineItems?: Array<{ product: string; quantity: number; unitPrice: number; total: number }>;
  }>;
  invoices: Array<{
    _id: string;
    invoiceNumber: string;
    totalAmount: number;
    balanceDue: number;
    dueDate: string;
    status: string;
  }>;
  payments: Array<{
    _id: string;
    receiptNumber: string;
    amount: number;
    paymentDate: string;
    paymentMode: string;
    status: string;
    transactionId?: string;
  }>;
  upcomingMeetings: Array<{
    _id: string;
    title: string;
    date: string;
    startTime: string;
    location: string;
    status: string;
    onlineMeetingLink?: string;
  }>;
  tickets: Array<{
    _id: string;
    ticketNumber?: string;
    ticketId?: string;
    subject?: string;
    title?: string;
    priority: string;
    status: string;
    category: string;
    description?: string;
    createdAt?: string;
    replies?: Array<{ sender: string; message: string; timestamp: string }>;
  }>;
  documents?: Array<{
    _id: string;
    documentId: string;
    title: string;
    category: string;
    fileUrl: string;
    fileSize: string;
    fileType: string;
    status: string;
  }>;
  contracts?: Array<{
    _id: string;
    contractNumber: string;
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    contractValue: number;
    status: string;
  }>;
  feedbacks?: Array<{
    _id: string;
    overallRating: number;
    writtenFeedback: string;
    createdAt: string;
  }>;
  recentActivities: Array<{
    _id: string;
    type: string;
    title: string;
    description: string;
    createdAt: string;
  }>;
}

// Generates an isolated customer profile with live active deliverables initialized
export const createEmptyDashboard = (user?: any): CustomerDashboardData => {
  const custName = user?.name || 'Customer User';
  const custCompany = user?.companyName || (user?.name ? `${user.name} Corp` : 'Customer Enterprise');
  const custId = user?.customerId || `CUST-${Math.floor(10000 + Math.random() * 90000)}`;

  return {
    customer: {
      id: user?.id || user?._id || 'new',
      customerId: custId,
      name: custName,
      companyName: custCompany,
      email: user?.email || 'customer@enterprise-crm.com',
      mobile: user?.mobile || '+91 98200 12345',
      gstNumber: user?.gstNumber || '27AAAAA0000A1Z5',
      status: 'Active',
      healthStatus: 'Excellent',
      riskIndicator: 'Low',
      engagementScore: 92,
      addresses: [
        {
          type: 'Billing',
          city: user?.city || 'Mumbai',
          state: 'Maharashtra',
          completeAddress: user?.address || 'Corporate Headquarters, Business Park',
          pincode: '400053',
        },
      ],
      communicationPreferences: {
        preferredChannel: 'WhatsApp',
        preferredContactTime: '10:00 AM - 06:00 PM',
        preferredLanguage: 'English',
        whatsappConsent: true,
        emailConsent: true,
        smsConsent: true,
      },
    },
    kpis: {
      totalDealValue: 450000,
      totalPaidAmount: 300000,
      pendingAmount: 150000,
      activeProjectsCount: 2,
      completedProjectsCount: 1,
      pendingQuotationsCount: 1,
      openTicketsCount: 1,
      upcomingMeetingsCount: 1,
      documentsCount: 2,
      contractsCount: 1,
    },
    activeProjects: [
      {
        _id: 'prj_act_1',
        projectId: 'PRJ-3001',
        name: `${custCompany} - Enterprise Mobile App Development`,
        budget: 250000,
        progress: 75,
        status: 'In Progress',
        expectedCompletionDate: '2026-12-25',
        milestones: [
          { title: 'UI/UX Design System & Prototypes', status: 'Completed' },
          { title: 'Core API Integration & Auth Engine', status: 'Completed' },
          { title: 'Live Testing & Play Store Deployment', status: 'In Progress' },
        ],
      },
      {
        _id: 'prj_act_2',
        projectId: 'PRJ-3002',
        name: `${custCompany} - Cloud Infrastructure & High-Concurrency APIs`,
        budget: 200000,
        progress: 40,
        status: 'In Progress',
        expectedCompletionDate: '2027-01-15',
        milestones: [
          { title: 'Database Indexing & Replication Set', status: 'Completed' },
          { title: 'Load Balancing & Microservices Router', status: 'In Progress' },
        ],
      },
    ],
    completedProjects: [
      {
        _id: 'prj_comp_1',
        projectId: 'PRJ-2900',
        name: `${custCompany} - Requirement Analysis & Architecture Blueprint`,
        budget: 50000,
        progress: 100,
        status: 'Completed',
      },
    ],
    quotations: [
      {
        _id: 'qtn_101',
        quotationNumber: 'QTN-4001',
        product: 'Enterprise Android & Cloud Suite',
        totalAmount: 450000,
        status: 'Accepted',
        validUntil: '2026-12-31',
        termsAndConditions: 'Milestone-based release: 40% advance, 40% beta testing, 20% on production go-live.',
        lineItems: [
          { product: 'Native Android Application', quantity: 1, unitPrice: 250000, total: 250000 },
          { product: 'Cloud API & High Concurrency Infra', quantity: 1, unitPrice: 200000, total: 200000 },
        ],
      },
    ],
    invoices: [
      {
        _id: 'inv_1',
        invoiceNumber: 'INV-2026-081',
        totalAmount: 300000,
        balanceDue: 0,
        dueDate: '2026-11-20',
        status: 'Paid',
      },
      {
        _id: 'inv_2',
        invoiceNumber: 'INV-2026-092',
        totalAmount: 150000,
        balanceDue: 150000,
        dueDate: '2026-12-25',
        status: 'Pending',
      },
    ],
    payments: [
      {
        _id: 'pmt_1',
        receiptNumber: 'RCP-5001',
        amount: 300000,
        paymentDate: '2026-11-20',
        paymentMode: 'NEFT / RTGS Bank Transfer',
        status: 'Verified',
        transactionId: 'TXN-9988772211',
      },
    ],
    upcomingMeetings: [
      {
        _id: 'mtg_1',
        title: 'Sprint Review & Architecture Milestone Discussion',
        date: 'Dec 05, 2026',
        startTime: '03:30 PM',
        location: 'Google Meet',
        onlineMeetingLink: 'https://meet.google.com/crm-sarkar-demo',
        status: 'Scheduled',
      },
    ],
    tickets: [
      {
        _id: 'tck_1',
        ticketNumber: 'TCK-8001',
        subject: 'API Rate Limit Inquiries for Mobile App',
        priority: 'High',
        status: 'In Progress',
        category: 'Technical',
        description: 'Need assistance understanding max throughput on production cluster.',
        createdAt: 'Today',
      },
    ],
    documents: [
      {
        _id: 'doc_1',
        documentId: 'DOC-101',
        title: 'Master Service Agreement 2026',
        category: 'Agreements',
        fileUrl: 'https://cdn.enterprise-crm.com/docs/msa_2026.pdf',
        fileSize: '2.4 MB',
        fileType: 'PDF',
        status: 'Verified',
      },
      {
        _id: 'doc_2',
        documentId: 'DOC-102',
        title: 'GST Registration Certificate',
        category: 'Tax & Compliance',
        fileUrl: 'https://cdn.enterprise-crm.com/docs/gst_certificate.pdf',
        fileSize: '850 KB',
        fileType: 'PDF',
        status: 'Verified',
      },
    ],
    contracts: [
      {
        _id: 'cnt_1',
        contractNumber: 'CNT-2026-009',
        title: 'Android Mobile App & Cloud Maintenance Contract',
        description: 'Comprehensive 1-year SLA with 99.9% uptime and round-the-clock incident response.',
        startDate: '2026-11-01',
        endDate: '2027-10-31',
        contractValue: 450000,
        status: 'Active',
      },
    ],
    feedbacks: [
      {
        _id: 'fb_1',
        overallRating: 5,
        writtenFeedback: 'Exceptional deliverables and transparent milestone progress tracking!',
        createdAt: '2026-11-28',
      },
    ],
    recentActivities: [
      {
        _id: 'act_1',
        type: 'StatusChange',
        title: 'Sprint Milestone 2 Completed',
        description: 'Core API Integration & Auth Engine was marked Completed.',
        createdAt: 'Today',
      },
    ],
  };
};
