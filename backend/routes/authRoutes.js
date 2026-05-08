const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email, and password are required' });
  }

  try {
    const password_hash = await bcrypt.hash(password, 12);
    const db = getDB();
    db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, password_hash, 'user'],
      (err, result) => {
        if (err) {
          if (err.errno === 1062) {
            return res.status(409).json({ error: 'Email already registered' });
          }
          return res.status(500).json({ error: 'Database error' });
        }
        const token = jwt.sign(
          { id: result.insertId, email, role: 'user' },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        res.status(201).json({
          token,
          user: { id: result.insertId, name, email, role: 'user' },
        });
      }
    );
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const db = getDB();
  db.query(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = ?',
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (results.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const user = results[0];
      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }
  );
});

// GET /auth/me
router.get('/me', verifyToken, (req, res) => {
  const db = getDB();
  db.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (results.length === 0) return res.status(404).json({ error: 'User not found' });
      res.json(results[0]);
    }
  );
});

module.exports = router;
