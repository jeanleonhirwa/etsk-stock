const pool = require('../config/database');

async function findAll(query) {
    let sql = 'SELECT * FROM items';
    const params = [];

    // Filtering logic
    const whereClauses = [];
    if (query.q) {
        whereClauses.push(`(name LIKE ? OR description LIKE ? OR sku LIKE ?)`)
        const searchTerm = `%${query.q}%`;
        params.push(searchTerm, searchTerm, searchTerm);
    }
    if (query.category) {
        whereClauses.push(`category = ?`);
        params.push(query.category);
    }
    if (query.low_stock === 'true') {
        whereClauses.push(`quantity_available <= minimum_threshold`);
    }

    if (whereClauses.length > 0) {
        sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await pool.execute(sql, params);
    return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM items WHERE id = ?', [id]);
  return rows[0];
}

async function create(item) {
  const { sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location } = item;
  const [result] = await pool.execute(
    'INSERT INTO items (sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location]
  );
  return findById(result.insertId);
}

async function update(id, item) {
    const { sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location } = item;
    const [result] = await pool.execute(
        'UPDATE items SET sku = ?, name = ?, description = ?, quantity_total = ?, quantity_available = ?, minimum_threshold = ?, category = ?, location = ? WHERE id = ?',
        [sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location, id]
    );
    if (result.affectedRows === 0) {
        return null;
    }
    return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM items WHERE id = ?', [id]);
  return result;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
