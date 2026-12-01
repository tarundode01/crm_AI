const Customer = require('../models/Customer');
const Opportunity = require('../models/Opportunity');
const Quotation = require('../models/Quotation');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const SupportTicket = require('../models/SupportTicket');
const { Meeting, Task, Activity } = require('../models/CRMOperations');
const { CustomerDocument, CustomerFeedback, CustomerContract } = require('../models/CustomerAssets');

/**
 * Complete Customer Self-Service Portal Dashboard (Section 14)
 * Provides all 360 data, projects, quotations, invoices, payments, meetings, support, documents, contracts, feedback & activities
 */
exports.getCustomerPortalDashboard = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const isPortalUser = req.user?.role === 'Customer Portal User';
    let customerId = isPortalUser ? req.user?.customerId : (req.user?.customerId || req.query.customerId);

    // Strict customer resolution: Look up by ObjectId, by customerId string, or by user email
    let customer = null;
    if (customerId) {
      customer = await Customer.findOne({
        tenantId,
        $or: [
          ...(require('mongoose').Types.ObjectId.isValid(customerId) ? [{ _id: customerId }] : []),
          { customerId: customerId }
        ]
      }).lean();
    }

    if (!customer && req.user?.email) {
      customer = await Customer.findOne({ tenantId, email: req.user.email.toLowerCase() }).lean();
    }

    if (!customer) {
      return res.status(404).json({ success: false, message: 'No customer profile found for this account.' });
    }

    const [
      activeProjects,
      completedProjects,
      quotations,
      invoices,
      payments,
      upcomingMeetings,
      tickets,
      recentActivities,
      documents,
      contracts,
      feedbacks
    ] = await Promise.all([
      Project.find({ tenantId, customer: customer._id, status: { $ne: 'Completed' } }).sort({ createdAt: -1 }).lean(),
      Project.find({ tenantId, customer: customer._id, status: 'Completed' }).lean(),
      Quotation.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean(),
      Payment.find({ tenantId, customer: customer._id }).sort({ paymentDate: -1 }).lean(),
      Meeting.find({ tenantId, customer: customer._id, date: { $gte: new Date(Date.now() - 86400000) } }).sort({ date: 1 }).lean(),
      SupportTicket.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean(),
      Activity.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).limit(20).lean(),
      CustomerDocument.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean(),
      CustomerContract.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean(),
      CustomerFeedback.find({ tenantId, customer: customer._id }).sort({ createdAt: -1 }).lean()
    ]);

    const totalDealValue = quotations.reduce((acc, q) => acc + (q.totalAmount || 0), 0);
    const totalPaidAmount = payments.filter(p => p.status === 'Verified' || p.status === 'Paid').reduce((acc, p) => acc + p.amount, 0);
    const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const pendingAmount = Math.max(0, totalInvoiced - totalPaidAmount);

    res.status(200).json({
      success: true,
      data: {
        customer: {
          id: customer._id,
          customerId: customer.customerId,
          name: customer.name,
          firstName: customer.firstName,
          lastName: customer.lastName,
          companyName: customer.companyName,
          email: customer.email,
          mobile: customer.mobile,
          gstNumber: customer.gstNumber,
          profilePhoto: customer.profilePhoto,
          addresses: customer.addresses,
          status: customer.status,
          healthStatus: customer.healthStatus,
          riskIndicator: customer.riskIndicator,
          engagementScore: customer.engagementScore,
          communicationPreferences: customer.communicationPreferences
        },
        kpis: {
          totalDealValue,
          totalPaidAmount,
          pendingAmount,
          activeProjectsCount: activeProjects.length,
          completedProjectsCount: completedProjects.length,
          pendingQuotationsCount: quotations.filter(q => q.status === 'Sent' || q.status === 'Draft').length,
          openTicketsCount: tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length,
          upcomingMeetingsCount: upcomingMeetings.length,
          documentsCount: documents.length,
          contractsCount: contracts.length
        },
        activeProjects,
        completedProjects,
        quotations,
        invoices,
        payments,
        upcomingMeetings,
        tickets,
        documents,
        contracts,
        feedbacks,
        recentActivities
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Accept or Reject Quotation (Section 14.5)
 */
exports.respondQuotation = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { action, reason } = req.body;
    const quotation = await Quotation.findOne({ _id: req.params.id, tenantId });

    if (!quotation) return res.status(404).json({ success: false, message: 'Quotation not found' });

    quotation.status = action === 'accept' ? 'Accepted' : 'Rejected';
    if (reason) quotation.rejectionReason = reason;
    await quotation.save();

    await Activity.create({
      tenantId,
      customer: quotation.customer,
      type: 'Quotation',
      title: `Quotation ${quotation.status}`,
      description: `Quotation ${quotation.quotationNumber} was ${quotation.status.toLowerCase()} by customer.`,
      performedBy: req.user._id
    });

    res.status(200).json({ success: true, message: `Quotation ${quotation.status} successfully`, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Submit Customer Feedback & Review (Section 11)
 */
exports.submitFeedback = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const customerId = req.user.customerId || req.body.customerId;
    const { serviceRating, productRating, projectRating, overallRating, writtenFeedback, suggestions } = req.body;

    const feedback = await CustomerFeedback.create({
      tenantId,
      customer: customerId,
      serviceRating: serviceRating || 5,
      productRating: productRating || 5,
      projectRating: projectRating || 5,
      overallRating: overallRating || 5,
      writtenFeedback,
      suggestions,
      sentiment: overallRating >= 4 ? 'Positive' : overallRating === 3 ? 'Neutral' : 'Negative'
    });

    await Activity.create({
      tenantId,
      customer: customerId,
      type: 'Note',
      title: 'Customer Feedback Submitted',
      description: `Rating: ${overallRating}/5 - "${writtenFeedback.slice(0, 50)}..."`,
      performedBy: req.user._id
    });

    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Update Customer Profile Info & Preferences (Section 14.3)
 */
exports.updateMyProfile = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const customerId = req.user.customerId;
    const { name, email, mobile, addresses, communicationPreferences } = req.body;

    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, tenantId },
      { name, email, mobile, addresses, communicationPreferences },
      { new: true }
    );

    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
