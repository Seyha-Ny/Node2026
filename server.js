const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());

// MySQL connection configuration
const db = mysql.createConnection({
  host: '127.0.0.1',
  port: 3307,
  user: 'root',
  password: '',
  database: 'users'
});


// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err.message);
    return;
  }

  console.log('Connected to MySQL');
  app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
  });
});


// Get all users
app.get('/users', (req, res) => {
  const sql = 'SELECT * FROM `user information` ORDER BY id ASC';

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    res.send(result);
  });
});


// Get a user by ID
app.get('/users/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'SELECT * FROM `user information` WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.send(result[0]);
  });
});


// Create a new user
app.post('/users', (req, res) => {
  const name = req.body.name;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  const findIdSql = 'SELECT IFNULL(MAX(id), 0) + 1 AS nextId FROM `user information`';

  db.query(findIdSql, (findErr, findResult) => {
    if (findErr) {
      return res.status(500).json({ message: findErr.message });
    }

    const id = findResult[0].nextId;
    const insertSql = 'INSERT INTO `user information` (id, name) VALUES (?, ?)';

    db.query(insertSql, [id, name], (insertErr) => {
      if (insertErr) {
        return res.status(500).json({ message: insertErr.message });
      }

      res.status(201).json({ id, name });
    });
  });
});



// Update a user
app.put('/users/:id', (req, res) => {
  const id = req.params.id;
  const name = req.body.name;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  const sql = 'UPDATE `user information` SET name = ? WHERE id = ?';

  db.query(sql, [name, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ id: Number(id), name });
  });
});



// Delete a user
app.delete('/users/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM `user information` WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  });
});
