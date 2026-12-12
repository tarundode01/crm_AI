const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getOwnerDashboard,
  appointBusinessAdmin,
  updateAdminByOwner,
  updateStaffByOwner,
  deleteStaffByOwner,
  resetStaffPasswordByOwner,
  updateCompanyByOwner,
  createOwnerSalesRecord,
  updateOwnerSalesRecord,
  deleteOwnerSalesRecord,
} = require('../controllers/businessOwnerController');

router.use(protect, authorize('Owner', 'Business Owner', 'Super Admin'));

router.get('/dashboard', getOwnerDashboard);
router.post('/admins', appointBusinessAdmin);
router.patch('/admins/:userId/password', resetStaffPasswordByOwner);
router.patch('/admins/:userId', updateAdminByOwner);
router.patch('/staff/:userId', updateStaffByOwner);
router.delete('/staff/:userId', deleteStaffByOwner);
router.put('/company', updateCompanyByOwner);
router.post('/sales-records', createOwnerSalesRecord);
router.patch('/sales-records/:recordId', updateOwnerSalesRecord);
router.delete('/sales-records/:recordId', deleteOwnerSalesRecord);

module.exports = router;
