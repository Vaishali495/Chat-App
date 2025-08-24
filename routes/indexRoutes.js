const express = require('express');
const router = express.Router();
const indexController = require('../controllers/indexController');
const isLogin = require('../middlewares/isLogin');

router.get('/',isLogin,indexController.handleHomeRoute);

router.get('/login',indexController.handleLoginGet);
router.post('/login',indexController.handleLoginPost);

router.get('/signup',indexController.handleSignUpGet);
router.post('/signup',indexController.handleSignUpPost);

router.get('/profile',indexController.handleProfileGet);
router.get('/logout',indexController.handleLogOut);

module.exports = router;