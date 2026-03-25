require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Train = require('./models/Train');
const Booking = require('./models/Booking');

const TRAINS = [
  {
    trainNumber: '22436', name: 'Vande Bharat Express', from: 'New Delhi', to: 'Varanasi',
    departure: '06:00', arrival: '14:00', duration: '8h 00m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    classes: [
      { type: 'SL', fare: 550, totalSeats: 200, available: 180 },
      { type: '3A', fare: 1200, totalSeats: 120, available: 95 },
      { type: '2A', fare: 1800, totalSeats: 80, available: 60 },
      { type: '1A', fare: 3200, totalSeats: 30, available: 22 },
    ],
  },
  {
    trainNumber: '12301', name: 'Rajdhani Express', from: 'New Delhi', to: 'Howrah',
    departure: '16:55', arrival: '09:55', duration: '17h 00m',
    daysOfWeek: ['Mon', 'Wed', 'Fri', 'Sun'],
    classes: [
      { type: '3A', fare: 2100, totalSeats: 150, available: 120 },
      { type: '2A', fare: 3050, totalSeats: 100, available: 78 },
      { type: '1A', fare: 5200, totalSeats: 40, available: 30 },
    ],
  },
  {
    trainNumber: '12951', name: 'Mumbai Rajdhani', from: 'New Delhi', to: 'Mumbai Central',
    departure: '16:25', arrival: '08:15', duration: '15h 50m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { type: '3A', fare: 1950, totalSeats: 160, available: 140 },
      { type: '2A', fare: 2800, totalSeats: 90, available: 65 },
      { type: '1A', fare: 4800, totalSeats: 35, available: 28 },
    ],
  },
  {
    trainNumber: '12259', name: 'Sealdah Duronto', from: 'New Delhi', to: 'Sealdah',
    departure: '20:15', arrival: '11:00', duration: '14h 45m',
    daysOfWeek: ['Tue', 'Thu', 'Sat'],
    classes: [
      { type: 'SL', fare: 600, totalSeats: 250, available: 200 },
      { type: '3A', fare: 1550, totalSeats: 130, available: 110 },
      { type: '2A', fare: 2300, totalSeats: 80, available: 55 },
    ],
  },
  {
    trainNumber: '12621', name: 'Tamil Nadu Express', from: 'New Delhi', to: 'Chennai Central',
    departure: '22:30', arrival: '07:10', duration: '32h 40m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { type: 'SL', fare: 700, totalSeats: 300, available: 260 },
      { type: '3A', fare: 1800, totalSeats: 140, available: 100 },
      { type: '2A', fare: 2600, totalSeats: 90, available: 70 },
      { type: '1A', fare: 4400, totalSeats: 30, available: 20 },
    ],
  },
  {
    trainNumber: '12003', name: 'Shatabdi Express', from: 'New Delhi', to: 'Lucknow',
    departure: '06:10', arrival: '12:40', duration: '6h 30m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    classes: [
      { type: '3A', fare: 950, totalSeats: 200, available: 175 },
      { type: '2A', fare: 1500, totalSeats: 120, available: 90 },
    ],
  },
  {
    trainNumber: '12627', name: 'Karnataka Express', from: 'New Delhi', to: 'Bangalore',
    departure: '21:20', arrival: '06:10', duration: '32h 50m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { type: 'SL', fare: 780, totalSeats: 280, available: 230 },
      { type: '3A', fare: 1900, totalSeats: 150, available: 120 },
      { type: '2A', fare: 2750, totalSeats: 80, available: 55 },
      { type: '1A', fare: 4700, totalSeats: 30, available: 18 },
    ],
  },
  {
    trainNumber: '22691', name: 'Gatimaan Express', from: 'New Delhi', to: 'Agra',
    departure: '08:10', arrival: '09:50', duration: '1h 40m',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    classes: [
      { type: '3A', fare: 750, totalSeats: 180, available: 145 },
      { type: '2A', fare: 1100, totalSeats: 100, available: 80 },
    ],
  },
  {
    trainNumber: '12431', name: 'Trivandrum Rajdhani', from: 'New Delhi', to: 'Trivandrum',
    departure: '11:15', arrival: '14:35', duration: '39h 20m',
    daysOfWeek: ['Wed', 'Fri'],
    classes: [
      { type: '3A', fare: 2800, totalSeats: 140, available: 110 },
      { type: '2A', fare: 3900, totalSeats: 80, available: 60 },
      { type: '1A', fare: 6500, totalSeats: 25, available: 15 },
    ],
  },
  {
    trainNumber: '12245', name: 'Howrah Duronto', from: 'Mumbai', to: 'Howrah',
    departure: '23:05', arrival: '22:00', duration: '22h 55m',
    daysOfWeek: ['Mon', 'Thu', 'Sat'],
    classes: [
      { type: 'SL', fare: 650, totalSeats: 250, available: 210 },
      { type: '3A', fare: 1700, totalSeats: 130, available: 105 },
      { type: '2A', fare: 2500, totalSeats: 70, available: 50 },
    ],
  },
];

