const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema({
  trainNumber: { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  from:        { type: String, required: true, index: true },
  to:          { type: String, required: true, index: true },
  departure:   { type: String, required: true }, // "06:00"
  arrival:     { type: String, required: true }, // "14:30"
  duration:    { type: String, required: true }, // "8h 30m"
  daysOfWeek:  [{ type: String }],               // ["Mon","Tue",...]
  classes: [{
    type:         { type: String, enum: ['SL', '3A', '2A', '1A'], required: true },
    fare:         { type: Number, required: true },
    totalSeats:   { type: Number, required: true },
    available:    { type: Number, required: true },
  }],
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('Train', trainSchema);
