const Opportunity = require('../models/Opportunity');
const Quotation = require('../models/Quotation');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const SupportTicket = require('../models/SupportTicket');
const { Meeting, Task, Activity } = require('../models/CRMOperations');
const Customer = require('../models/Customer');

/**
 * 3. Opportunity & Lead Operations (Section 3)
 */
exports.createOpportunity = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { customerId, title, productInterestedIn, budget, priority, stage, expectedTimeline } = req.body;
    const targetCustomerId = req.user?.role === 'Customer Portal User'
      ? (req.user.customerId || customerId)
      : (customerId || req.user?.customerId);

    const count = await Opportunity.countDocuments({ tenantId });
    const opportunityId = `OPP-${(count + 2001)}`;

    const opportunity = await Opportunity.create({
      tenantId,
      opportunityId,
      customer: targetCustomerId,
      title,
      productInterestedIn,
      budget: budget || 0,
      priority: priority || 'Medium',
      stage: stage || 'New Lead',
      expectedTimeline,
      assignedTo: req.user._id
    });

    await Activity.create({
      tenantId,
      customer: targetCustomerId,
      type: 'StatusChange',
      title: 'New Opportunity Created',
      description: `${title} (${productInterestedIn}) created by ${req.user.name}.`,
      performedBy: req.user._id
    });

    res.status(201).json({ success: true, data: opportunity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOpportunityStage = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { stage, dealValue, lostReason } = req.body;
    const updateData = { stage };

    if (stage === 'Won') {
      updateData.isWon = true;
      updateData.wonAt = new Date();
      if (dealValue) updateData.dealValue = dealValue;
    } else if (stage === 'Lost') {
      updateData.isLost = true;
      updateData.lostAt = new Date();
      if (lostReason) updateData.lostReason = lostReason;
    }

    const opportunity = await Opportunity.findOneAndUpdate(
      { _id: req.params.id, tenantId },
      updateData,
      { new: true }
    );

    if (!opportunity) return res.status(404).json({ success: false, message: 'Opportunity not found' });

    res.status(200).json({ success: true, data: opportunity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 6. Quotation Operations (Section 6)
 */
exports.createQuotation = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { customerId, opportunityId, validDays = 15, lineItems, termsAndConditions } = req.body;

    const count = await Quotation.countDocuments({ tenantId });
    const quotationNumber = `QTN-${(count + 1001)}`;

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + validDays);

    let subtotal = 0;
    let taxTotal = 0;
    const processedItems = (lineItems || []).map(item => {
      const lineSubtotal = (item.quantity || 1) * (item.unitPrice || 0) - (item.discount || 0);
      const tax = (lineSubtotal * (item.taxPercent || 18)) / 100;
      const total = lineSubtotal + tax;
      subtotal += lineSubtotal;
      taxTotal += tax;
      return { ...item, subtotal: lineSubtotal, taxAmount: tax, total };
    });

    const totalAmount = subtotal + taxTotal;

    const quotation = await Quotation.create({
      tenantId,
      quotationNumber,
      customer: customerId,
      opportunity: opportunityId,
      validUntil,
      lineItems: processedItems,
      subtotal,
      taxTotal,
      totalAmount,
      termsAndConditions: termsAndConditions || 'Payment 50% advance, balance on completion.',
      createdBy: req.user._id
    });

    await Activity.create({
      tenantId,
      customer: customerId,
      type: 'Quotation',
      title: 'Quotation Created',
      description: `Quotation ${quotationNumber} worth ₹${totalAmount} prepared.`,
      performedBy: req.user._id
    });

    res.status(201).json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateQuotationStatus = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { status, rejectionReason } = req.body;
    const quotation = await Quotation.findOneAndUpdate(
      { _id: req.params.id, tenantId },
      { status, rejectionReason },
      { new: true }
    );
    res.status(200).json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 7. Payment Operations (Section 7)
 * Strictly authorized: Only Accounts User or Admin can verify payments
 */
exports.recordPayment = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { customerId, invoiceId, amount, paymentMode, transactionId, referenceNumber, paymentProof } = req.body;

    const count = await Payment.countDocuments({ tenantId });
    const receiptNumber = `REC-${(count + 8001)}`;

    const payment = await Payment.create({
      tenantId,
      receiptNumber,
      customer: customerId,
      invoice: invoiceId,
      amount: parseFloat(amount),
      paymentMode: paymentMode || 'UPI',
      transactionId,
      referenceNumber,
      paymentProof,
      status: 'Pending',
      recordedBy: req.user._id
    });

    await Activity.create({
      tenantId,
      customer: customerId,
      type: 'Payment',
      title: 'Payment Recorded',
      description: `Payment of ₹${amount} received via ${paymentMode}. Awaiting verification.`,
      performedBy: req.user._id
    });

    res.status(201).json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    // Section 7.3 Rule: Payment verification strictly only by Accounts User or Admin
    if (!['Admin', 'Accounts User'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Security Restriction: Only Accounts User or Admin can verify payments.'
      });
    }

    const { status = 'Verified', verificationNotes } = req.body;
    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, tenantId },
      {
        status,
        isVerified: status === 'Verified',
        verifiedBy: req.user._id,
        verifiedAt: new Date(),
        verificationNotes
      },
      { new: true }
    );

    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found' });

    // Update corresponding Customer collected amount
    if (status === 'Verified') {
      await Customer.findByIdAndUpdate(payment.customer, {
        $inc: { totalAmountCollected: payment.amount, pendingAmount: -payment.amount }
      });
    }

    res.status(200).json({ success: true, message: 'Payment verified successfully', data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 8. Project Operations (Section 8)
 */
exports.createProject = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { customerId, name, description, budget, expectedCompletionDate, milestones } = req.body;

    const count = await Project.countDocuments({ tenantId });
    const projectId = `PRJ-${(count + 3001)}`;

    const project = await Project.create({
      tenantId,
      projectId,
      customer: customerId,
      name,
      description,
      budget: budget || 0,
      expectedCompletionDate,
      milestones: milestones || [],
      projectManager: req.user._id
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 10. Support Ticket Operations (Section 10)
 */
exports.createTicket = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    let { customerId, title, subject, description, category, priority } = req.body;

    // Resolve customer ID: Portal users are strictly bound to their own customer profile
    let targetCustomerId = req.user?.role === 'Customer Portal User'
      ? (req.user.customerId || customerId)
      : (customerId || req.user?.customerId);

    if (!targetCustomerId || !require('mongoose').Types.ObjectId.isValid(targetCustomerId)) {
      // Find customer by user email or customerId string
      const customerRecord = await Customer.findOne({
        tenantId,
        $or: [
          ...(req.user?.email ? [{ email: req.user.email.toLowerCase() }] : []),
          ...(targetCustomerId ? [{ customerId: targetCustomerId }] : [])
        ]
      }).lean();

      if (customerRecord) {
        targetCustomerId = customerRecord._id;
      }
    }

    if (!targetCustomerId) {
      return res.status(400).json({ success: false, message: 'Customer could not be resolved for this enquiry.' });
    }

    const count = await SupportTicket.countDocuments({ tenantId });
    const ticketId = `TCK-${count + 9001}`;
    const finalTitle = title || subject || 'General Project Enquiry';

    const ticket = await SupportTicket.create({
      tenantId,
      ticketId,
      customer: targetCustomerId,
      title: finalTitle,
      description,
      category: category || 'General Enquiry',
      priority: priority || 'Medium',
      assignedTo: req.user._id
    });

    await Activity.create({
      tenantId,
      customer: targetCustomerId,
      type: 'Ticket',
      title: 'Ticket Raised',
      description: `Support Ticket ${ticketId}: ${finalTitle}`,
      performedBy: req.user._id
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.replyTicket = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { message, isInternalNote = false } = req.body;

    const ticket = await SupportTicket.findOne({ _id: req.params.id, tenantId });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    ticket.replies.push({
      sender: req.user._id,
      senderRole: req.user.role === 'Customer Portal User' ? 'Customer' : 'Support Executive',
      message,
      isInternalNote
    });

    if (req.user.role !== 'Customer Portal User' && !ticket.firstResponseAt) {
      ticket.firstResponseAt = new Date();
    }

    await ticket.save();
    res.status(200).json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Update / Edit Ticket or Enquiry (Multi-Tenant & Multi-User Safe)
 */
exports.updateTicket = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { title, subject, description, category, priority, status } = req.body;
    const finalTitle = title || subject;

    const idParam = req.params.id;
    const isObjectId = require('mongoose').Types.ObjectId.isValid(idParam);

    const query = {
      tenantId,
      ...(req.user?.role === 'Customer Portal User' && req.user?.customerId ? { customer: req.user.customerId } : {}),
      $or: [
        ...(isObjectId ? [{ _id: idParam }] : []),
        { ticketId: idParam }
      ]
    };

    const updateFields = {
      ...(finalTitle && { title: finalTitle }),
      ...(description && { description }),
      ...(category && { category }),
      ...(priority && { priority }),
      ...(status && { status }),
    };

    const ticket = await SupportTicket.findOneAndUpdate(
      query,
      updateFields,
      { new: true }
    );

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket/Enquiry not found' });
    res.status(200).json({ success: true, message: 'Enquiry updated successfully', data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Delete Ticket or Enquiry (Multi-Tenant & Multi-User Safe)
 */
exports.deleteTicket = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const idParam = req.params.id;
    const isObjectId = require('mongoose').Types.ObjectId.isValid(idParam);

    const query = {
      tenantId,
      ...(req.user?.role === 'Customer Portal User' && req.user?.customerId ? { customer: req.user.customerId } : {}),
      $or: [
        ...(isObjectId ? [{ _id: idParam }] : []),
        { ticketId: idParam }
      ]
    };

    const ticket = await SupportTicket.findOneAndDelete(query);

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket/Enquiry not found' });
    res.status(200).json({ success: true, message: 'Enquiry deleted successfully', data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
