const mongoose = require('mongoose');

// Section 5: Meeting Model
const meetingSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    meetingId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    location: { type: String, default: 'Google Meet' },
    onlineMeetingLink: { type: String },
    notes: { type: String },
    outcome: { type: String },
    status: {
      type: String,
      enum: ['Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rescheduled', 'No-show'],
      default: 'Scheduled',
      index: true
    }
  },
  { timestamps: true }
);

meetingSchema.index({ tenantId: 1, customer: 1, date: 1 });
meetingSchema.index({ tenantId: 1, assignedEmployee: 1, date: 1 });

const Meeting = mongoose.model('Meeting', meetingSchema);

// Section 12: Task & Follow-up Model
const taskSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    taskId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    taskType: {
      type: String,
      enum: [
        'Phone Call',
        'WhatsApp Follow-up',
        'Email Follow-up',
        'Customer Meeting',
        'Quotation Follow-up',
        'Payment Collection',
        'Document Collection',
        'Project Discussion',
        'Support Follow-up',
        'Custom Task'
      ],
      default: 'Phone Call'
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    dueDate: { type: Date, required: true },
    dueTime: { type: String },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed', 'Overdue', 'Cancelled', 'Rescheduled'],
      default: 'Pending',
      index: true
    },
    completionNotes: { type: String },
    completedAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

taskSchema.index({ tenantId: 1, customer: 1, dueDate: 1 });
taskSchema.index({ tenantId: 1, assignedTo: 1, status: 1 });

const Task = mongoose.model('Task', taskSchema);

// Section 4 & Section 25: Activity Timeline / Communication Audit
const activitySchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    type: {
      type: String,
      enum: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Note', 'StatusChange', 'Quotation', 'Payment', 'Invoice', 'Ticket'],
      required: true
    },
    title: { type: String, required: true },
    description: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

activitySchema.index({ tenantId: 1, customer: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);

module.exports = { Meeting, Task, Activity };
