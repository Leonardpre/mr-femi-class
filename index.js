const express = require('express');
const app = express();
const port = 3700;
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello, World!');
});
app.post('/submit', (req, res) => {
    const { named, aged, statused, hobby, food } = req.body
    const answer = { named, aged, statused, hobby, food};
  console.log(answer);
  res.status(201).json({status: true, Message: answer})
});

app.put('/submit/:id', (req, res) => {
  const { id } = req.params; 
  const { named, aged, statused, hobby, food } = req.body;
  if (!named) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const updatedAnswer = { id, named, aged, statused, hobby, food };
  console.log('Updated item ID:', id);
  console.log('New data:', updatedAnswer);
  res.status(200).json({
    message: `Entry ${id} updated successfully`,
    data: updatedAnswer
  });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

const obj = {
    named: 'leonard',
    aged: 30,
    statused: 'active',
    hobby: 'coding',
    food: 'pizza'
}

const { named, aged, statused, hobby, food} = obj;
console.log(named, aged, statused, hobby, food);
