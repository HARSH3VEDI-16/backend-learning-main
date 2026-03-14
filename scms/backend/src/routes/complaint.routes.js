const router = require('express').Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createComplaint, getMyComplaints, getComplaintById,
  getAllComplaints, updateComplaint, getAnalytics,
} = require('../controllers/complaint.controller');

router.post('/', isAuthenticated, upload.array('attachments', 5), createComplaint);
router.get('/my', isAuthenticated, getMyComplaints);
router.get('/analytics', isAdmin, getAnalytics);
router.get('/', isAdmin, getAllComplaints);
router.get('/:id', isAuthenticated, getComplaintById);
router.patch('/:id', isAdmin, updateComplaint);

module.exports = router;
