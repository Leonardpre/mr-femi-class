const studentModel = require('../models/student.model');

// Render signup page
exports.renderSignup = (req, res) => {
  res.render('signup');
};

// Create new student
exports.createStudent = async (req, res) => {
  console.log(req.body);

  try {
    const newStudent = new studentModel({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      active_status: req.body.active_status === 'true' || req.body.active_status === true,
      student_id: req.body.student_id,
      password: req.body.password,
      intro: req.body.intro
    });

    const savedStudent = await newStudent.save();
    console.log(savedStudent);
    res.status(201).json({ status: true, Message: 'Student data saved successfully', data: savedStudent });
  } catch (error) {
    console.log(error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({ status: false, Message: error.message });
    }

    res.status(500).json({ status: false, Message: 'Error saving student data' });
  }
};

// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await studentModel.find({ _id: { $exists: true } });
    res.status(200).json({ status: true, data: students });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, Message: 'Error fetching student data' });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const { email, ...updates } = req.body;

    if (!email) {
      return res.status(400).json({ status: false, message: 'Email is required to update a student' });
    }

    const updatedStudent = await studentModel.findOneAndUpdate(
      { email },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ status: false, message: 'Student not found' });
    }

    res.status(200).json({ status: true, data: updatedStudent });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: 'Error updating student data' });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const { email } = req.body;
    const deletedStudent = await studentModel.findOneAndDelete({ email });

    if (!deletedStudent) {
      return res.status(404).json({ status: false, message: 'Student not found' });
    }

    res.status(200).json({ status: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: 'Error deleting student data' });
  }
};
