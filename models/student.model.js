const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const studentSchema = mongoose.Schema({
    first_name: { type: String, required: true, minlength: 2, maxlength: 100 },
    last_name: { type: String, required: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true },
    active_status: { type: Boolean, default: false },
    student_id: { type: String, required: true },
    password: { type: String, required: true, minlength: 8 },
    intro: { type: String, maxlength: 1000 },
});

studentSchema.pre('save', async function () {
    try {
        if (!this.isModified('password')) return;

        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        throw error;
    }
});

studentSchema.pre('findOneAndUpdate', async function () {
    try {
        const update = this.getUpdate();

        if (!update || !update.password) return;

        if (update.password && update.password.length < 8) {
            throw new Error('Password must be at least 8 characters long');
        }

        const salt = await bcrypt.genSalt(10);
        update.password = await bcrypt.hash(update.password, salt);
        this.setUpdate(update);
    } catch (error) {
        throw error;
    }
});

const studentModel = mongoose.model('Student', studentSchema);
module.exports = studentModel;