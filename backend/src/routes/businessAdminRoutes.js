const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAdminDashboard,
  createUserByAdmin,
  updateUserStatusByAdmin,
  addOrgUnit,
  updateAdminConfig,
} = require('../controllers/businessAdminController');

router.use(protect, authorize('Admin', 'Business Admin', 'Owner', 'Super Admin'));

router.get('/dashboard', getAdminDashboard);
router.post('/users', createUserByAdmin);
router.patch('/users/:userId', updateUserStatusByAdmin);
router.post('/org-structure', addOrgUnit);
router.put('/config', updateAdminConfig);

module.exports = router;
