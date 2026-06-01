const express = require('express')

const router = express.Router()

const {
  createCourse,
  getCourses,
  updateCourse,
  deleteCourse,
  enrollCourse,
  uploadAssignment,
  fetchYouTubeCourses
} = require('../controllers/courseController')
const verifyToken = require('../middleware/authmiddleware')
const roleMiddleware = require('../middleware/rolemiddlewar')
const upload = require('../middleware/upload')

router.post(
  '/create',
  verifyToken,
  roleMiddleware('admin'),
    createCourse
)

router.put(
  '/:id',
  verifyToken,
  roleMiddleware('admin'),
  updateCourse
)

router.delete(
  '/:id',
  verifyToken,
  roleMiddleware('admin'),
  deleteCourse
)

router.get('/', getCourses)
router.post('/:id/enroll', verifyToken, roleMiddleware('student'), enrollCourse)

// Upload assignment with multer error handling
router.post('/:id/assignments', verifyToken, roleMiddleware('student'), (req, res, next) => {
  upload.single('assignment')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message })
    }
    next()
  })
}, uploadAssignment)

router.get('/fetch', fetchYouTubeCourses)

module.exports = router
