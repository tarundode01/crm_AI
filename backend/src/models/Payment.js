const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    receiptNumber: { type: String, required: true }, // REC-8001
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    amount: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
    paymentMode: {
      type: String,
      enum: ['UPI', 'Bank Transfer (NEFT/RTGS)', 'Credit Card', 'Debit Card', 'Cheque', 'Cash', 'Gateway'],
      default: 'UPI'
    },
    transactionId: { type: String, trim: true },
    referenceNumber: { type: String, trim: true },
    paymentProof: { type: String }, // URL to receipt screenshot
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Partially Paid', 'Paid', 'Overdue', 'Refunded', 'Failed'],
      default: 'Pending',
      index: true
    },
    // Requirement 7.3: Payment verification strictly only by Accounts User or Admin/Owner
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
    verificationNotes: { type: String },
    refundDetails: {
      isRefunded: { type: Boolean, default: false },
      refundAmount: Number,
      refundDate: Date,
      refundReason: String
    },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

paymentSchema.index({ tenantId: 1, receiptNumber: 1 }, { unique: true });
paymentSchema.index({ tenantId: 1, customer: 1, status: 1 });
paymentSchema.index({ tenantId: 1, isVerified: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
