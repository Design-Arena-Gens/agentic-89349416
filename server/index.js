const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'sweet_salty_secret_key_2024_production';

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// ========== AUTH ROUTES ==========

// Register with email
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, phone } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = uuidv4();

  db.run(
    'INSERT INTO users (id, email, password, name, phone) VALUES (?, ?, ?, ?, ?)',
    [userId, email, hashedPassword, name, phone],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '30d' });
      res.json({ token, user: { id: userId, email, name, phone } });
    }
  );
});

// Login with email
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        profile_image: user.profile_image
      }
    });
  });
});

// Send OTP for phone login
app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;

  // Generate 6-digit OTP
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const otpId = uuidv4();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  db.run(
    'INSERT INTO otp_codes (id, phone, code, expires_at) VALUES (?, ?, ?, ?)',
    [otpId, phone, code, expiresAt.toISOString()],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to send OTP' });
      }

      // In demo mode, return the OTP code (in production, send via Twilio)
      console.log(`OTP for ${phone}: ${code}`);
      res.json({ message: 'OTP sent successfully', otpId, code }); // Remove code in production
    }
  );
});

// Verify OTP and login/register
app.post('/api/auth/verify-otp', (req, res) => {
  const { otpId, code, phone, name } = req.body;

  db.get(
    'SELECT * FROM otp_codes WHERE id = ? AND phone = ? AND code = ? AND verified = 0 AND expires_at > datetime("now")',
    [otpId, phone, code],
    (err, otp) => {
      if (err || !otp) {
        return res.status(401).json({ error: 'Invalid or expired OTP' });
      }

      // Mark OTP as verified
      db.run('UPDATE otp_codes SET verified = 1 WHERE id = ?', [otpId]);

      // Check if user exists
      db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, user) => {
        if (user) {
          // Existing user
          const token = jwt.sign({ userId: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '30d' });
          res.json({
            token,
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              phone: user.phone,
              profile_image: user.profile_image
            }
          });
        } else {
          // New user - create account
          const userId = uuidv4();
          db.run(
            'INSERT INTO users (id, phone, name) VALUES (?, ?, ?)',
            [userId, phone, name || 'User'],
            (err) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to create user' });
              }

              const token = jwt.sign({ userId, phone }, JWT_SECRET, { expiresIn: '30d' });
              res.json({
                token,
                user: { id: userId, phone, name: name || 'User' }
              });
            }
          );
        }
      });
    }
  );
});

// Forgot password
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'Email not found' });
    }

    // Generate reset code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otpId = uuidv4();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    db.run(
      'INSERT INTO otp_codes (id, phone, code, expires_at) VALUES (?, ?, ?, ?)',
      [otpId, email, code, expiresAt.toISOString()],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to send reset code' });
        }

        console.log(`Reset code for ${email}: ${code}`);
        res.json({ message: 'Reset code sent', otpId, code });
      }
    );
  });
});

// Reset password
app.post('/api/auth/reset-password', async (req, res) => {
  const { otpId, code, email, newPassword } = req.body;

  db.get(
    'SELECT * FROM otp_codes WHERE id = ? AND phone = ? AND code = ? AND verified = 0 AND expires_at > datetime("now")',
    [otpId, email, code],
    async (err, otp) => {
      if (err || !otp) {
        return res.status(401).json({ error: 'Invalid or expired code' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      db.run(
        'UPDATE users SET password = ? WHERE email = ?',
        [hashedPassword, email],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to reset password' });
          }

          db.run('UPDATE otp_codes SET verified = 1 WHERE id = ?', [otpId]);
          res.json({ message: 'Password reset successfully' });
        }
      );
    }
  );
});

// ========== USER ROUTES ==========

// Get user profile
app.get('/api/user/profile', authenticateToken, (req, res) => {
  db.get('SELECT id, email, phone, name, profile_image, two_factor_enabled FROM users WHERE id = ?', [req.user.userId], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
});

// Update user profile
app.put('/api/user/profile', authenticateToken, (req, res) => {
  const { name, phone, email, profile_image } = req.body;

  db.run(
    'UPDATE users SET name = ?, phone = ?, email = ?, profile_image = ? WHERE id = ?',
    [name, phone, email, profile_image, req.user.userId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to update profile' });
      }
      res.json({ message: 'Profile updated successfully' });
    }
  );
});

// Delete account
app.delete('/api/user/account', authenticateToken, (req, res) => {
  db.run('DELETE FROM users WHERE id = ?', [req.user.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete account' });
    }
    res.json({ message: 'Account deleted successfully' });
  });
});

// ========== ADDRESS ROUTES ==========

// Get user addresses
app.get('/api/user/addresses', authenticateToken, (req, res) => {
  db.all('SELECT * FROM addresses WHERE user_id = ?', [req.user.userId], (err, addresses) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch addresses' });
    }
    res.json(addresses);
  });
});

// Add address
app.post('/api/user/addresses', authenticateToken, (req, res) => {
  const { label, address_line, city, postal_code, delivery_instructions, is_default } = req.body;
  const addressId = uuidv4();

  // If this is default, unset other defaults
  if (is_default) {
    db.run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.userId]);
  }

  db.run(
    'INSERT INTO addresses (id, user_id, label, address_line, city, postal_code, delivery_instructions, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [addressId, req.user.userId, label, address_line, city, postal_code, delivery_instructions, is_default ? 1 : 0],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to add address' });
      }
      res.json({ message: 'Address added successfully', id: addressId });
    }
  );
});

