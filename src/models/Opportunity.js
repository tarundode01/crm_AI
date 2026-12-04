const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    opportunityId: { type: String, required: true }, // e.g. OPP-2001
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    title: { type: String, required: true, trim: true }, // e.g. "Website Development" or "Android App"
    source: { type: String, default: 'Meta Lead Ads' },
    campaignName: { type: String },
    productInterestedIn: { type: String, required: true },
    requirementDescription: { type: String },
    budget: { type: Number, default: 0 },
    expectedTimeline: { type: String },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    stage: {
      type: String,
      enum: [
        'New Lead',
        'Contacted',
        'Qualified',
        'Meeting Scheduled',
        'Meeting Completed',
        'Proposal Sent',
        'Negotiation',
        'Won',
        'Lost',
        'Nurture'
      ],
      default: 'New Lead',
      index: true
    },
    dealValue: { type: Number, default: 0 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lostReason: { type: String },
    lastContactedDate: { type: Date },
    nextFollowUpDate: { type: Date },
    notes: [
      {
        content: String,
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    isWon: { type: Boolean, default: false },
    isLost: { type: Boolean, default: false },
    wonAt: { type: Date },
    lostAt: { type: Date }
  },
  { timestamps: true }
);

opportunitySchema.index({ tenantId: 1, opportunityId: 1 }, { unique: true });
opportunitySchema.index({ tenantId: 1, customer: 1, stage: 1 });
opportunitySchema.index({ tenantId: 1, assignedTo: 1 });

module.exports = mongoose.model('Opportunity', opportunitySchema);
