const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  email: { type: String, required: true },
  department: { type: String, required: true },
  system: { type: String },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, default: 'Low' },
  status: { type: String, default: 'Open', enum: ['Open', 'In Progress', 'Resolved'] }
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
