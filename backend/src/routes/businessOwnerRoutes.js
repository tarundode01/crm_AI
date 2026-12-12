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
} = require('../controllers/businessOwnerController');

router.use(protect, authorize('Owner', 'Business Owner', 'Super Admin'));

router.get('/dashboard', getOwnerDashboard);
router.post('/admins', appointBusinessAdmin);
router.patch('/admins/:userId/password', resetStaffPasswordByOwner);
router.patch('/admins/:userId', updateAdminByOwner);
router.patch('/staff/:userId', updateStaffByOwner);
router.delete('/staff/:userId', deleteStaffByOwner);
router.put('/company', updateCompanyByOwner);

module.exports = router;
