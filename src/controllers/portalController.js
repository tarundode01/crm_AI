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
      Meeting.find({ tenantId, customer: customer._id }).sort({ date: -1, createdAt: -1 }).lean(),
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
          upcomingMeetingsCount: upcomingMeetings.filter(m => !['Completed', 'Cancelled'].includes(m.status)).length,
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
 * Accept, Negotiate/Revise, or Decline Quotation (Real-Industry B2B Lifecycle)
 * When Accepted: E-signs quote, auto-generates Proforma Invoice & Deliverable Project Sprint!
 */
exports.respondQuotation = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { action, reason, targetBudget, signedByName, signedByMobile } = req.body;
    const idParam = req.params.id;
    const isObjectId = require('mongoose').Types.ObjectId.isValid(idParam);

    const quotation = await Quotation.findOne({
      tenantId,
      ...(req.user?.role === 'Customer Portal User' && req.user?.customerId ? { customer: req.user.customerId } : {}),
      $or: [
        ...(isObjectId ? [{ _id: idParam }] : []),
        { quotationNumber: idParam }
      ]
    });

    if (!quotation) return res.status(404).json({ success: false, message: 'Quotation not found' });

    const actorName = (signedByName || req.user?.name || 'Customer').trim();
    const actorMobile = (signedByMobile || req.user?.mobile || '').trim();

    let createdProject = null;
    let createdInvoice = null;

    if (action === 'accept') {
      quotation.status = 'Accepted';
      quotation.clientSignature = {
        signedByName: actorName,
        signedByMobile: actorMobile,
        signedAt: new Date(),
        remarks: reason || 'Accepted & E-Signed via Customer Portal'
      };

      // Auto-convert Quotation -> Contracted Deliverable Project (if not already converted)
      if (!quotation.convertedProject) {
        const prjCount = await Project.countDocuments({ tenantId });
        const projectId = `PRJ-${prjCount + 3001}`;
        const milestones = (quotation.lineItems || []).map((li, idx) => ({
          title: li.product || `Deliverable Phase ${idx + 1}`,
          sprintTag: `Sprint ${idx + 1}`,
          description: li.description || '',
          status: idx === 0 ? 'In Progress' : 'Pending'
        }));

        createdProject = await Project.create({
          tenantId,
          projectId,
          customer: quotation.customer,
          opportunity: quotation.opportunity,
          name: quotation.title || `${quotation.quotationNumber} Engagement`,
          description: `Auto-launched from accepted proposal ${quotation.quotationNumber}. ${quotation.termsAndConditions || ''}`.trim(),
          deliveryLeadName: quotation.preparedByName || 'Vikram Mehta (Delivery Lead)',
          currentSprint: 'Sprint 1 • Contracted Kickoff',
          budget: quotation.totalAmount || 0,
          projectValue: quotation.totalAmount || 0,
          priority: 'High',
          status: 'In Progress',
          progress: 10,
          milestones,
          projectManager: req.user._id
        });
        quotation.convertedProject = createdProject._id;
      }

      // Auto-generate Initial Tax / Proforma Invoice (if not already converted)
      if (!quotation.convertedInvoice) {
        const invCount = await Invoice.countDocuments({ tenantId });
        const invoiceNumber = `INV-${invCount + 5001}`;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 15);

        createdInvoice = await Invoice.create({
          tenantId,
          invoiceNumber,
          customer: quotation.customer,
          opportunity: quotation.opportunity,
          quotation: quotation._id,
          project: quotation.convertedProject,
          dueDate,
          lineItems: quotation.lineItems || [],
          subtotal: quotation.subtotal || 0,
          taxTotal: quotation.taxTotal || 0,
          totalAmount: quotation.totalAmount || 0,
          amountPaid: 0,
          balanceDue: quotation.totalAmount || 0,
          paymentTerms: 'Net 15 Days',
          status: 'Issued',
          createdBy: req.user._id
        });
        quotation.convertedInvoice = createdInvoice._id;
      }
    } else if (action === 'revise') {
      quotation.status = 'Revised';
      quotation.revisionNotes = reason || 'Revision requested by client.';
      quotation.negotiationHistory.push({
        requestedByName: actorName,
        requestedByMobile: actorMobile,
        ...(targetBudget ? { targetBudget: Number(targetBudget) } : {}),
        message: reason || 'Requested commercial/scope revision.'
      });
    } else {
      quotation.status = 'Rejected';
      if (reason) quotation.rejectionReason = reason;
    }

    await quotation.save();

    await Activity.create({
      tenantId,
      customer: quotation.customer,
      type: 'Quotation',
      title: `Quotation ${quotation.status}`,
      description: `Quotation ${quotation.quotationNumber} marked ${quotation.status} by ${actorName}${actorMobile ? ` (${actorMobile})` : ''}.`,
      performedBy: req.user._id
    });

    res.status(200).json({
      success: true,
      message: `Quotation ${quotation.status} successfully`,
      data: quotation,
      convertedProject: createdProject,
      convertedInvoice: createdInvoice
    });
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
