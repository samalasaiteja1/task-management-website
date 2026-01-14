const jwt = require('jsonwebtoken');

exports.verifyAdmin = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.render('error', { message: 'Access denied' });
    req.user = decoded;
    next();
  } catch {
    res.redirect('/login');
  }
};

exports.verifyUser = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'user') return res.render('error', { message: 'Access denied' });
    req.user = decoded;
    next();
  } catch {
    res.redirect('/login');
  }
};
