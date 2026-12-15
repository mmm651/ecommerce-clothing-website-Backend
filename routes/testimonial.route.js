const express = require('express');
const router = express.Router();
const {getAllTestimonials,updateTestimonialStatus,deleteTestimonial} = require('../controllers/testimonial.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const testimonialValidation = require('../validations/testimonial.validation');

router.get('/',authenticate,authorize('admin'),getAllTestimonials);
router.patch('/:id/status',authenticate,authorize('admin'),validate(testimonialValidation.updateTestimonialStatus),updateTestimonialStatus);
router.delete('/:id',authenticate,authorize('admin'),deleteTestimonial);

module.exports = router;
