const mongoose = require('mongoose');
const studentSchema = new mongoose.Schema({
    first_name: {type: String, required: true, minlength: 2, maxlength: 100},
    last_name: {type: String, required: true, minlength: 2, maxlength: 100},
    email: {type: String, required: true, unique: true,},
    active_status: {type: Boolean, required: true, unique:true},
    student_id: {type: String, required: true, default:false},
    password: {type: String, required: true}
})
const userModel = mongoose.model('Student', studentSchema)
module.exports = userModel;