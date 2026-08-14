const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

// Render signup page
router.get(['/', '/signup'], studentController.renderSignup);

// Create student
router.post('/postit', studentController.createStudent);

// Get all students
router.get('/getall', studentController.getAllStudents);

// Update student
router.put('/update', studentController.updateStudent);

// Delete student
router.delete('/delete', studentController.deleteStudent);

module.exports = router;
