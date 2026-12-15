const express = require('express');
const router = express.Router();
const {signup,login,me,addUser,getAllUsers,getAddresses,addAddress,updateAddress,deleteAddress,setDefaultAddress} = require('../controllers/user.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/role.middleware');
const {authLimiter} = require('../middlewares/rateLimiter.middleware');
const validate = require('../middlewares/validate.middleware');
const authValidation = require('../validations/auth.validation');
const userValidation = require('../validations/user.validation');

router.post('/signup',authLimiter,validate(authValidation.signup),signup);
router.post('/login',authLimiter,validate(authValidation.login),login);
router.get('/me',authenticate,me);

router.get('/addresses',authenticate,getAddresses);
router.post('/addresses',authenticate,validate(userValidation.addAddress),addAddress);
router.patch('/addresses/:addressId',authenticate,validate(userValidation.updateAddress),updateAddress);
router.patch('/addresses/:addressId/default',authenticate,setDefaultAddress);
router.delete('/addresses/:addressId',authenticate,deleteAddress);

router.get('/',authenticate,authorize('admin'),getAllUsers);
router.post('/',authenticate,authorize('admin'),validate(userValidation.addUser),addUser);

module.exports = router;
