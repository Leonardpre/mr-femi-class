const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const studentSchema = mongoose.Schema({
    first_name: { type: String, required: true, minlength: 2, maxlength: 100 },
    last_name: { type: String, required: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true },
    active_status: { type: Boolean, required: true, default: true },
    student_id: { type: String, required: true },
    intro: { type: String, maxlength: 1000 },
    password: {
        type: String,
        required: true,
        minlength: 8,
        validate: {
            validator: function (value) {
                return passwordRegex.test(value);
            },
            message: 'Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character.'
        }
    }
});

studentSchema.pre('save', async function (next) {
    try {
        if (!this.isModified('password')) return next();

        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

studentSchema.pre('findOneAndUpdate', async function (next) {
    try {
        const update = this.getUpdate();

        if (!update || !update.password) return next();

        if (!passwordRegex.test(update.password)) {
            const error = new Error('Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character.');
            return next(error);
        }

        const salt = await bcrypt.genSalt(10);
        update.password = await bcrypt.hash(update.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

const studentModel = mongoose.model('Student', studentSchema);
module.exports = studentModel;