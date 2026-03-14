const router = require('express').Router();
const { isAuthenticated } = require('../middleware/auth');
const { getNotifications, markRead, markAllRead } = require('../controllers/notification.controller');

router.get('/', isAuthenticated, getNotifications);
router.patch('/read-all', isAuthenticated, markAllRead);
router.patch('/:id/read', isAuthenticated, markRead);

module.exports = router;
