const express = require('express');
const router = express.Router();
const { verifyUser } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

router.get('/dashboard', verifyUser, userController.dashboard);

// Add Task (User)
router.get('/add-task', verifyUser, userController.addTask);
router.post('/add-task', verifyUser, userController.addTask);

// User-created Tasks
router.get('/my-tasks', verifyUser, userController.myTasks);

// Mark task as finished
router.post('/my-tasks/:id/finish', verifyUser, userController.markFinished);

// ✅ DELETE TASK (User can delete ONLY their own tasks)
router.post('/my-tasks/:id/delete', verifyUser, userController.deleteTask);
// Edit Task (User-created only)
router.get('/my-tasks/:id/edit', verifyUser, userController.editTask);
router.post('/my-tasks/:id/edit', verifyUser, userController.updateTask);
module.exports = router;
