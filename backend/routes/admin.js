const express = require('express');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Train = require('../models/Train');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

/**
 * GET /api/admin/stats
 * Dashboard statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const [totalBookings, totalUsers, cancelledBookings, allBookings] = await Promise.all([
      Booking.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.find({}, 'totalFare status createdAt'),
    ]);

    // Calculate revenue from non-cancelled bookings
    const revenue = allBookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalFare, 0);

    // Monthly bookings data for charts (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$totalFare' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const activeUsers = await User.countDocuments({ status: 'active', role: 'user' });

    res.json({
      totalBookings,
      revenue,
      activeUsers,
      totalUsers,
      cancelledBookings,
      monthlyBookings,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * GET /api/admin/bookings
 * List all bookings with filters
 */
router.get('/bookings', async (req, res) => {
  try {
    const { status, page = 1, limit = 10, search } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('user', 'firstName lastName email')
        .populate('train', 'trainNumber name from to')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Booking.countDocuments(query),
    ]);

    res.json({
      bookings,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * PATCH /api/admin/bookings/:id
 * Update booking status (approve/cancel)
 */
router.patch('/bookings/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'firstName lastName email')
     .populate('train', 'trainNumber name from to');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // If cancelled, restore seat availability
    if (status === 'cancelled') {
      const train = await Train.findById(booking.train._id || booking.train);
      if (train) {
        const classInfo = train.classes.find(c => c.type === booking.class);
        if (classInfo) {
          classInfo.available += booking.passengers.length;
          await train.save();
        }
      }
    }

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * DELETE /api/admin/bookings/:id
 * Delete a booking
 */
router.delete('/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    res.json({ message: 'Booking deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * GET /api/admin/users
 * List all users with pagination
 */
router.get('/users', async (req, res) => {
  try {
    const { status, role, page = 1, limit = 10, search } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;
    if (role && role !== 'all') query.role = role;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      users,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * PATCH /api/admin/users/:id
 * Update user (status, role)
 */
router.patch('/users/:id', async (req, res) => {
  try {
    const { status, role, firstName, lastName, email, phone } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (role) updates.role = role;
    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (email) updates.email = email;
    if (phone) updates.phone = phone;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * DELETE /api/admin/users/:id
 * Delete a user
 */
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    // Also delete user's bookings
    await Booking.deleteMany({ user: req.params.id });
    res.json({ message: 'User and associated bookings deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
