const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const ADMIN_EMAIL = 'admin@hyperverge.co';
const ADMIN_PASSWORD = 'admin123';

// Login
exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email.trim().toLowerCase();

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign({ role: 'admin', name: 'Admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.cookie('token', token, { httpOnly: true });
      return res.redirect('/admin/dashboard');
    }

    const user = await User.findOne({ email });
    if (!user) return res.render('auth/login', { error: 'User not found' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.render('auth/login', { error: 'Invalid password' });

    const token = jwt.sign({ id: user._id, name: user.name, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true });
    res.redirect('/user/dashboard');
  } catch (err) {
    console.error(err);
    res.render('auth/login', { error: 'Login failed. Please try again.' });
  }
};

// Register
exports.register = async (req, res) => {
  try {
    let { name, email, password } = req.body;
    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name || !email || !password) return res.render('auth/register', { error: 'All fields are required' });
    if (email === ADMIN_EMAIL) return res.render('auth/register', { error: 'Admin email is reserved' });

    const existing = await User.findOne({ email });
    if (existing) return res.render('auth/register', { error: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: 'user' });

    const token = jwt.sign({ id: user._id, name: user.name, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true });
    res.redirect('/user/dashboard');
  } catch (err) {
    console.error(err);
    res.render('auth/register', { error: 'Registration failed. Please try again.' });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email.trim().toLowerCase();

    if (!email || !password) return res.render('auth/forgot', { error: 'Both fields are required' });

    const user = await User.findOne({ email });
    if (!user) return res.render('auth/forgot', { error: 'Email not found' });

    user.password = await bcrypt.hash(password, 10);
    await user.save();
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.render('auth/forgot', { error: 'Password reset failed' });
  }
};
