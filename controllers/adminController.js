const Task = require('../models/Task');
const User = require('../models/User');

// ================= ADMIN DASHBOARD =================
// Admin-added tasks
// Search by task title OR assigned username
// SORT: Assigned Username (A → Z)
exports.dashboard = async (req, res) => {
  try {
    const search = req.query.search || '';

    // Find users matching search
    const users = await User.find({
      name: { $regex: search, $options: 'i' }
    }).select('_id');

    const userIds = users.map(u => u._id);

    let tasks = await Task.find({
      createdBy: null,
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { assignedTo: { $in: userIds } }
      ]
    }).populate('assignedTo', 'name');

    // ✅ WORKING SORT (Assigned User Name ASC)
    tasks = tasks.sort((a, b) => {
      const nameA = a.assignedTo?.name?.toLowerCase() || 'zzz';
      const nameB = b.assignedTo?.name?.toLowerCase() || 'zzz';
      return nameA.localeCompare(nameB);
    });

    res.render('admin/dashboard', {
      tasks,
      user: req.user,
      search
    });

  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to load dashboard' });
  }
};

// ================= ADD TASK =================
exports.addTask = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' });

    if (req.method === 'GET') {
      return res.render('admin/task', { users, user: req.user });
    }

    const { title, description, dueDate, assignedTo } = req.body;

    await Task.create({
      title,
      description,
      dueDate,
      assignedTo,
      createdBy: null,
      status: 'Pending'
    });

    res.redirect('/admin/dashboard');

  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Failed to add task' });
  }
};

// ================= USER TASKS (ADMIN VIEW) =================
// Search by task title OR username
// SORT: Creator Username (A → Z)
exports.userTasks = async (req, res) => {
  try {
    const search = req.query.search || '';

    const users = await User.find({
      name: { $regex: search, $options: 'i' }
    }).select('_id');

    const userIds = users.map(u => u._id);

    let tasks = await Task.find({
      createdBy: { $ne: null },
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { createdBy: { $in: userIds } },
        { assignedTo: { $in: userIds } }
      ]
    })
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name');

    // ✅ WORKING SORT (Creator Name ASC)
    tasks = tasks.sort((a, b) => {
      const nameA = a.createdBy?.name?.toLowerCase() || 'zzz';
      const nameB = b.createdBy?.name?.toLowerCase() || 'zzz';
      return nameA.localeCompare(nameB);
    });

    res.render('admin/userTasks', {
      tasks,
      user: req.user,
      search
    });

  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to load user tasks' });
  }
};

// ================= DELETE TASK =================
exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.redirect(req.get('referer') || '/admin/dashboard');
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to delete task' });
  }
};
// ================= EDIT TASK (ADMIN) =================

// SHOW EDIT FORM
exports.editTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name');

    if (!task) {
      return res.render('error', { message: 'Task not found' });
    }

    const users = await User.find({ role: 'user' });

    // ✅ SMART CANCEL URL
    const cancelUrl = task.createdBy === null
      ? '/admin/dashboard'
      : '/admin/user-tasks';

    res.render('admin/editTask', {
      task,
      users,
      user: req.user,
      cancelUrl
    });
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to load edit page' });
  }
};

// ================= UPDATE TASK (ADMIN) =================
exports.updateTask = async (req, res) => {
  try {
    const { title, description, dueDate, assignedTo, status } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.render('error', { message: 'Task not found' });
    }

    // Update fields
    task.title = title;
    task.description = description;
    task.dueDate = dueDate;
    task.assignedTo = assignedTo;
    task.status = status;

    await task.save();

    // ✅ SMART REDIRECT
    if (task.createdBy === null) {
      // Admin-created task
      return res.redirect('/admin/dashboard');
    } else {
      // User-created task
      return res.redirect('/admin/user-tasks');
    }

  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to update task' });
  }
};
