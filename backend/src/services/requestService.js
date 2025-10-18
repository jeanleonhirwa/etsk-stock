const pool = require('../config/database');

// --- Helper Functions ---
async function findRequestById(connection, id) {
    const [requests] = await connection.execute('SELECT * FROM requests WHERE id = ?', [id]);
    if (requests.length === 0) return null;
    const request = requests[0];

    const [items] = await connection.execute(`
        SELECT ri.*, i.name, i.sku FROM request_items ri
        JOIN items i ON ri.item_id = i.id
        WHERE ri.request_id = ?
    `, [id]);
    request.items = items;
    return request;
}

// --- Service Functions ---

async function create(requesterId, requestData) {
    const { items, request_note, expected_return_date } = requestData;
    if (!items || items.length === 0) {
        throw new Error('Request must contain at least one item.');
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [requestResult] = await connection.execute(
            'INSERT INTO requests (requester_id, request_note, expected_return_date) VALUES (?, ?, ?)',
            [requesterId, request_note, expected_return_date]
        );
        const requestId = requestResult.insertId;

        for (const item of items) {
            await connection.execute(
                'INSERT INTO request_items (request_id, item_id, quantity_requested) VALUES (?, ?, ?)',
                [requestId, item.item_id, item.quantity]
            );
        }

        await connection.commit();
        return findRequestById(connection, requestId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function findAll(user, query) {
    // Complex query to fetch requests with associated items and user names
    let sql = `
        SELECT 
            r.id, r.status, r.expected_return_date, r.created_at, 
            requester.full_name as requester_name, 
            director.full_name as director_name
        FROM requests r
        JOIN users requester ON r.requester_id = requester.id
        LEFT JOIN users director ON r.director_id = director.id
    `;
    const params = [];

    // Role-based filtering
    const whereClauses = [];
    if (user.role === 'worker') {
        whereClauses.push('r.requester_id = ?');
        params.push(user.id);
    }
    // Directors and logisticians can see more, admins see all.

    // Add filters from query string
    if(query.status) {
        whereClauses.push('r.status = ?');
        params.push(query.status);
    }

    if (whereClauses.length > 0) {
        sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    sql += ' ORDER BY r.created_at DESC';

    const [requests] = await pool.execute(sql, params);
    return requests;
}

async function findById(user, id) {
    const connection = await pool.getConnection();
    try {
        const request = await findRequestById(connection, id);
        // Security check: Workers can only see their own requests.
        if (user.role === 'worker' && request && request.requester_id !== user.id) {
            return null;
        }
        return request;
    } finally {
        connection.release();
    }
}

async function approve(requestId, directorId, approveItems, note) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const request = await findRequestById(connection, requestId);
        if (request.status !== 'pending') {
            throw new Error('Request is not in a pending state for approval.');
        }

        await connection.execute(
            'UPDATE requests SET status = ?, director_id = ?, director_note = ? WHERE id = ?',
            ['approved', directorId, note, requestId]
        );

        for (const item of approveItems) {
            await connection.execute(
                'UPDATE request_items SET quantity_approved = ? WHERE request_id = ? AND item_id = ?',
                [item.quantity_approved, requestId, item.item_id]
            );
        }

        await connection.commit();
        return findRequestById(connection, requestId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function decline(requestId, directorId, note) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const request = await findRequestById(connection, requestId);
        if (request.status !== 'pending') {
            throw new Error('Request is not in a pending state for declining.');
        }

        await connection.execute(
            'UPDATE requests SET status = ?, director_id = ?, director_note = ? WHERE id = ?',
            ['declined', directorId, note, requestId]
        );

        await connection.commit();
        return findRequestById(connection, requestId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function issue(requestId, logisticianId, issueItems, note) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const request = await findRequestById(connection, requestId);
        if (request.status !== 'approved') {
            throw new Error('Request is not in an approved state to be issued.');
        }

        for (const itemToIssue of issueItems) {
            // Check for stock availability
            const [itemStock] = await connection.execute('SELECT quantity_available FROM items WHERE id = ? FOR UPDATE', [itemToIssue.item_id]);
            if (itemStock[0].quantity_available < itemToIssue.qty_issued) {
                throw new Error(`Quantity for item ID ${itemToIssue.item_id} exceeds available stock.`);
            }

            // Update item stock
            await connection.execute(
                'UPDATE items SET quantity_available = quantity_available - ? WHERE id = ?',
                [itemToIssue.qty_issued, itemToIssue.item_id]
            );

            // Update request_items with issued quantity
            await connection.execute(
                'UPDATE request_items SET quantity_issued = ? WHERE request_id = ? AND item_id = ?',
                [itemToIssue.qty_issued, requestId, itemToIssue.item_id]
            );
        }

        await connection.execute(
            'UPDATE requests SET status = ?, logistician_note = ? WHERE id = ?',
            ['issued', note, requestId]
        );

        await connection.commit();
        return findRequestById(connection, requestId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function returnItems(requestId, logisticianId, returnItems, note) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const request = await findRequestById(connection, requestId);
        if (request.status !== 'issued') {
            throw new Error('Request is not in an issued state to be returned.');
        }

        for (const itemToReturn of returnItems) {
            // Update item stock
            await connection.execute(
                'UPDATE items SET quantity_available = quantity_available + ? WHERE id = ?',
                [itemToReturn.qty_returned, itemToReturn.item_id]
            );

            // Update request_items with returned quantity
            await connection.execute(
                'UPDATE request_items SET quantity_returned = ? WHERE request_id = ? AND item_id = ?',
                [itemToReturn.qty_returned, requestId, itemToReturn.item_id]
            );
        }

        // Check if all items are returned to close the request
        const updatedRequest = await findRequestById(connection, requestId);
        const allReturned = updatedRequest.items.every(item => item.quantity_issued <= (item.quantity_returned || 0));

        if (allReturned) {
            await connection.execute(
                'UPDATE requests SET status = ? WHERE id = ?',
                ['returned', requestId]
            );
        }

        await connection.commit();
        return findRequestById(connection, requestId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}


module.exports = {
    create,
    findAll,
    findById,
    approve,
    decline,
    issue,
    returnItems,
};
