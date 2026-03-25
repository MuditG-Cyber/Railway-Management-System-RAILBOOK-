const express = require('express');
const Train = require('../models/Train');

const router = express.Router();

/**
 * GET /api/trains/search
 * Search trains by from/to/date
 */
router.get('/search', async (req, res) => {
  try {
    const { from, to, date, trainClass } = req.query;

    if (!from || !to) {
      return res.status(400).json({ message: 'From and To stations are required.' });
    }

    const query = {
      from: { $regex: new RegExp(from, 'i') },
      to:   { $regex: new RegExp(to, 'i') },
      status: 'active',
    };

    // Filter by class availability if specified
    let trains = await Train.find(query);

    if (trainClass) {
      trains = trains.filter(t =>
        t.classes.some(c => c.type === trainClass && c.available > 0)
      );
    }

    res.json({ trains, count: trains.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

/**
 * GET /api/trains/:id
 * Get single train details
 */
router.get('/:id', async (req, res) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      return res.status(404).json({ message: 'Train not found.' });
    }
    res.json({ train });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
