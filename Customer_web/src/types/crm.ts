export interface CustomerDashboardData {
  customer: {
    id: string;
    customerId: string;
    name: string;
    firstName?: string;
    lastName?: string;
    companyName: string;
    customerType?: string;
    email: string;
    alternateEmail?: string;
    mobile: string;
    alternateMobile?: string;
    websiteUrl?: string;
    industryType?: string;
    businessCategory?: string;
    companySize?: string;
    designation?: string;
    description?: string;
    gstNumber?: string;
    panNumber?: string;
    companyRegistrationNumber?: string;
    kycStatus?: string;
    decisionMakerInfo?: {
      name?: string;
      mobile?: string;
      email?: string;
      designation?: string;
    };
    authorizedContacts?: Array<{
      _id?: string;
      name: string;
      role: string;
      email: string;
      mobile: string;
      isPrimary?: boolean;
    }>;
    profilePhoto?: string;
    status: string;
    healthStatus: string;
    riskIndicator?: string;
    engagementScore?: number;
    addresses?: Array<{
      _id?: string;
      type: string;
      country?: string;
      city: string;
      state: string;
      area?: string;
      completeAddress: string;
      pincode: string;
      isDefault?: boolean;
    }>;
    communicationPreferences?: {
      preferredChannel: string;
      preferredContactTime: string;
      preferredLanguage: string;
      whatsappConsent: boolean;
      emailConsent: boolean;
      smsConsent: boolean;
      doNotContact?: boolean;
      digestFrequency?: string;
      quietHoursEnabled?: boolean;
      quietHoursStart?: string;
      quietHoursEnd?: string;
      alertTriggers?: {
        quotationAlerts?: boolean;
        invoicePaymentAlerts?: boolean;
        milestoneUatAlerts?: boolean;
        meetingReminders?: boolean;
        ticketSlaAlerts?: boolean;
      };
    };
    portalSecuritySettings?: {
      twoFactorEnabled?: boolean;
      loginAlertEmail?: boolean;
      sessionTimeoutMinutes?: number;
      dataExportConsent?: boolean;
      lastPasswordChangedAt?: string;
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
    description?: string;
    deliveryLeadName?: string;
    deliveryLeadEmail?: string;
    currentSprint?: string;
    stagingUrl?: string;
    repositoryOrDocsUrl?: string;
    budget: number;
    progress: number;
    priority?: string;
    status: string;
    expectedCompletionDate?: string;
    milestones?: Array<{
      _id?: string;
      title: string;
      sprintTag?: string;
      deliverableUrl?: string;
      releaseNotes?: string;
      status: string;
      dueDate?: string;
      clientReview?: {
        decision?: string;
        reviewedByName?: string;
        reviewedByMobile?: string;
        reviewedAt?: string;
        comment?: string;
      };
    }>;
    changeRequests?: Array<{
      _id?: string;
      requestId: string;
      title: string;
      description: string;
      priority: string;
      requestedByName?: string;
      requestedByMobile?: string;
      status: string;
      createdAt?: string;
    }>;
    customerApproval?: {
      isApproved: boolean;
      approvedByName?: string;
      approvedByMobile?: string;
      approvedAt?: string;
      feedback?: string;
    };
  }>;
  completedProjects?: Array<{
    _id: string;
    projectId: string;
    name: string;
    description?: string;
    deliveryLeadName?: string;
    deliveryLeadEmail?: string;
    currentSprint?: string;
    stagingUrl?: string;
    repositoryOrDocsUrl?: string;
    budget: number;
    progress: number;
    priority?: string;
    status: string;
    expectedCompletionDate?: string;
    milestones?: Array<{
      _id?: string;
      title: string;
      sprintTag?: string;
      deliverableUrl?: string;
      releaseNotes?: string;
      status: string;
      dueDate?: string;
      clientReview?: {
        decision?: string;
        reviewedByName?: string;
        reviewedByMobile?: string;
        reviewedAt?: string;
        comment?: string;
      };
    }>;
    changeRequests?: Array<{
      _id?: string;
      requestId: string;
      title: string;
      description: string;
      priority: string;
      requestedByName?: string;
      requestedByMobile?: string;
      status: string;
      createdAt?: string;
    }>;
    customerApproval?: {
      isApproved: boolean;
      approvedByName?: string;
      approvedByMobile?: string;
      approvedAt?: string;
      feedback?: string;
    };
  }>;
  quotations: Array<{
    _id: string;
    quotationNumber: string;
    title?: string;
    product: string;
    preparedByName?: string;
    quotationDate?: string;
    subtotal?: number;
    discountTotal?: number;
    taxTotal?: number;
    totalAmount: number;
    status: string;
    validUntil: string;
    termsAndConditions?: string;
    revisionNotes?: string;
    rejectionReason?: string;
    lineItems?: Array<{
      product: string;
      description?: string;
      quantity: number;
      unitPrice: number;
      discount?: number;
      taxPercent?: number;
      total: number;
    }>;
    paymentMilestones?: Array<{
      title: string;
      percentage: number;
      amount: number;
      dueUpon: string;
    }>;
    clientSignature?: {
      signedByName?: string;
      signedByMobile?: string;
      signedAt?: string;
      remarks?: string;
    };
    negotiationHistory?: Array<{
      actor: string;
      action: string;
      note: string;
      targetBudget?: number;
      timestamp?: string;
    }>;
    convertedProject?: string;
    convertedInvoice?: string;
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
    meetingId?: string;
    title: string;
    description?: string;
    meetingType?: string;
    project?: string;
    projectCode?: string;
    projectName?: string;
    hostName?: string;
    requestedByName?: string;
    requestedByMobile?: string;
    date: string;
    startTime: string;
    endTime?: string;
    timezone?: string;
    platform?: string;
    location: string;
    status: string;
    onlineMeetingLink?: string;
    agendaItems?: Array<{
      topic: string;
      owner?: string;
      durationMins?: number;
    }>;
    actionItems?: Array<{
      task: string;
      owner?: string;
      dueDate?: string;
      completed?: boolean;
    }>;
    momSummary?: string;
    notes?: string;
    outcome?: string;
    cancellationReason?: string;
    rescheduleHistory?: Array<{
      actor?: string;
      previousDate?: string;
      previousTime?: string;
      newDate?: string;
      newTime?: string;
      reason?: string;
      timestamp?: string;
    }>;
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
    project?: string;
    projectCode?: string;
    projectName?: string;
    relatedEnquiryRef?: string;
    relatedEnquiryTitle?: string;
    raisedByName?: string;
    raisedByMobile?: string;
    raisedByEmail?: string;
    replies?: Array<{
      _id?: string;
      sender?: string;
      senderRole?: string;
      senderName?: string;
      senderMobile?: string;
      senderEmail?: string;
      message: string;
      createdAt?: string;
    }>;
    createdAt?: string;
  }>;
  documents?: Array<{
    _id: string;
    documentId: string;
    title: string;
    description?: string;
    category: string;
    project?: string;
    projectCode?: string;
    projectName?: string;
    fileName?: string;
    fileUrl: string;
    fileSize: string;
    fileType: string;
    version?: string;
    isConfidential?: boolean;
    uploadedByName?: string;
    uploadedByMobile?: string;
    reviewedByName?: string;
    reviewRemarks?: string;
    rejectionReason?: string;
    reviewedAt?: string;
    expiryDate?: string;
    createdAt?: string;
    versionHistory?: Array<{
      version?: string;
      fileUrl?: string;
      fileSize?: string;
      updatedByName?: string;
      notes?: string;
      uploadedAt?: string;
    }>;
    status: string;
  }>;
  contracts?: Array<{
    _id: string;
    contractNumber: string;
    contractType?: string;
    title: string;
    description: string;
    project?: string;
    projectCode?: string;
    projectName?: string;
    startDate: string;
    endDate: string;
    contractValue: number;
    autoRenew?: boolean;
    slaTerms?: {
      uptimeGuarantee?: string;
      responseTimeP1?: string;
      supportWindow?: string;
      jurisdiction?: string;
    };
    clauses?: Array<{
      heading: string;
      summary: string;
    }>;
    vendorSignatory?: {
      name?: string;
      designation?: string;
      signedAt?: string;
    };
    clientSignature?: {
      signedByName?: string;
      signedByDesignation?: string;
      signedByMobile?: string;
      signedAt?: string;
      remarks?: string;
    };
    amendmentHistory?: Array<{
      actor?: string;
      action?: string;
      note?: string;
      timestamp?: string;
    }>;
    renewalHistory?: Array<{
      actor?: string;
      previousEndDate?: string;
      newEndDate?: string;
      renewedValue?: number;
      timestamp?: string;
    }>;
    documentUrl?: string;
    status: string;
  }>;
  feedbacks?: Array<{
    _id: string;
    overallRating: number;
    writtenFeedback: string;
    createdAt: string;
  }>;
}

export const createEmptyDashboard = (user?: any): CustomerDashboardData => {
  const custName = user?.name || 'Customer User';
  const custCompany = user?.companyName || (user?.name ? `${user.name} Corp` : 'Customer Enterprise');
  const custId = user?.customerId?._id || user?.customerId?.customerId || user?.customerId || `CUST-${Math.floor(10000 + Math.random() * 90000)}`;

  return {
    customer: {
      id: user?.id || user?._id || 'new',
      customerId: custId,
      name: custName,
      companyName: custCompany,
      email: user?.email || 'customer@gmail.com',
      mobile: user?.mobile || '+91 98765 43210',
      gstNumber: user?.gstNumber || '27AAAAA0000A1Z5',
      status: 'Active',
      healthStatus: 'Excellent',
      riskIndicator: 'Low',
      engagementScore: 95,
      addresses: [
        {
          type: 'Billing',
          city: user?.city || 'Indore',
          state: 'Madhya Pradesh',
          completeAddress: user?.address || 'Corporate Headquarters',
          pincode: '450128',
        },
      ],
      communicationPreferences: {
        preferredChannel: 'WhatsApp',
        preferredContactTime: '10:00 AM - 06:00 PM',
        preferredLanguage: 'English / Hindi',
        whatsappConsent: true,
        emailConsent: true,
        smsConsent: true,
      },
    },
    kpis: {
      totalDealValue: 0,
      totalPaidAmount: 0,
      pendingAmount: 0,
      activeProjectsCount: 0,
      completedProjectsCount: 0,
      pendingQuotationsCount: 0,
      openTicketsCount: 0,
      upcomingMeetingsCount: 0,
      documentsCount: 0,
      contractsCount: 0,
    },
    activeProjects: [],
    completedProjects: [],
    quotations: [],
    invoices: [],
    payments: [],
    upcomingMeetings: [],
    tickets: [],
    documents: [],
    contracts: [],
    feedbacks: [],
  };
};
