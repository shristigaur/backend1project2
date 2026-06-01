const express = require('express');
const cors = require('cors')
const morgan = require('morgan')
const authRoutes = require('./routes/userRoutes')
const courseRoutes = require('./routes/courseRoutes')

const app = express()

app.use(express.json())
app.use(cors())
app.use(morgan('dev'))

app.use('/api/auth', authRoutes)
app.use('/api/course', courseRoutes)

module.exports = app