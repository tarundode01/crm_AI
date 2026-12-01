const mongoose = require('mongoose');

// Section 9: Customer Documents
const documentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    documentId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Customer Profile Documents',
        'Identity Documents',
        'Business Registration Documents',
        'GST Documents',
        'Agreements',
        'Signed Contracts',
        'Project Documents',
        'Quotations',
        'Invoices',
        'Payment Receipts',
        'Product / Service Documents',
        'Support Attachments',
        'Other Documents'
      ],
      default: 'Agreements'
    },
    fileUrl: { type: String, required: true },
    fileSize: { type: String, default: '1.2 MB' },
    fileType: { type: String, default: 'PDF' },
    status: {
      type: String,
      enum: ['Uploaded', 'Pending Verification', 'Verified', 'Rejected', 'Expired', 'Archived'],
      default: 'Verified',
      index: true
    },
    expiryDate: { type: Date },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

documentSchema.index({ tenantId: 1, customer: 1, category: 1 });
const CustomerDocument = mongoose.model('CustomerDocument', documentSchema);

// Section 11: Feedback & Reviews
const feedbackSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    serviceRating: { type: Number, min: 1, max: 5, default: 5 },
    productRating: { type: Number, min: 1, max: 5, default: 5 },
    projectRating: { type: Number, min: 1, max: 5, default: 5 },
    overallRating: { type: Number, min: 1, max: 5, default: 5 },
    writtenFeedback: { type: String, required: true },
    suggestions: { type: String },
    sentiment: { type: String, enum: ['Positive', 'Neutral', 'Negative'], default: 'Positive' },
    response: { type: String }
  },
  { timestamps: true }
);

feedbackSchema.index({ tenantId: 1, customer: 1 });
const CustomerFeedback = mongoose.model('CustomerFeedback', feedbackSchema);

// Section 19: Contracts & Agreements
const contractSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    contractNumber: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    contractValue: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Draft', 'Pending Approval', 'Sent for Signature', 'Active', 'Expiring', 'Expired', 'Renewed', 'Cancelled'],
      default: 'Active',
      index: true
    },
    documentUrl: { type: String }
  },
  { timestamps: true }
);

contractSchema.index({ tenantId: 1, customer: 1, status: 1 });
const CustomerContract = mongoose.model('CustomerContract', contractSchema);

module.exports = { CustomerDocument, CustomerFeedback, CustomerContract };
