const express = require('express');
const router = express.Router();
const {getPage,updatePage} = require('../controllers/page.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const pageValidation = require('../validations/page.validation');

router.get('/:slug',getPage);
router.put('/:slug',authenticate,authorize('admin'),validate(pageValidation.updatePage),updatePage);

module.exports = router;
