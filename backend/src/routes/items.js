const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');

// Public route to get all items
router.get('/', authenticateToken, itemController.getAllItems);

// Public route to get a single item
router.get('/:id', authenticateToken, itemController.getItemById);

// Protected routes for admin and logistician
router.post('/', authenticateToken, requireRole(['admin', 'logistician']), itemController.createItem);
router.put('/:id', authenticateToken, requireRole(['admin', 'logistician']), itemController.updateItem);
router.delete('/:id', authenticateToken, requireRole(['admin', 'logistician']), itemController.deleteItem);

module.exports = router;
