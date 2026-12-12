const User = require('../models/User');
const Tenant = require('../models/Tenant');
const Customer = require('../models/Customer');
const SalesLead = require('../models/SalesLead');
const SalesDeal = require('../models/SalesDeal');
const Quotation = require('../models/Quotation');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const SupportTicket = require('../models/SupportTicket');
const BusinessAdminConfig = require('../models/BusinessAdminConfig');
const { Task } = require('../models/CRMOperations');

exports.getOwnerDashboard = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const [tenant, users, customers, leads, deals, quotations, invoices, payments, tickets, config, overdueTasks] = await Promise.all([
      Tenant.findById(tenantId).lean(),
      User.find({ tenantId }).select('-password -activeSessions').sort({ createdAt: -1 }).lean(),
      Customer.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      SalesLead.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      SalesDeal.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      Quotation.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      Payment.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      SupportTicket.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      BusinessAdminConfig.findOne({ tenantId }).lean(),
      Task.find({ tenantId, $or: [{ status: 'Overdue' }, { status: { $in: ['Pending', 'In Progress'] }, dueDate: { $lt: new Date() } }] })
        .select('taskId title taskType priority dueDate status assignedTo customer')
        .sort({ dueDate: 1 })
        .limit(200)
        .lean(),
    ]);

    const wonDeals = deals.filter((d) => d.stage === 'Won');
    const wonRevenue = wonDeals.reduce((s, d) => s + (Number(d.dealValue) || 0), 0);
    const pipelineValue = deals.filter((d) => !['Won', 'Lost'].includes(d.stage)).reduce((s, d) => s + (Number(d.dealValue) || 0), 0);
    const invoicedAmount = invoices.reduce((s, i) => s + (Number(i.totalAmount || i.amount) || 0), 0);
    const collectedAmount = payments.filter((p) => ['Verified', 'Completed', 'Paid'].includes(p.status)).reduce((s, p) => s + (Number(p.amount) || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        owner: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          employeeId: req.user.employeeId,
        },
        tenant: tenant || {},
        kpis: {
          totalEmployees: users.filter((u) => !['Customer Portal User', 'Owner', 'Business Owner', 'Super Admin'].includes(u.role)).length,
          activeEmployees: users.filter((u) => !['Customer Portal User', 'Owner', 'Business Owner', 'Super Admin'].includes(u.role) && u.accountStatus === 'Approved' && u.isActive !== false).length,
          totalAdmins: users.filter((u) => u.role === 'Admin' || u.role === 'Business Admin').length,
          totalManagers: users.filter((u) => u.role === 'Sales Manager').length,
          totalExecutives: users.filter((u) => u.role === 'Sales Executive').length,
          totalCustomers: customers.length,
          totalLeads: leads.length,
          unassignedLeads: leads.filter((l) => !l.assignedTo).length,
          totalDeals: deals.length,
          wonDeals: wonDeals.length,
          wonRevenue,
          pipelineValue,
          invoicedAmount,
          collectedAmount,
          pendingQuotations: quotations.filter((q) => q.status === 'Pending Approval' || q.status === 'Pending').length,
          openTickets: tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length,
          overdueTasks: overdueTasks.length,
        },
        users,
        customers,
        leads,
        deals,
        quotations,
        invoices,
        payments,
        tickets,
        overdueTasks,
        config: config || {},
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.appointBusinessAdmin = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { name, email, password, mobile, department, designation, role } = req.body;
    const allowedRole = ['Admin', 'Sales Manager', 'Sales Executive'].includes(role) ? role : 'Admin';
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    const exists = await User.findOne({ tenantId, email: String(email).toLowerCase() }).select('_id').lean();
    if (exists) return res.status(400).json({ success: false, message: 'An account with this email already exists in your company.' });

    const adminUser = await User.create({
      tenantId,
      name,
      email: String(email).toLowerCase(),
      password,
      mobile,
      role: allowedRole,
      employeeId: `${allowedRole === 'Admin' ? 'ADM' : allowedRole === 'Sales Manager' ? 'MGR' : 'EMP'}-${Date.now().toString().slice(-5)}`,
      department: department || 'Administration',
      designation: designation || allowedRole,
      accountStatus: 'Approved',
      permissions: ['view', 'create', 'edit', 'export', 'approve', 'assign'],
    });
    return res.status(201).json({ success: true, data: { _id: adminUser._id, name: adminUser.name, email: adminUser.email, role: adminUser.role } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAdminByOwner = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { userId } = req.params;
    const { accountStatus, isActive, permissions, department, designation } = req.body;
    const update = {};
    if (accountStatus) update.accountStatus = accountStatus;
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (Array.isArray(permissions)) update.permissions = permissions;
    if (department !== undefined) update.department = department;
    if (designation !== undefined) update.designation = designation;

    const updated = await User.findOneAndUpdate({ _id: userId, tenantId }, { $set: update }, { new: true }).select('-password');
    if (!updated) return res.status(404).json({ success: false, message: 'User not found in your company.' });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.resetStaffPasswordByOwner = async (req, res) => {
  try {
    const password = String(req.body.password || '');
    if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 10 characters and include uppercase, lowercase, number, and symbol.' });
    }

    const user = await User.findOne({ _id: req.params.userId, tenantId: req.tenantId }).select('+password');
    if (!user || ['Owner', 'Business Owner', 'Super Admin', 'Customer Portal User'].includes(user.role)) {
      return res.status(404).json({ success: false, message: 'Staff account not found in your company.' });
    }

    user.password = password;
    await user.save();
    return res.status(200).json({ success: true, message: 'Staff password reset successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCompanyByOwner = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const { name, gstin, pan, legalStructure, registrationNumber, industry, address, city, state, postalCode, country, officialEmail, officialMobile, website, currency, timezone, masterKey } = req.body;
    const update = {};
    if (name) update.name = name;
    if (gstin !== undefined) update.gstin = gstin;
    if (pan !== undefined) update.pan = pan;
    if (legalStructure !== undefined) update.legalStructure = legalStructure;
    if (registrationNumber !== undefined) update.registrationNumber = registrationNumber;
    if (industry !== undefined) update.industry = industry;
    if (address !== undefined) update.address = address;
    if (city !== undefined) update.city = city;
    if (state !== undefined) update.state = state;
    if (postalCode !== undefined) update.postalCode = postalCode;
    if (country !== undefined) update.country = country;
    if (officialEmail !== undefined) update.officialEmail = officialEmail;
    if (officialMobile !== undefined) update.officialMobile = officialMobile;
    if (website !== undefined) update.website = website;
    if (currency !== undefined) update['settings.currency'] = currency;
    if (timezone !== undefined) update['settings.timezone'] = timezone;
    if (masterKey !== undefined) {
      const normalizedMasterKey = String(masterKey).trim();
      if (!normalizedMasterKey) {
        return res.status(400).json({ success: false, message: 'Company Master Key cannot be empty.' });
      }
      const existingTenant = await Tenant.findOne({ masterKey: normalizedMasterKey, _id: { $ne: tenantId } }).select('_id').lean();
      if (existingTenant) {
        return res.status(409).json({ success: false, message: 'This Company Master Key is already in use. Choose another key.' });
      }
      update.masterKey = normalizedMasterKey;
    }

    const updated = await Tenant.findByIdAndUpdate(tenantId, { $set: update }, { new: true }).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Company not found.' });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
