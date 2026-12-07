const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  sprintTag: { type: String, default: 'Sprint 1' },
  description: { type: String },
  deliverableUrl: { type: String },
  releaseNotes: { type: String },
  dueDate: { type: Date },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Ready for Review', 'Changes Requested', 'Completed'],
    default: 'Pending'
  },
  clientReview: {
    decision: { type: String, enum: ['Pending', 'Approved', 'Changes Requested'], default: 'Pending' },
    reviewedByName: { type: String },
    reviewedByMobile: { type: String },
    reviewedAt: { type: Date },
    comment: { type: String }
  },
  completedAt: { type: Date }
});

const changeRequestSchema = new mongoose.Schema({
  requestId: { type: String, required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  requestedByName: { type: String, trim: true },
  requestedByMobile: { type: String, trim: true },
  status: { type: String, enum: ['Submitted', 'Under Evaluation', 'Approved', 'Declined'], default: 'Submitted' },
  createdAt: { type: Date, default: Date.now }
});

const projectSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    projectId: { type: String, required: true }, // PRJ-3001
    name: { type: String, required: true, trim: true },
    description: { type: String },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    projectManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deliveryLeadName: { type: String, default: 'Vikram Mehta (Delivery Lead)' },
    deliveryLeadEmail: { type: String, default: 'delivery@balajienterprise.com' },
    currentSprint: { type: String, default: 'Sprint 1 • Core Setup & Architecture' },
    stagingUrl: { type: String },
    repositoryOrDocsUrl: { type: String },
    assignedTeam: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    startDate: { type: Date, default: Date.now },
    expectedCompletionDate: { type: Date },
    actualCompletionDate: { type: Date },
    budget: { type: Number, default: 0 },
    projectValue: { type: Number, default: 0 },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    milestones: [milestoneSchema],
    changeRequests: [changeRequestSchema],
    status: {
      type: String,
      enum: ['Not Started', 'Planning', 'In Progress', 'On Hold', 'Under Review', 'Completed', 'Cancelled'],
      default: 'In Progress',
      index: true
    },
    customerApproval: {
      isApproved: { type: Boolean, default: false },
      approvedByName: String,
      approvedByMobile: String,
      approvedAt: Date,
      feedback: String
    }
  },
  { timestamps: true }
);

projectSchema.index({ tenantId: 1, projectId: 1 }, { unique: true });
projectSchema.index({ tenantId: 1, customer: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
