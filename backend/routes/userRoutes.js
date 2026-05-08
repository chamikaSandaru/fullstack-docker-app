const express = require('express');
const bcrypt = require('bcryptjs');
const { getDB } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// GET /users
// Admin: all users | User: own record only
router.get('/', (req, res) => {
  const db = getDB();
  if (req.user.role === 'admin') {
    db.query(
      'SELECT id, name, email, role, created_at FROM users',
      (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(results);
      }
    );
  } else {
    db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id],
      (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(results);
      }
    );
  }
});

// POST /users — admin only
router.post('/', requireRole('admin'), async (req, res) => {
  const { name, email, password, role = 'user' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email, and password are required' });
  }

  try {
    const password_hash = await bcrypt.hash(password, 12);
    const db = getDB();
    db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, password_hash, role],
      (err, result) => {
        if (err) {
          if (err.errno === 1062) return res.status(409).json({ error: 'Email already exists' });
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ message: 'User created', id: result.insertId });
      }
    );
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /users/:id
// Admin: any user | User: own record only (cannot change role)
router.put('/:id', async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const { id: requesterId, role: requesterRole } = req.user;

  if (requesterRole !== 'admin' && requesterId !== targetId) {
    return res.status(403).json({ error: 'Cannot edit another user' });
  }

  const { name, email, password, role: newRole } = req.body;
  const updates = [];
  const values = [];

  if (name) { updates.push('name = ?'); values.push(name); }
  if (email) { updates.push('email = ?'); values.push(email); }
  if (newRole && requesterRole === 'admin') { updates.push('role = ?'); values.push(newRole); }

  if (password) {
    try {
      const hash = await bcrypt.hash(password, 12);
      updates.push('password_hash = ?');
      values.push(hash);
    } catch {
      return res.status(500).json({ error: 'Server error' });
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(targetId);
  const db = getDB();
  db.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    values,
    (err) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ message: 'User updated' });
    }
  );
});

// DELETE /users/:id — admin only
router.delete('/:id', requireRole('admin'), (req, res) => {
  const db = getDB();
  db.query(
    'DELETE FROM users WHERE id = ?',
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ message: 'User deleted' });
    }
  );
});

module.exports = router;