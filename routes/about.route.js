const express = require('express');
const router = express.Router();
const {getAbout,updateAbout} = require('../controllers/about.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const aboutValidation = require('../validations/about.validation');

router.get('/',getAbout);
router.patch('/',authenticate,authorize('admin'),validate(aboutValidation.updateAbout),updateAbout);

module.exports = router;
