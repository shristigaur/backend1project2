const mongoose = require('mongoose')

const courseSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  price: {
        type: Number,    required: true
  },

  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]

}, {
  timestamps: true
})

module.exports = mongoose.model('Course', courseSchema)