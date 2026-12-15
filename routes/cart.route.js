const express = require('express');
const router = express.Router();
const {getCart,addItem,updateItem,removeItem,clearCart,acceptPrices,mergeCart} = require('../controllers/cart.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const cartValidation = require('../validations/cart.validation');

router.get('/',authenticate,getCart);
router.post('/',authenticate,validate(cartValidation.addItem),addItem);
router.post('/merge',authenticate,validate(cartValidation.mergeCart),mergeCart);

router.patch('/accept-prices',authenticate,acceptPrices);
router.patch('/:itemId',authenticate,validate(cartValidation.updateItem),updateItem);

router.delete('/:itemId',authenticate,removeItem);
router.delete('/',authenticate,clearCart);

module.exports = router;
