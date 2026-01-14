const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  dueDate: Date,
  status: { type: String, default: 'Pending' }, // Pending / Completed
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // user assigned
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // null for admin
});

module.exports = mongoose.models.Task || mongoose.model('Task', taskSchema);
