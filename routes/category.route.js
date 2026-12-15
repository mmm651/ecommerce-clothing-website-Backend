const express = require('express');
const router = express.Router();
const {getAllCategories,getCategoryBySlug,addCategory,updateCategory,deleteCategory} = require('../controllers/category.controller');
const {authenticate,optionalAuth} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const {upload} = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const categoryValidation = require('../validations/category.validation');

router.get('/',optionalAuth,getAllCategories);
router.get('/:slug',optionalAuth,getCategoryBySlug);

router.post('/',authenticate,authorize('admin'),upload.single('imgURL'),validate(categoryValidation.addCategory),addCategory);
router.patch('/:slug',authenticate,authorize('admin'),upload.single('imgURL'),validate(categoryValidation.updateCategory),updateCategory);
router.delete('/:slug',authenticate,authorize('admin'),deleteCategory);

module.exports = router;
