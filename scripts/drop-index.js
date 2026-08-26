require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('../models/student.model');

async function drop() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is missing. Add it to your .env file.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    const indexes = await Student.collection.indexes();
    const has = indexes.find(i => i.name === 'active_status_1');
    if (!has) {
      console.log('Index active_status_1 not found');
    } else {
      await Student.collection.dropIndex('active_status_1');
      console.log('Dropped index active_status_1');
    }
  } catch (err) {
    console.error('Error dropping index:', err.message || err);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) drop();
