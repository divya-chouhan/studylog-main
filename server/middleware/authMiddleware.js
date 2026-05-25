const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const authHeader = req.get('Authorization') || '';
  const [scheme, credentials] = authHeader.split(' ');
  const token = scheme === 'Bearer' ? credentials : null;

  if (!token) return res.status(401).json({ message: 'Not authenticated.' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again.' });
  }
};

module.exports = { protect };
