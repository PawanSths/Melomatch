const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization');

  if (!token || !token.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token format' });
  }

  const accessToken = token.split(' ')[1];

  jwt.verify(accessToken, 'your_secret_key', (err, decodedToken) => {
    if (err) {
      console.error('Token Verification Error:', err);
      return res.status(403).json({ message: 'Forbidden: Invalid token' });
    }

    // Attach userId and isAdmin to req.user
    req.user = {
      userId: decodedToken.userId,
      isAdmin: decodedToken.isAdmin || false,
    };

    next(); 
  });
};

module.exports = { authenticateToken };
