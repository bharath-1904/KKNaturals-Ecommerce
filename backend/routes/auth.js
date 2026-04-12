const router = require('express').Router();
const { register, login, getMe, forgotPassword, resetPassword } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

router.post('/register',        register);
router.post('/login',           login);
router.get('/me',               verifyToken, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password',  resetPassword);

module.exports = router;
