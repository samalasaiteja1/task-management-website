const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

router.get('/dashboard', verifyAdmin, adminController.dashboard);

// Add Task
router.get('/task', verifyAdmin, adminController.addTask);
router.post('/task', verifyAdmin, adminController.addTask);

// User-added Tasks
router.get('/user-tasks', verifyAdmin, adminController.userTasks);

// ✅ DELETE TASK (Admin can delete ANY task)
router.post('/task/:id/delete', verifyAdmin, adminController.deleteTask);
// Edit Task (Admin – can edit ANY task)
router.get('/task/:id/edit', verifyAdmin, adminController.editTask);
router.post('/task/:id/edit', verifyAdmin, adminController.updateTask);

module.exports = router;
