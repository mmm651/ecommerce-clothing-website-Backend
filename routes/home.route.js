const express = require('express');
const router = express.Router();
const {getHome,updateHome,setSections} = require('../controllers/home.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const homeValidation = require('../validations/home.validation');

router.get('/',getHome);
router.patch('/',authenticate,authorize('admin'),validate(homeValidation.updateHome),updateHome);
router.put('/sections',authenticate,authorize('admin'),validate(homeValidation.setSections),setSections);

module.exports = router;
