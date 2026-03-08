const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const users = new Map();

class AuthManager {
  static async register(email, password, gumroadAccessToken) {
    if (users.has(email)) {
      throw new Error('User already exists');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      gumroadAccessToken,
      createdAt: new Date()
    };
    users.set(email, user);
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  static async login(email, password) {
    const user = users.get(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key-change-this',
      { expiresIn: '24h' }
    );
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        gumroadAccessToken: user.gumroadAccessToken
      }
    };
  }

  static middleware(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'No token provided' });
      }
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this');
      req.user = decoded;
      const user = users.get(decoded.email);
      if (user && user.gumroadAccessToken) {
        const { GumroadAPI } = require('../api/gumroad');
        req.gumroad = new GumroadAPI(user.gumroadAccessToken);
      }
      next();
    } catch (error) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }
  }
}

module.exports = { AuthManager };