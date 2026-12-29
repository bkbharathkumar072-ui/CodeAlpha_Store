const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const { run, get, all, initDb } = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const HOST = '0.0.0.0';
const SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === 'production'
    ? null
    : 'local-development-only-secret-change-before-deploy');

if (!SECRET) {
  throw new Error('JWT_SECRET must be set in production. Configure it in Render Environment Variables.');
}

app.use(express.json({ limit: '1mb' }));

// Health check for Render
app.get('/health', (req, res) => res.status(200).json({ status: 'ok', service: 'shopalpha' }));

// Static assets
app.use(express.static(path.join(__dirname, 'public')));

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in to continue' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}

app.post('/api/register', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  if (!name || !email || password.length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (6+ chars) required' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const info = await run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hash]);
    const user = { id: info.lastID, name, email };
    const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err) {
    if (err && err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Email is already registered' });
    }
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const row = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!row || !(await bcrypt.compare(password, row.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = { id: row.id, name: row.name, email: row.email };
    const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const category = (req.query.category || '').trim();
    const sort = req.query.sort || '';

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (q) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (sort === 'price_asc') sql += ' ORDER BY price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY price DESC';
    else sql += ' ORDER BY id ASC';

    const rows = await all(sql, params);
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await get('SELECT * FROM products WHERE id = ?', [Number(req.params.id)]);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch {
    res.status(500).json({ error: 'Failed to load product' });
  }
});

app.post('/api/orders', auth, async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty' });
  }

  try {
    await run('BEGIN TRANSACTION');
    let total = 0;
    const verifiedItems = [];

    for (const item of items) {
      const prod = await get('SELECT * FROM products WHERE id = ?', [Number(item.id)]);
      if (!prod) {
        throw new Error('One of the products no longer exists');
      }
      const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
      if (prod.stock < qty) {
        throw new Error(`Only ${prod.stock} left in stock for ${prod.name}`);
      }
      await run('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, prod.id]);
      total += prod.price * qty;
      verifiedItems.push({ id: prod.id, name: prod.name, price: prod.price, qty });
    }

    const info = await run(
      'INSERT INTO orders (user_id, total, items_json) VALUES (?, ?, ?)',
      [req.user.id, total, JSON.stringify(verifiedItems)]
    );
    await run('COMMIT');

    res.status(201).json({
      orderId: info.lastID,
      total,
      items: verifiedItems,
      status: 'Confirmed'
    });
  } catch (err) {
    try {
      await run('ROLLBACK');
    } catch {}
    res.status(400).json({ error: err.message || 'Order failed' });
  }
});

app.get('/api/orders', auth, async (req, res) => {
  try {
    const rows = await all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows.map((r) => ({ ...r, items: JSON.parse(r.items_json) })));
  } catch {
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

// SPA fallback for unmatched non-API routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

initDb()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`ShopAlpha v2.3 listening on http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
