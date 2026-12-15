const express = require('express');
const router = express.Router();
const {getAllSubCategories,getSubCategoryBySlug,addSubCategory,updateSubCategory,deleteSubCategory} = require('../controllers/subCategory.controller');
const {authenticate,optionalAuth} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const {upload} = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const subCategoryValidation = require('../validations/subCategory.validation');

router.get('/',optionalAuth,getAllSubCategories);
router.get('/:slug',optionalAuth,getSubCategoryBySlug);

router.post('/',authenticate,authorize('admin'),upload.single('imgURL'),validate(subCategoryValidation.addSubCategory),addSubCategory);
router.patch('/:slug',authenticate,authorize('admin'),upload.single('imgURL'),validate(subCategoryValidation.updateSubCategory),updateSubCategory);
router.delete('/:slug',authenticate,authorize('admin'),deleteSubCategory);

module.exports = router;
