const jwt = require('jsonwebtoken');

/**
 * Helper to extract token from Authorization header ("Bearer <token>")
 * OR Cookie header ("token=<token>") without third-party cookie parsers.
 */
const extractToken = (req) => {
  // 1. Check Authorization Bearer header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  // 2. Check Cookie header (matches Fig 2 Postman screenshot: Cookie: token=...)
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map((c) => c.trim());
    const tokenCookie = cookies.find((c) => c.startsWith('token='));
    if (tokenCookie) {
      return tokenCookie.split('=')[1];
    }
  }

  return null;
};

// Verify JWT for protected routes
const verifyToken = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, username, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Role-Based Access Control (RBAC) middleware
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied: requires role [${allowedRoles.join(', ')}]`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };
