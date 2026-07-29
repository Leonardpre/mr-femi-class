const express = require('express');
const app = express();
const mongoose = require('mongoose');
require('dotenv').config();

const port = process.env.PORT || 3700;
app.use(express.json());
app.set('view engine', 'ejs');
app.use(express.static(__dirname));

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
  })
  .catch((err) => {
    console.error('MongoDB connection failed');
    console.error(err.message);
    console.error('Check your Atlas cluster status, IP whitelist, and connection string.');
  });

app.get('/', (req, res) => {
  res.send('Hello, World!');
})
  app.get('/sign', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.post('/submit', (req, res) => {
  console.log(req.body);
})
// app.post('/submit', (req, res) => {
//     const { first_name,last_name, email, active_status, student_id, password } = req.body
//     const answer = { first_name,last_name, email, active_status, student_id, password };
//   console.log(answer);
//   res.status(201).json({status: true, Message: answer})
// });

// app.put('/submit/:id', (req, res) => {
//   const { id } = req.params; 
//   const { named, aged, statused, hobby, food } = req.body;
//   if (!named) {
//     return res.status(400).json({ error: 'Name is required' });
//   }
//   const updatedAnswer = { id, named, aged, statused, hobby, food };
//   console.log('Updated item ID:', id);
//   console.log('New data:', updatedAnswer);
//   res.status(200).json({
//     message: `Entry ${id} updated successfully`,
//     data: updatedAnswer
//   });
// });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

// const obj = {
//     named: 'leonard',
//     aged: 30,
//     statused: 'active',
//     hobby: 'coding',
//     food: 'pizza'
// }

// const { named, aged, statused, hobby, food} = obj;
// console.log(named, aged, statused, hobby, food);
