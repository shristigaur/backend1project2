const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const generateToken = require('../utils/generatejwt');
const User = require('../models/userSchema');
const generateOtp = require('../utils/genrateOtp');
const sendEmail = require('../utils/sendemail');

const ADMIN_EMAIL = 'shristi@test.com';
const ADMIN_PASSWORD = 'Shristi@123';
const ADMIN_ID = '507f1f77bcf86cd799439011'; // Valid MongoDB ObjectId for admin

const getAuthInput = (req) => ({
  ...req.query,
  ...req.body,
});

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const normalizeRole = (role) => String(role || 'student').trim().toLowerCase();
const isValidRole = (role) => ['student', 'admin'].includes(role);

const maybeSendOtpEmail = async (email, otp, role) => {
  if (role !== 'student' || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return false;
  }

  await sendEmail(email, String(otp));
  return true;
};

const registerUser = async (req, res) => {
  try {
    const input = getAuthInput(req);
    const name = String(input.name || '').trim();
    const email = normalizeEmail(input.email);
    const password = input.password;
    const role = normalizeRole(input.role);

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (!isValidRole(role)) {
      return res.status(400).json({ message: 'Role must be student or admin' });
    }

    if (role === 'admin') {
      return res.status(403).json({ message: 'Admin cannot signup. Use admin login only.' });
    }

    const existingUser = await User.findOne({ email }).select('+password');
    if (existingUser && existingUser.isVerified !== false && !existingUser.otp) {
      const isSameUser = await bcrypt.compare(password, existingUser.password);

      if (!isSameUser) {
        return res.status(409).json({
          message: 'Email already in use. Please login or use a different email.',
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    const userPayload = {
      name,
      email,
      password: hashedPassword,
      role,
      isVerified: false,
      otp: String(otp),
      otpExpiry,
    };

    if (existingUser) {
      await User.updateOne({ _id: existingUser._id }, userPayload, { runValidators: true });
    } else {
      await User.create(userPayload);
    }

    let emailSent = false;
    try {
      emailSent = await maybeSendOtpEmail(email, String(otp), role);
    } catch (err) {
      console.error('Failed to send OTP email', err);
    }

    return res.status(existingUser ? 200 : 201).json({
      message: existingUser
        ? 'New OTP generated. Verify OTP to continue.'
        : 'Account created successfully. Verify OTP to continue.',
      otp: String(otp),
      emailSent,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const input = getAuthInput(req);
    const email = normalizeEmail(input.email);
    const otp = input.otp;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ message: 'OTP is not available for this account' });
    }

    if (user.otp !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    user.otp = undefined;
    user.otpExpiry = undefined;
    user.isVerified = true;
    await user.save();

    return res.status(200).json({ message: 'OTP verified successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const input = getAuthInput(req);
    const email = normalizeEmail(input.email);
    const password = input.password;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminUser = {
        _id: ADMIN_ID,
        role: 'admin',
        email: ADMIN_EMAIL,
      };

      const token = generateToken(adminUser);
      console.log('Generated JWT token:', token);
      return res.status(200).json({ message: 'Admin login successful', token });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isVerified === false || user.otp) {
      return res.status(403).json({ message: 'Please verify OTP before login' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    const token = generateToken(user);
    console.log('Generated JWT token:', token);
    return res.status(200).json({ message: 'Login successful', token });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const verifyToken = (req, res, next) => {
  console.log('Authorization header:', req.headers.authorization || 'missing');

  const token = req.headers.authorization?.split(' ')[1];
  console.log('Bearer token received:', token || 'missing');

  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token payload:', decoded);
    req.user = decoded;
    return next();
  } catch (error) {
    console.log('Token verification failed:', error.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email role createdAt updatedAt');
    return res.status(200).json(students);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await User.findOneAndDelete({ _id: id, role: 'student' });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId)
      .select('name email role enrolledCourses createdAt updatedAt')
      .populate('enrolledCourses', 'title description price createdAt updatedAt');

    if (!user) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  verifyOtp,
  loginUser,
  verifyToken,
  getAllStudents,
  deleteStudent,
  getMyProfile,
};
