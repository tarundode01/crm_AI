const mongoose = require('mongoose');

// Section 5: Meeting Model
const meetingSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    meetingId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    meetingType: {
      type: String,
      enum: [
        'Sprint Review',
        'Architecture Sync',
        'Kickoff Call',
        'UAT Demo',
        'Executive Business Review',
        'Support Escalation',
        'General Sync',
        'Online Meeting',
        'Offline Meeting',
        'Product Demo',
        'Sales Discussion',
        'Requirement Discussion',
        'Negotiation Meeting',
        'Follow-up Meeting'
      ],
      default: 'Sprint Review'
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    projectCode: { type: String },
    projectName: { type: String },
    assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    hostName: { type: String, default: 'Vikram Mehta (Account Director)' },
    requestedByName: { type: String },
    requestedByMobile: { type: String },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    timezone: { type: String, default: 'IST (Asia/Kolkata)' },
    platform: {
      type: String,
      enum: ['Google Meet', 'Zoom', 'Microsoft Teams', 'In-Person Office', 'Phone Call'],
      default: 'Google Meet'
    },
    location: { type: String, default: 'Google Meet' },
    onlineMeetingLink: { type: String },
    agendaItems: [
      {
        topic: { type: String },
        owner: { type: String },
        durationMins: { type: Number, default: 15 }
      }
    ],
    actionItems: [
      {
        task: { type: String },
        owner: { type: String },
        dueDate: { type: String },
        completed: { type: Boolean, default: false }
      }
    ],
    momSummary: { type: String },
    notes: { type: String },
    outcome: { type: String },
    cancellationReason: { type: String },
    rescheduleHistory: [
      {
        actor: { type: String },
        previousDate: { type: String },
        previousTime: { type: String },
        newDate: { type: String },
        newTime: { type: String },
        reason: { type: String },
        timestamp: { type: Date, default: Date.now }
      }
    ],
    status: {
      type: String,
      enum: ['Requested', 'Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rescheduled', 'No-show'],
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
        'Custom Task',
        'Customer Call',
        'Send Quotation',
        'Product Demo',
        'Requirement Collection',
        'Payment Follow-up',
        'General Sales Task'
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
