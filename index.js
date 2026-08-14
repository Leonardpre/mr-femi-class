const express = require('express');
const app = express();
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const studentRoutes = require('./routes/studentRoutes');

const port = process.env.PORT || 3170;

// Middleware
app.use(cors());
app.use(express.json());
app.set('view engine', 'ejs');
app.use(express.urlencoded({extended: true}));

// Use routes
app.use('/', studentRoutes);

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MONGODB_URI is missing. Add it to your .env file.');
  process.exit(1);
}

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 10000,
})
  .then(() => {
    console.log('MongoDB connected successfully');
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed');
    console.error(err.message);
    console.error('Check your Atlas cluster status, IP whitelist, and connection string.');
  });
