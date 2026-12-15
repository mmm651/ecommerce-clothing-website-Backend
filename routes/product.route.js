const express = require('express');
const router = express.Router();
const {getAllProducts,addProduct,getProductBySlug,relatedProducts,updateProduct,deleteProduct} = require('../controllers/product.controller');
const {addTestimonial,getProductTestimonials} = require('../controllers/testimonial.controller');
const {authenticate,optionalAuth} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const {upload} = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const productValidation = require('../validations/product.validation');
const testimonialValidation = require('../validations/testimonial.validation');

router.get('/',optionalAuth,getAllProducts);
router.post('/',authenticate,authorize('admin'),upload.single('imgURL'),validate(productValidation.addProduct),addProduct);

router.get('/:slug/related',relatedProducts);
router.get('/:slug/testimonials',getProductTestimonials);
router.post('/:slug/testimonials',authenticate,validate(testimonialValidation.addTestimonial),addTestimonial);

router.get('/:slug',optionalAuth,getProductBySlug);
router.patch('/:slug',authenticate,authorize('admin'),upload.single('imgURL'),validate(productValidation.updateProduct),updateProduct);
router.delete('/:slug',authenticate,authorize('admin'),deleteProduct);

module.exports = router;
