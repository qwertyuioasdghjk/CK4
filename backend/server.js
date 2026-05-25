const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
};

// ===== AUTH ROUTES =====
app.post('/api/auth/register', (req, res) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!['Admin', 'Trader', 'Viewer'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
    [username, email, hashedPassword, role],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'User already exists' });
      }
      res.json({ message: 'User registered successfully', userId: this.lastID });
    }
  );
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, username: user.username, role: user.role, balance: user.balance } });
  });
});

// ===== CRYPTO ROUTES =====
app.get('/api/cryptos', (req, res) => {
  db.all('SELECT * FROM cryptocurrencies ORDER BY name', (err, cryptos) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(cryptos);
  });
});

app.get('/api/cryptos/:id', (req, res) => {
  db.get('SELECT * FROM cryptocurrencies WHERE id = ?', [req.params.id], (err, crypto) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!crypto) return res.status(404).json({ error: 'Crypto not found' });
    res.json(crypto);
  });
});

// Admin only - update crypto prices
app.put('/api/cryptos/:id', authenticate, (req, res) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Only Admin can update prices' });
  }

  const { price, change_24h } = req.body;
  db.run(
    'UPDATE cryptocurrencies SET price = ?, change_24h = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [price, change_24h, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Crypto updated successfully' });
    }
  );
});

// ===== TRANSACTION ROUTES =====
app.post('/api/transactions/buy', authenticate, (req, res) => {
  if (req.user.role === 'Viewer') {
    return res.status(403).json({ error: 'Viewers cannot make transactions' });
  }

  const { crypto_id, amount } = req.body;

  db.get('SELECT * FROM cryptocurrencies WHERE id = ?', [crypto_id], (err, crypto) => {
    if (err || !crypto) return res.status(404).json({ error: 'Crypto not found' });

    const totalCost = amount * crypto.price;

    db.get('SELECT balance FROM users WHERE id = ?', [req.user.id], (err, user) => {
      if (err || !user) return res.status(404).json({ error: 'User not found' });

      if (user.balance < totalCost) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }

      // Insert transaction
      db.run(
        'INSERT INTO transactions (user_id, crypto_id, type, amount, price_per_unit, total_cost) VALUES (?, ?, ?, ?, ?, ?)',
        [req.user.id, crypto_id, 'BUY', amount, crypto.price, totalCost],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          // Update user balance
          db.run('UPDATE users SET balance = balance - ? WHERE id = ?', [totalCost, req.user.id]);

          // Update or insert portfolio
          db.run(
            'INSERT INTO portfolio (user_id, crypto_id, quantity, bought_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, crypto_id) DO UPDATE SET quantity = quantity + ?',
            [req.user.id, crypto_id, amount, crypto.price, amount],
            (err) => {
              if (err) return res.status(500).json({ error: err.message });
              res.json({ message: 'Purchase successful', transactionId: this ? this.lastID : 'N/A' });
            }
          );
        }
      );
    });
  });
});

app.post('/api/transactions/sell', authenticate, (req, res) => {
  if (req.user.role === 'Viewer') {
    return res.status(403).json({ error: 'Viewers cannot make transactions' });
  }

  const { crypto_id, amount } = req.body;

  db.get('SELECT quantity FROM portfolio WHERE user_id = ? AND crypto_id = ?', [req.user.id, crypto_id], (err, portfolio) => {
    if (err || !portfolio || portfolio.quantity < amount) {
      return res.status(400).json({ error: 'Insufficient crypto holdings' });
    }

    db.get('SELECT price FROM cryptocurrencies WHERE id = ?', [crypto_id], (err, crypto) => {
      if (err || !crypto) return res.status(404).json({ error: 'Crypto not found' });

      const totalProceeds = amount * crypto.price;

      db.run(
        'INSERT INTO transactions (user_id, crypto_id, type, amount, price_per_unit, total_cost) VALUES (?, ?, ?, ?, ?, ?)',
        [req.user.id, crypto_id, 'SELL', amount, crypto.price, totalProceeds],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          db.run('UPDATE users SET balance = balance + ? WHERE id = ?', [totalProceeds, req.user.id]);
          db.run('UPDATE portfolio SET quantity = quantity - ? WHERE user_id = ? AND crypto_id = ?', [amount, req.user.id, crypto_id]);

          res.json({ message: 'Sale successful', transactionId: this ? this.lastID : 'N/A' });
        }
      );
    });
  });
});

app.get('/api/transactions', authenticate, (req, res) => {
  db.all(
    `SELECT t.*, c.symbol, c.name FROM transactions t JOIN cryptocurrencies c ON t.crypto_id = c.id 
     WHERE t.user_id = ? ORDER BY t.created_at DESC`,
    [req.user.id],
    (err, transactions) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(transactions);
    }
  );
});

// ===== PORTFOLIO ROUTES =====
app.get('/api/portfolio', authenticate, (req, res) => {
  db.all(
    `SELECT p.*, c.symbol, c.name, c.price, (p.quantity * c.price) AS current_value 
     FROM portfolio p JOIN cryptocurrencies c ON p.crypto_id = c.id 
     WHERE p.user_id = ?`,
    [req.user.id],
    (err, portfolio) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(portfolio);
    }
  );
});

// ===== USER ROUTES =====
app.get('/api/users/:id', authenticate, (req, res) => {
  if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  db.get('SELECT id, username, email, role, balance, created_at FROM users WHERE id = ?', [req.params.id], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
