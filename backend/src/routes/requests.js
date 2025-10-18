const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');

// All request routes are protected
router.use(authenticateToken);

// Create a new request (worker)
router.post('/', requireRole('worker'), requestController.createRequest);

// Get all requests (accessible to all authenticated users, but filtered by role in the service)
router.get('/', requestController.getAllRequests);

// Get a single request by ID
router.get('/:id', requestController.getRequestById);

// Director actions
router.put('/:id/approve', requireRole('director'), requestController.approveRequest);
router.put('/:id/decline', requireRole('director'), requestController.declineRequest);

// Logistician actions
router.put('/:id/issue', requireRole('logistician'), requestController.issueRequest);
router.put('/:id/return', requireRole('logistician'), requestController.returnRequest);

module.exports = router;
