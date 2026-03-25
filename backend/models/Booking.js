const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
  name:   { type: String, required: true },
  age:    { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  seat:   { type: String, default: '' },
});

const bookingSchema = new mongoose.Schema({
  pnr:        { type: String, required: true, unique: true, index: true },
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  train:      { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
  passengers: [passengerSchema],
  class:      { type: String, enum: ['SL', '3A', '2A', '1A'], required: true },
  seatType:   { type: String, enum: ['general', 'tatkal'], default: 'general' },
  journeyDate:{ type: Date, required: true },
  from:       { type: String, required: true },
  to:         { type: String, required: true },
  totalFare:  { type: Number, required: true },
  status:     { type: String, enum: ['confirmed', 'waiting', 'cancelled', 'completed'], default: 'confirmed' },
  rating:     { type: Number, min: 0, max: 5, default: 0 },
  email:      { type: String },
  phone:      { type: String },
}, { timestamps: true });

// Generate PNR before save
bookingSchema.pre('validate', function (next) {
  if (!this.pnr) {
    this.pnr = 'PNR' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
