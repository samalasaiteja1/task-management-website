const Task = require('../models/Task');

// ================= USER DASHBOARD =================
// Admin-assigned tasks
exports.dashboard = async (req, res) => {
  try {
    const search = req.query.search || '';

    const tasks = await Task.find({
      assignedTo: req.user.id,
      createdBy: null,
      title: { $regex: search, $options: 'i' }
    });

    res.render('user/dashboard', {
      tasks,
      user: req.user,
      search
    });
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to load dashboard' });
  }
};

// ================= ADD TASK (USER) =================
exports.addTask = async (req, res) => {
  if (req.method === 'GET') {
    return res.render('user/addTask', { user: req.user });
  }

  try {
    const { title, description, dueDate } = req.body;

    await Task.create({
      title,
      description,
      dueDate,
      assignedTo: req.user.id,
      createdBy: req.user.id,
      status: 'Pending'
    });

    res.redirect('/user/my-tasks');
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Failed to add task' });
  }
};

// ================= MY TASKS =================
exports.myTasks = async (req, res) => {
  try {
    const search = req.query.search || '';

    const tasks = await Task.find({
      createdBy: req.user.id,
      title: { $regex: search, $options: 'i' }
    });

    res.render('user/myTasks', {
      tasks,
      user: req.user,
      search
    });
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to load tasks' });
  }
};

// ================= MARK FINISHED =================
exports.markFinished = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (
      task.assignedTo.toString() !== req.user.id &&
      task.createdBy?.toString() !== req.user.id
    ) {
      return res.render('error', { message: 'Access denied' });
    }

    task.status = 'Finished';
    await task.save();

    res.redirect(req.get('referer') || '/user/dashboard');
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to mark task as finished' });
  }
};

// ================= DELETE TASK (USER) =================
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (task.createdBy.toString() !== req.user.id) {
      return res.render('error', { message: 'Access denied' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.redirect('/user/my-tasks');
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Unable to delete task' });
  }
};
exports.editTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task || task.createdBy.toString() !== req.user.id) {
    return res.render('error', { message: 'Access denied' });
  }

  res.render('user/editTask', { task, user: req.user });
};

exports.updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task || task.createdBy.toString() !== req.user.id) {
    return res.render('error', { message: 'Access denied' });
  }

  task.title = req.body.title;
  task.description = req.body.description;
  task.dueDate = req.body.dueDate;

  await task.save();
  res.redirect('/user/my-tasks');
};
