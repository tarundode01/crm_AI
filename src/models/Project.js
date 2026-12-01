const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: Date },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  completedAt: { type: Date }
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
    assignedTeam: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    startDate: { type: Date, default: Date.now },
    expectedCompletionDate: { type: Date },
    actualCompletionDate: { type: Date },
    budget: { type: Number, default: 0 },
    projectValue: { type: Number, default: 0 },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    milestones: [milestoneSchema],
    status: {
      type: String,
      enum: ['Not Started', 'Planning', 'In Progress', 'On Hold', 'Under Review', 'Completed', 'Cancelled'],
      default: 'In Progress',
      index: true
    },
    customerApproval: {
      isApproved: { type: Boolean, default: false },
      approvedAt: Date,
      feedback: String
    }
  },
  { timestamps: true }
);

projectSchema.index({ tenantId: 1, projectId: 1 }, { unique: true });
projectSchema.index({ tenantId: 1, customer: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
