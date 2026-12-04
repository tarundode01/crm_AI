const express = require('express');
const router = express.Router();
const {
  createCustomer,
  getCustomers,
  getCustomer360,
  updateCustomer,
  archiveCustomer,
  addCustomerNote
} = require('../controllers/customerController');
const { protect, checkPermission } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .post(checkPermisschroion('create'), createCustomer)
  .get(checkPermission('view'), getCustomers);

router.route('/:id')
  .get(checkPermission('view'), getCustomer360)
  .put(checkPermission('edit'), updateCustomer);

router.post('/:id/archive', checkPermission('archive'), archiveCustomer);
router.post('/:id/notes', checkPermission('edit'), addCustomerNote);

module.exports = router;
