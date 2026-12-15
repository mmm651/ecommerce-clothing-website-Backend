const express = require('express');
const router = express.Router();
const {getDashboard,salesReport} = require('../controllers/dashboard.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');

router.get('/',authenticate,authorize('admin'),getDashboard);
router.get('/sales',authenticate,authorize('admin'),salesReport);

module.exports = router;
