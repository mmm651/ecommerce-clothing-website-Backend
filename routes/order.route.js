const express = require('express');
const router = express.Router();
const {placeOrder,myOrders,getAllOrders,getOrder,cancelOrder,updateStatus} = require('../controllers/order.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const orderValidation = require('../validations/order.validation');

router.post('/',authenticate,validate(orderValidation.placeOrder),placeOrder);
router.get('/',authenticate,myOrders);
router.get('/all',authenticate,authorize('admin'),getAllOrders);
router.get('/:id',authenticate,getOrder);
router.patch('/:id/cancel',authenticate,cancelOrder);
router.patch('/:id/status',authenticate,authorize('admin'),validate(orderValidation.updateStatus),updateStatus);

module.exports = router;
