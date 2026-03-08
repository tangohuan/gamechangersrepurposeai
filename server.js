require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { AuthManager } = require('./middleware/auth');
const { GumroadAPI } = require('./api/gumroad');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'healthy', timestamp: new Date().toISOString() });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, gumroadAccessToken } = req.body;
    const user = await AuthManager.register(email, password, gumroadAccessToken);
    res.status(201).json({ success: true, user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await AuthManager.login(email, password);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
});

app.use('/api/gumroad', AuthManager.middleware);

app.get('/api/gumroad/user', async (req, res) => {
  try {
    const userData = await req.gumroad.getUser();
    res.json(userData);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gumroad/products', async (req, res) => {
  try {
    const products = await req.gumroad.getProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gumroad/sales', async (req, res) => {
  try {
    const sales = await req.gumroad.getSales(req.query);
    res.json(sales);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gumroad/products/:id/subscribers', async (req, res) => {
  try {
    const subscribers = await req.gumroad.getSubscribers(req.params.id);
    res.json(subscribers);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gumroad/licenses/verify', async (req, res) => {
  try {
    const { productPermalink, licenseKey } = req.body;
    const result = await req.gumroad.verifyLicense(productPermalink, licenseKey);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Server running on http://localhost:' + PORT);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});