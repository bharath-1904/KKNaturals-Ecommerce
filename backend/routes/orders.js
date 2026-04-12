const router = require('express').Router();
const { placeOrder, getMyOrders, getOrderById, cancelOrder } = require('../controllers/orderController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.post('/',           placeOrder);
router.get('/',            getMyOrders);
router.get('/:id',         getOrderById);
router.put('/:id/cancel',  cancelOrder);

module.exports = router;
