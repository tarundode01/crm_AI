const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    invoiceNumber: { type: String, required: true }, // INV-5001
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    invoiceDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    lineItems: [
      {
        product: String,
        description: String,
        quantity: { type: Number, default: 1 },
        unitPrice: { type: Number, default: 0 },
        discount: { type: Number, default: 0 },
        taxPercent: { type: Number, default: 18 },
        taxAmount: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
      }
    ],
    subtotal: { type: Number, default: 0 },
    taxTotal: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    balanceDue: { type: Number, required: true },
    billingAddress: {
      completeAddress: String,
      city: String,
      state: String,
      pincode: String,
      gstNumber: String
    },
    paymentTerms: { type: String, default: 'Net 15 Days' },
    status: {
      type: String,
      enum: ['Draft', 'Issued', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled', 'Credited'],
      default: 'Issued',
      index: true
    },
    pdfUrl: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

invoiceSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ tenantId: 1, customer: 1, status: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
