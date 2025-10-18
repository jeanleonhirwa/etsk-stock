const pool = require('../config/database');
const bcrypt = require('bcrypt');

async function findAll() {
  const [rows] = await pool.execute('SELECT id, full_name, email, role, phone, created_at, is_active FROM users');
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT id, full_name, email, role, phone, created_at, is_active FROM users WHERE id = ?', [id]);
  return rows[0];
}

async function create(user) {
  const { full_name, email, password, role, phone } = user;
  const password_hash = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    'INSERT INTO users (full_name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
    [full_name, email, password_hash, role, phone]
  );
  const newUser = await findById(result.insertId);
  return newUser;
}

async function update(id, user) {
    const { full_name, email, role, phone, is_active } = user;
    
    // Build the query dynamically based on the fields provided
    const fields = [];
    const values = [];

    if (full_name) { fields.push('full_name = ?'); values.push(full_name); }
    if (email) { fields.push('email = ?'); values.push(email); }
    if (role) { fields.push('role = ?'); values.push(role); }
    if (phone) { fields.push('phone = ?'); values.push(phone); }
    if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active); }

    if (fields.length === 0) {
        // Nothing to update
        return findById(id);
    }

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;

    const [result] = await pool.execute(sql, values);

    if (result.affectedRows === 0) {
        return null; // Or throw an error
    }

    return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
  return result;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
