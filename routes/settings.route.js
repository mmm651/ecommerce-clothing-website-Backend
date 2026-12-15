const express = require('express');
const router = express.Router();
const {getSettings,updateSettings} = require('../controllers/settings.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const settingsValidation = require('../validations/settings.validation');

router.get('/',getSettings);
router.put('/',authenticate,authorize('admin'),validate(settingsValidation.updateSettings),updateSettings);

module.exports = router;
