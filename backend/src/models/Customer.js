const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  type: { type: String, enum: ['Billing', 'Shipping', 'Service', 'Head Office', 'Branch', 'Other'], default: 'Billing' },
  country: { type: String, default: 'India' },
  state: { type: String, default: 'Maharashtra' },
  city: { type: String, default: 'Mumbai' },
  area: { type: String },
  completeAddress: { type: String, default: 'Corporate Headquarters' },
  pincode: { type: String, default: '400001' },
  isDefault: { type: Boolean, default: false }
});

const customerSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    // 1.1 Basic Information
    customerId: { type: String, required: true, trim: true }, // Auto Generated, e.g. CUST-10001
    name: { type: String, required: true, trim: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    profilePhoto: { type: String },
    mobile: { type: String, required: true, trim: true },
    alternateMobile: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    alternateEmail: { type: String, lowercase: true, trim: true },
    companyName: { type: String, trim: true },
    companyLogo: { type: String },
    websiteUrl: { type: String, trim: true },
    businessCategory: { type: String, trim: true },
    customerType: { type: String, enum: ['Individual', 'Business'], default: 'Business' },
    description: { type: String },

    // 1.2 Address Information (Single & Multiple Addresses)
    addresses: [addressSchema],

    // 1.3 Business Information
    gstNumber: { type: String, uppercase: true, trim: true },
    panNumber: { type: String, uppercase: true, trim: true },
    companyRegistrationNumber: { type: String, trim: true },
    kycStatus: {
      type: String,
      enum: ['Verified', 'Pending Review', 'Incomplete'],
      default: 'Pending Review'
    },
    industryType: { type: String },
    companySize: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'], default: '1-10' },
    designation: { type: String },
    decisionMakerInfo: {
      name: String,
      mobile: String,
      email: String,
      designation: String
    },
    authorizedContacts: [
      {
        name: { type: String, trim: true },
        role: { type: String, trim: true },
        email: { type: String, lowercase: true, trim: true },
        mobile: { type: String, trim: true },
        isPrimary: { type: Boolean, default: false }
      }
    ],
    businessRequirements: { type: String },

    // 1.5 Customer Status
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Prospect', 'New', 'Returning', 'VIP', 'At Risk', 'Archived', 'Blocked'],
      default: 'New',
      index: true
    },

    // 1.4 Customer Management Attributes
    tags: [{ type: String, trim: true }],
    notes: [
      {
        text: String,
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
        fileSize: Number,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],

    // 2. Customer 360 & Intelligence Metrics
    assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    source: { type: String, default: 'Direct' },
    leadPriority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    engagementScore: { type: Number, default: 50 }, // 0 to 100
    riskIndicator: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe'], default: 'Low' },
    healthStatus: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'], default: 'Good' },
    lifetimeValue: { type: Number, default: 0 },
    totalDealValue: { type: Number, default: 0 },
    totalAmountCollected: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 0 },
    overdueAmount: { type: Number, default: 0 },
    lastInteraction: { type: Date, default: Date.now },
    nextFollowUp: { type: Date },

    // 4.4 Communication Preferences & Consents
    communicationPreferences: {
      preferredChannel: { type: String, enum: ['WhatsApp', 'Call', 'Email', 'SMS'], default: 'WhatsApp' },
      preferredContactTime: { type: String, default: '10:00 AM - 6:00 PM' },
      preferredLanguage: { type: String, default: 'Hindi/English' },
      whatsappConsent: { type: Boolean, default: true },
      emailConsent: { type: Boolean, default: true },
      smsConsent: { type: Boolean, default: true },
      doNotContact: { type: Boolean, default: false },
      digestFrequency: { type: String, enum: ['Instant', 'Daily Summary', 'Weekly Digest'], default: 'Instant' },
      quietHoursEnabled: { type: Boolean, default: false },
      quietHoursStart: { type: String, default: '21:00' },
      quietHoursEnd: { type: String, default: '08:00' },
      alertTriggers: {
        quotationAlerts: { type: Boolean, default: true },
        invoicePaymentAlerts: { type: Boolean, default: true },
        milestoneUatAlerts: { type: Boolean, default: true },
        meetingReminders: { type: Boolean, default: true },
        ticketSlaAlerts: { type: Boolean, default: true }
      }
    },

    // 4.5 Portal Security & Privacy Settings
    portalSecuritySettings: {
      twoFactorEnabled: { type: Boolean, default: false },
      loginAlertEmail: { type: Boolean, default: true },
      sessionTimeoutMinutes: { type: Number, default: 60 },
      dataExportConsent: { type: Boolean, default: true },
      lastPasswordChangedAt: { type: Date }
    },

    // 15. Customer Segmentation
    segment: {
      type: String,
      enum: ['New', 'Existing', 'Returning', 'VIP', 'High-Value', 'Low-Engagement', 'Inactive', 'At-Risk', 'Potential', 'Long-Term'],
      default: 'New'
    },

    // 16. AI Customer Intelligence Summary
    aiSummary: {
      profileSummary: String,
      sentiment: { type: String, enum: ['Positive', 'Neutral', 'Negative'], default: 'Neutral' },
      churnRisk: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
      suggestedNextAction: String,
      crossSellRecommendation: String,
      lastAnalyzedAt: Date
    },

    // 19. Audit and Soft-Delete flags
    isArchived: { type: Boolean, default: false, index: true },
    isBlocked: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

// High concurrency multi-tenant indexes for rapid queries across 200k-500k records
customerSchema.index({ tenantId: 1, customerId: 1 }, { unique: true });
customerSchema.index({ tenantId: 1, mobile: 1 });
customerSchema.index({ tenantId: 1, email: 1 });
customerSchema.index({ tenantId: 1, companyName: 1 });
customerSchema.index({ tenantId: 1, gstNumber: 1 });
customerSchema.index({ tenantId: 1, status: 1, isArchived: 1 });
customerSchema.index({ tenantId: 1, assignedEmployee: 1 });
customerSchema.index({ tenantId: 1, 'addresses.city': 1, 'addresses.state': 1 });

module.exports = mongoose.model('Customer', customerSchema);
