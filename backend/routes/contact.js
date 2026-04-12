const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { verifyToken, adminOnly } = require('../middleware/auth');

router.post('/', contactController.sendMessage);
router.get('/admin', verifyToken, adminOnly, contactController.getAllMessages);
router.put('/admin/:id/read', verifyToken, adminOnly, contactController.markAsRead);
router.delete('/admin/:id', verifyToken, adminOnly, contactController.deleteMessage);

module.exports = router;
