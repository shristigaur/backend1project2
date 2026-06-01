require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../src/models/course');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const courses = await Course.find().select('_id title').lean();
    if (!courses.length) {
      console.log('No courses found');
    } else {
      console.log(`Found ${courses.length} course(s):`);
      courses.forEach(c => console.log(`${c._id} - ${c.title || '<no title>'}`));
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error listing courses:', err.message || err);
    process.exit(1);
  }
})();
