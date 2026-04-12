const router = require('express').Router();
const { getCart, addToCart, updateCart, removeFromCart, clearCart } = require('../controllers/cartController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/',          getCart);
router.post('/',         addToCart);
router.put('/:id',       updateCart);
router.delete('/clear',  clearCart);
router.delete('/:id',    removeFromCart);

module.exports = router;
