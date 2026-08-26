const studentModel = require('../models/student.model');
const transporter = require('../service/nodemailer.service');

// Render signup page
exports.renderSignup = (req, res) => {
  res.render('signup');
};

// Create new student
exports.createStudent = async (req, res) => {
  console.log(req.body);

  try {
    // const salt = await bcrypt.genSalt(10);
    // const hashedPassword = await bcrypt.hash(req.body.password, salt);
    // req.body.password = hashedPassword;
    // coerce active_status to boolean (handles checkbox + hidden input pair)
    const activeVal = req.body.active_status;
    const active_status = Array.isArray(activeVal)
      ? activeVal.includes('true')
      : String(activeVal).toLowerCase() === 'true';

    // optional: ensure confirm_password matches when present
    if (req.body.confirm_password !== undefined && req.body.password !== req.body.confirm_password) {
      return res.status(400).json({ status: false, message: 'Passwords do not match' });
    }

    const newStudent = new studentModel({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      active_status,
      student_id: req.body.student_id,
      password: req.body.password,
    });

    const savedStudent = await newStudent.save();
    console.log('Saved student:', savedStudent);

    try {
      const info = await transporter.sendMail({
        from: `"My School Campus" <${process.env.SMTP_USER}>`,
        to: req.body.email,
        subject: 'Admission and Student Registration Confirmation',
        html: `
          <div style="margin:0; padding:0; background:#eef4f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef4f8; padding:32px 0;">
              <tr>
                <td align="center">
                  <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="background:#ffffff; border:1px solid #dfe7f1; border-radius:18px; overflow:hidden;">
                    <tr>
                      <td style="background:linear-gradient(135deg, #062a4d 0%, #0f4c81 100%); padding:28px 34px;">
                        <div style="font-size:12px; letter-spacing:2px; color:#dfeeff; text-transform:uppercase; font-weight:bold;">My School Campus</div>
                        <h1 style="margin:12px 0 0; font-size:30px; line-height:1.2; color:#ffffff; font-family:Georgia, serif;">Student Registration Confirmation</h1>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding:34px 34px 8px;">
                        <p style="margin:0 0 14px; font-size:16px; line-height:1.8; color:#334155;">
                          Dear <strong>${req.body.first_name} ${req.body.last_name}</strong>,
                        </p>

                        <p style="margin:0 0 18px; font-size:16px; line-height:1.8; color:#334155;">
                          We are pleased to confirm that your student registration with <strong>My School Campus</strong> has been successfully completed. Welcome to our academic community.
                        </p>

                        <p style="margin:0 0 18px; font-size:16px; line-height:1.8; color:#334155;">
                          Your account has been activated and you may now access the student portal to begin your academic journey, manage your profile, and explore available campus services.
                        </p>

                        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse; background:#f8fbff; border:1px solid #dfe7f1; border-radius:12px; margin:20px 0;">
                          <tr>
                            <td style="padding:18px 20px; font-size:15px; line-height:1.8; color:#1f2937;">
                              <strong>Student ID:</strong> ${req.body.student_id}<br>
                              <strong>Email Address:</strong> ${req.body.email}<br>
                              <strong>Status:</strong> Active
                            </td>
                          </tr>
                        </table>

                        <div style="text-align:center; margin:26px 0 18px;">
                          <a href="http://localhost:3170/signup" style="display:inline-block; background:#0f4c81; color:#ffffff; text-decoration:none; padding:14px 28px; border-radius:10px; font-weight:bold; font-size:15px; letter-spacing:0.3px;">
                            Access Student Portal
                          </a>
                        </div>

                        <p style="margin:0; font-size:15px; line-height:1.8; color:#475569;">
                          Should you require any assistance, please contact the Admissions or Student Support Office.
                        </p>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding:0 34px 28px;">
                        <hr style="border:none; border-top:1px solid #e5e7eb; margin:0 0 20px;">
                        <p style="margin:0; font-size:12px; line-height:1.8; color:#64748b;">
                          <strong style="color:#0f172a;">My School Campus</strong><br>
                          Student Affairs Office<br>
                          Office of Admissions and Registration
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </div>
        `,
      });
      console.log('Message sent: %s', info.messageId);
    } catch (mailError) {
      console.error('Email send failed:', mailError.message || mailError);
    }

    // If client expects JSON (AJAX/fetch), return JSON; otherwise redirect for form submissions
    const wantsJson = req.xhr || (req.headers.accept && req.headers.accept.indexOf('application/json') !== -1);
    if (wantsJson) {
      return res.status(201).json({ status: true, data: savedStudent });
    }
    return res.redirect('/signup');
      } catch (error) {
        console.log(error);

        // handle duplicate key (unique index) errors explicitly
        if (error && error.code === 11000) {
          const details = error.keyValue || {};
          return res.status(409).json({ status: false, message: 'Duplicate key error', details, error: error.message });
        }

        if (error.name === 'ValidationError') {
          return res.status(400).json({ status: false, message: error.message, error: error });
        }

        // Always return error details to the client to aid debugging (safe to remove in production)
        return res.status(500).json({ status: false, Message: 'Error saving student data', error: error.message, stack: error.stack });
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
