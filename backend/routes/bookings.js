const express = require('express');
const Booking = require('../models/Booking');
const Train = require('../models/Train');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/bookings
 * Create a new booking (authenticated)
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { trainId, passengers, class: travelClass, seatType, journeyDate, from, to, email, phone, rating } = req.body;

    // Validate
    if (!trainId || !passengers || !travelClass || !journeyDate || !from || !to) {
      return res.status(400).json({ message: 'Missing required booking fields.' });
    }

    // Find train and check availability
    const train = await Train.findById(trainId);
    if (!train) {
      return res.status(404).json({ message: 'Train not found.' });
    }

    const classInfo = train.classes.find(c => c.type === travelClass);
    if (!classInfo) {
      return res.status(400).json({ message: `Class ${travelClass} not available on this train.` });
    }

    if (classInfo.available < passengers.length) {
      return res.status(400).json({ message: 'Not enough seats available.' });
    }

    // Calculate fare
    const totalFare = classInfo.fare * passengers.length * (seatType === 'tatkal' ? 1.3 : 1);

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      train: trainId,
      passengers,
      class: travelClass,
      seatType: seatType || 'general',
      journeyDate,
      from,
      to,
      totalFare: Math.round(totalFare),
      email,
      phone,
      rating: rating || 0,
    });

    // Update seat availability
    classInfo.available -= passengers.length;
    await train.save();

    // Populate for response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('train', 'trainNumber name from to departure arrival')
      .populate('user', 'firstName lastName email');

    res.status(201).json({ booking: populatedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * GET /api/bookings/my
 * Get current user's bookings
 */
router.get('/my', authenticate, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('train', 'trainNumber name from to departure arrival')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * GET /api/bookings/pnr/:pnr
 * Look up booking by PNR
 */
router.get('/pnr/:pnr', async (req, res) => {
  try {
    const booking = await Booking.findOne({ pnr: req.params.pnr.toUpperCase() })
      .populate('train', 'trainNumber name from to departure arrival duration')
      .populate('user', 'firstName lastName email');

    if (!booking) {
      return res.status(404).json({ message: 'No booking found with this PNR.' });
    }

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
