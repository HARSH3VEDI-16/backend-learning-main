const router = require('express').Router();
const passport = require('passport');
const { getMe, logout, googleCallback } = require('../controllers/auth.controller');
const { isAuthenticated } = require('../middleware/auth');

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login` }), googleCallback);
router.get('/me', isAuthenticated, getMe);
router.post('/logout', isAuthenticated, logout);

module.exports = router;
