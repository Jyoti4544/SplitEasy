const jwt = require('jsonwebtoken');

// This middleware runs before every protected route
// It checks if the request has a valid token
function verifyToken(req, res, next) {

  // Token comes in request header like:
  // Authorization: Bearer eyJhbGci...
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1]; // get part after "Bearer "

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    // Verify token using secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user info to request
    next();             // move to next function (the actual route)
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = verifyToken;
