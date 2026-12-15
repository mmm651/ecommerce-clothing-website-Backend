const express = require('express');
const router = express.Router();
const {getAllFaqs,addFaq,updateFaq,deleteFaq} = require('../controllers/faq.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const faqValidation = require('../validations/faq.validation');

router.get('/',getAllFaqs);
router.post('/',authenticate,authorize('admin'),validate(faqValidation.addFaq),addFaq);
router.patch('/:id',authenticate,authorize('admin'),validate(faqValidation.updateFaq),updateFaq);
router.delete('/:id',authenticate,authorize('admin'),deleteFaq);

module.exports = router;
