const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Login/Register/Forgot
router.get('/login', (req, res) => res.render('auth/login', { error: null }));
router.post('/login', authController.login);

router.get('/register', (req, res) => res.render('auth/register', { error: null }));
router.post('/register', authController.register);

router.get('/forgot', (req, res) => res.render('auth/forgot', { error: null }));
router.post('/forgot', authController.resetPassword);

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;
