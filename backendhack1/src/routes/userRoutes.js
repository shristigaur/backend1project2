const express = require('express');
const wheredatashow = express.Router();
const {
  registerUser,
  verifyOtp,
  loginUser,
  verifyToken,
  getAllStudents,
  getMyProfile,
  deleteStudent
} = require('../controllers/authController')
const roleMiddleware = require('../middleware/rolemiddlewar')

// 6a06f37bbadcb0f00d521ac5
wheredatashow.post('/signup', registerUser)
wheredatashow.post('/verify-otp', verifyOtp)
wheredatashow.post('/login', loginUser)
wheredatashow.get('/protected', verifyToken, (req, res) => {
  console.log('User info from JWT:', req.user);
  res.status(200).json({ message: 'JWT verified successfully', user: req.user })
})

wheredatashow.get('/me', verifyToken, getMyProfile)

wheredatashow.get('/students', verifyToken, roleMiddleware('admin'), getAllStudents)
wheredatashow.delete('/students/:id', verifyToken, roleMiddleware('admin'), deleteStudent)

module.exports = wheredatashow;