// Update address
app.put('/api/user/addresses/:id', authenticateToken, (req, res) => {
  const { label, address_line, city, postal_code, delivery_instructions, is_default } = req.body;

  if (is_default) {
    db.run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.userId]);
  }

  db.run(
    'UPDATE addresses SET label = ?, address_line = ?, city = ?, postal_code = ?, delivery_instructions = ?, is_default = ? WHERE id = ? AND user_id = ?',
    [label, address_line, city, postal_code, delivery_instructions, is_default ? 1 : 0, req.params.id, req.user.userId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to update address' });
      }
      res.json({ message: 'Address updated successfully' });
    }
  );
});

// Delete address
app.delete('/api/user/addresses/:id', authenticateToken, (req, res) => {
  db.run('DELETE FROM addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete address' });
    }
    res.json({ message: 'Address deleted successfully' });
  });
});

// ========== PRODUCT ROUTES ==========

// Get all categories
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories ORDER BY order_index', [], (err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch categories' });
    }
    res.json(categories);
  });
});

// Get all products
app.get('/api/products', (req, res) => {
  const { category, search, featured } = req.query;
  let query = 'SELECT * FROM products WHERE available = 1';
  const params = [];

  if (category) {
    query += ' AND category_id = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (name_en LIKE ? OR name_ar LIKE ? OR description_en LIKE ? OR description_ar LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (featured === 'true') {
    query += ' AND is_featured = 1';
  }

  query += ' ORDER BY order_count DESC';

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(products);
  });
});

// Get most ordered products
app.get('/api/products/most-ordered', (req, res) => {
  db.all('SELECT * FROM products WHERE available = 1 ORDER BY order_count DESC LIMIT 10', [], (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(products);
  });
});

// Get recommended products (AI-based simulation)
app.get('/api/products/recommended', authenticateToken, (req, res) => {
  // Simple recommendation: random selection of highly rated products
  db.all('SELECT * FROM products WHERE available = 1 AND rating >= 4.0 ORDER BY RANDOM() LIMIT 8', [], (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch recommendations' });
    }
    res.json(products);
  });
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });
});

// ========== OFFERS ROUTES ==========

// Get all offers
app.get('/api/offers', (req, res) => {
  db.all('SELECT * FROM offers WHERE valid_until >= date("now")', [], (err, offers) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch offers' });
    }
    res.json(offers);
  });
});

// ========== ORDER ROUTES ==========

// Create order
app.post('/api/orders', authenticateToken, (req, res) => {
  const { address_id, items, total_price, delivery_time } = req.body;
  const orderId = uuidv4();

  db.run(
    'INSERT INTO orders (id, user_id, address_id, items, total_price, status, delivery_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [orderId, req.user.userId, address_id, JSON.stringify(items), total_price, 'pending', delivery_time],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to create order' });
      }

      // Update product order counts
      items.forEach(item => {
        db.run('UPDATE products SET order_count = order_count + ? WHERE id = ?', [item.quantity, item.product_id]);
      });

      res.json({ message: 'Order placed successfully', orderId });
    }
  );
});

// Get user orders
app.get('/api/orders', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.userId],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch orders' });
      }

      // Parse items JSON
      orders = orders.map(order => ({
        ...order,
        items: JSON.parse(order.items)
      }));

      res.json(orders);
    }
  );
});

// Get order by ID
app.get('/api/orders/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.userId], (err, order) => {
    if (err || !order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.items = JSON.parse(order.items);
    res.json(order);
  });
});

// ========== FAVORITES ROUTES ==========

// Add order to favorites
app.post('/api/favorites', authenticateToken, (req, res) => {
  const { order_id } = req.body;
  const favoriteId = uuidv4();

  db.run(
    'INSERT INTO favorites (id, user_id, order_id) VALUES (?, ?, ?)',
    [favoriteId, req.user.userId, order_id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to add favorite' });
      }
      res.json({ message: 'Added to favorites', id: favoriteId });
    }
  );
});

// Get user favorites
app.get('/api/favorites', authenticateToken, (req, res) => {
  db.all(
    'SELECT f.*, o.* FROM favorites f JOIN orders o ON f.order_id = o.id WHERE f.user_id = ? ORDER BY f.created_at DESC',
    [req.user.userId],
    (err, favorites) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch favorites' });
      }

      favorites = favorites.map(fav => ({
        ...fav,
        items: JSON.parse(fav.items)
      }));

      res.json(favorites);
    }
  );
});

// Delete favorite
app.delete('/api/favorites/:id', authenticateToken, (req, res) => {
  db.run('DELETE FROM favorites WHERE id = ? AND user_id = ?', [req.params.id, req.user.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete favorite' });
    }
    res.json({ message: 'Removed from favorites' });
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sweet & Salty API is running' });
});

app.listen(PORT, () => {
  console.log(`🍽️ Sweet & Salty API running on port ${PORT}`);
});