const SAMPLE_USERS = [
  { firstName: 'Admin', lastName: 'User', email: 'admin@railbook.com', phone: '9999999999', password: 'admin123', role: 'admin', status: 'active' },
  { firstName: 'Rahul', lastName: 'Sharma', email: 'rahul@example.com', phone: '9876543210', password: 'password123', role: 'user', status: 'active' },
  { firstName: 'Priya', lastName: 'Patel', email: 'priya@example.com', phone: '9876543211', password: 'password123', role: 'user', status: 'active' },
  { firstName: 'Amit', lastName: 'Kumar', email: 'amit@example.com', phone: '9876543212', password: 'password123', role: 'user', status: 'inactive' },
  { firstName: 'Sneha', lastName: 'Gupta', email: 'sneha@example.com', phone: '9876543213', password: 'password123', role: 'user', status: 'active' },
  { firstName: 'Vikram', lastName: 'Singh', email: 'vikram@example.com', phone: '9876543214', password: 'password123', role: 'user', status: 'suspended' },
  { firstName: 'Neha', lastName: 'Reddy', email: 'neha@example.com', phone: '9876543215', password: 'password123', role: 'user', status: 'active' },
  { firstName: 'Rohit', lastName: 'Verma', email: 'rohit@example.com', phone: '9876543216', password: 'password123', role: 'user', status: 'banned' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Train.deleteMany({});
    await Booking.deleteMany({});
    console.log('Cleared existing data');

    // Seed users
    const users = [];
    for (const u of SAMPLE_USERS) {
      const user = await User.create(u);
      users.push(user);
    }
    console.log(`✅ Created ${users.length} users`);

    // Seed trains
    const trains = await Train.insertMany(TRAINS);
    console.log(`✅ Created ${trains.length} trains`);

    // Seed sample bookings
    const statuses = ['confirmed', 'waiting', 'cancelled', 'completed'];
    const bookings = [];
    for (let i = 0; i < 25; i++) {
      const user = users[1 + Math.floor(Math.random() * (users.length - 1))]; // skip admin
      const train = trains[Math.floor(Math.random() * trains.length)];
      const cls = train.classes[Math.floor(Math.random() * train.classes.length)];
      const pCount = 1 + Math.floor(Math.random() * 3);

      const passengers = [];
      for (let p = 0; p < pCount; p++) {
        passengers.push({
          name: `Passenger ${p + 1}`,
          age: 20 + Math.floor(Math.random() * 40),
          gender: ['male', 'female', 'other'][Math.floor(Math.random() * 3)],
        });
      }

      const daysAgo = Math.floor(Math.random() * 90);
      const journeyDate = new Date();
      journeyDate.setDate(journeyDate.getDate() + Math.floor(Math.random() * 60) - 30);

      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);

      bookings.push({
        user: user._id,
        train: train._id,
        passengers,
        class: cls.type,
        seatType: Math.random() > 0.7 ? 'tatkal' : 'general',
        journeyDate,
        from: train.from,
        to: train.to,
        totalFare: cls.fare * pCount,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        email: user.email,
        phone: user.phone,
        rating: Math.floor(Math.random() * 6),
        createdAt,
      });
    }

    await Booking.insertMany(bookings);
    console.log(`✅ Created ${bookings.length} bookings`);

    console.log('\n🎉 Seed complete!');
    console.log('Admin login: admin@railbook.com / admin123');
    console.log('User login:  rahul@example.com / password123');

    return;
  } catch (error) {
    console.error('Seed error:', error);
    throw error;
  }
}

// If run directly from CLI
if (require.main === module) {
  seed().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = seed;
