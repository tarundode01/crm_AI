const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getManagerDashboard,
  assignLeads,
  reviewQuotation,
  setEmployeeTarget,
  assignTask,
  sendAnnouncement,
  getAccountRequests,
  updateAccountRequest,
  clearDemoData,
} = require('../controllers/salesManagerController');

// Strict RBAC: Only Sales Manager or Admin can access any Sales Manager endpoint
router.use(protect, authorize('Sales Manager', 'Admin'));

router.get('/dashboard', getManagerDashboard);
router.post('/leads/assign', assignLeads);
router.post('/quotations/:id/review', reviewQuotation);
router.post('/targets', setEmployeeTarget);
router.post('/tasks', assignTask);
router.post('/announcements', sendAnnouncement);
router.get('/account-requests', getAccountRequests);
router.patch('/account-requests/:employeeId', updateAccountRequest);
router.get('/team', getSalesTeam);
router.delete('/demo-data', clearDemoData);

module.exports = router;
