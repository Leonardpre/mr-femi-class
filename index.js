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

// Serve static files (allows /style.css to be served from project root)
app.use(express.static(__dirname));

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
    // In development only: drop stray unique index on active_status if present
    if (process.env.NODE_ENV !== 'production') {
      try {
        const Student = require('./models/student.model');
        Student.collection.indexes().then(indexes => {
          const has = indexes.find(i => i.name === 'active_status_1');
          if (has) {
            Student.collection.dropIndex('active_status_1')
              .then(() => console.log('Dropped stray index active_status_1'))
              .catch(err => console.error('Failed to drop index active_status_1', err.message || err));
          }
        }).catch(err => console.error('Error listing indexes', err.message || err));
      } catch (err) {
        console.error('Index cleanup skipped:', err.message || err);
      }
    }
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed');
    console.error(err.message);
    console.error('Check your Atlas cluster status, IP whitelist, and connection string.');
  });
