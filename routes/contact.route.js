const express = require('express');
const router = express.Router();
const {sendMessage,getAllMessages,getMessage,deleteMessage} = require('../controllers/contact.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const {contactLimiter} = require('../middlewares/rateLimiter.middleware');
const validate = require('../middlewares/validate.middleware');
const contactValidation = require('../validations/contact.validation');

router.post('/',contactLimiter,validate(contactValidation.sendMessage),sendMessage);
router.get('/',authenticate,authorize('admin'),getAllMessages);
router.get('/:id',authenticate,authorize('admin'),getMessage);
router.delete('/:id',authenticate,authorize('admin'),deleteMessage);

module.exports = router;
