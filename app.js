require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.set('view engine', 'ejs');
app.use(express.static('public'));

// Set user from token to res.locals for EJS
const jwt = require('jsonwebtoken');
app.use((req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    res.locals.user = null;
    return next();
  }
  try {
    res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.locals.user = null;
  }
  next();
});

// Routes
app.use('/', require('./routes/authRoutes'));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/user', require('./routes/userRoutes'));

// Home
app.get('/', (req, res) => res.render('home'));

// Error page
app.use((req, res) => res.status(404).render('error', { message: 'Page not found' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
