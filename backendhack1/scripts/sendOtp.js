require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/userSchema');
const generateOtp = require('../src/utils/genrateOtp');
const sendEmail = require('../src/utils/sendemail');

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/sendOtp.js <email>');
  process.exit(1);
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    const user = await User.findOne({ email });
    if (!user) {
      console.error('User not found:', email);
      process.exit(2);
    }

    const otp = String(generateOtp());
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    console.log('OTP set for user:', email, 'OTP:', otp);

    try {
      await sendEmail(email, otp);
      console.log('sendEmail() call completed');
    } catch (err) {
      console.error('sendEmail() error:', err && err.message ? err.message : err);
    }

    process.exit(0);
  } catch (err) {
    console.error('Error', err);
    process.exit(1);
  }
}

main();
