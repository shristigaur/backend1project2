const Course = require('../models/course')
const Assignment = require('../models/assignment')
const User = require('../models/userSchema')
const cloudinary = require('../config/cloudinary')

const uploadToCloudinary = (fileBuffer, folder, originalName) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        public_id: `${Date.now()}-${originalName.replace(/\.[^.]+$/, '')}`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
};
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create({
      ...req.body,
      teacher: req.user.id
    })
    res.status(201).json({
      message: 'Course Created Successfully',
      course
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })

  }
}

exports.getCourses = async (req, res) => {

  try {
      // Query params
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);
      const search = (req.query.search || '').trim();
      const sortParam = (req.query.sort || '').trim().toLowerCase();

      // Filters (optional)
      const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
      const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
      const teacher = req.query.teacher || undefined; // id of teacher

      // Build Mongo query
      const query = {};
      if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        query.$or = [
          { title: regex },
          { description: regex }
        ];
      }
      if (typeof minPrice === 'number' && !Number.isNaN(minPrice)) {
        query.price = { ...(query.price || {}), $gte: minPrice };
      }
      if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice)) {
        query.price = { ...(query.price || {}), $lte: maxPrice };
      }
      if (teacher) {
        query.teacher = teacher;
      }

      // Parse sort parameter: support values like 'latest', 'oldest', 'price_asc', 'price_desc', 'popular' or 'field:asc'
      const parseSort = (s) => {
        if (!s) return { createdAt: -1 };
        if (s === 'latest') return { createdAt: -1 };
        if (s === 'oldest') return { createdAt: 1 };
        if (s === 'price_asc') return { price: 1 };
        if (s === 'price_desc') return { price: -1 };
        // generic field:dir
        if (s.includes(':')) {
          const [field, dir] = s.split(':');
          return { [field]: dir === 'asc' ? 1 : -1 };
        }
        return { createdAt: -1 };
      };

      // If user asked to sort by popularity (number of enrolled students), use aggregation
      if (sortParam === 'popular') {
        const aggPipeline = [{ $match: query }, { $addFields: { enrolledCount: { $size: { $ifNull: ['$enrolledStudents', []] } } } }];
        aggPipeline.push({ $sort: { enrolledCount: -1 } });
        const skip = (page - 1) * limit;
        aggPipeline.push({ $skip: skip }, { $limit: limit });
        // populate teacher manually via $lookup
        aggPipeline.push({
          $lookup: {
            from: 'users',
            localField: 'teacher',
            foreignField: '_id',
            as: 'teacher'
          }
        }, { $unwind: { path: '$teacher', preserveNullAndEmptyArrays: true } });

        // Project only needed fields to avoid leaking sensitive user data
        aggPipeline.push({
          $project: {
            title: 1,
            description: 1,
            price: 1,
            teacher: { _id: '$teacher._id', name: '$teacher.name', email: '$teacher.email' },
            enrolledStudents: 1,
            createdAt: 1,
            updatedAt: 1,
            enrolledCount: 1
          }
        });

        const results = await Course.aggregate(aggPipeline);
        const total = await Course.countDocuments(query);
        const totalPages = Math.ceil(total / limit) || 1;
        return res.status(200).json({
          page,
          limit,
          total,
          totalPages,
          results
        });
      }

      const sortObj = parseSort(sortParam);
      const skip = (page - 1) * limit;
      const [courses, total] = await Promise.all([
        Course.find(query).populate('teacher', 'name email').sort(sortObj).skip(skip).limit(limit),
        Course.countDocuments(query)
      ]);

      const totalPages = Math.ceil(total / limit) || 1;
      return res.status(200).json({ page, limit, total, totalPages, results: courses });
    } catch (error) {
      res.status(500).json({
      message: error.message
    })

  }

}

exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.status(200).json({
      message: 'Course updated successfully',
      course,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findByIdAndDelete(id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.enrollCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const student = await User.findById(userId);
    if (!student || student.role !== 'student') {
      return res.status(403).json({ message: 'Only students can enroll' });
    }

    if (!course.enrolledStudents.includes(userId)) {
      course.enrolledStudents.push(userId);
      await course.save();
    }

    if (!student.enrolledCourses.includes(course._id)) {
      student.enrolledCourses.push(course._id);
      await student.save();
    }

    return res.status(200).json({ message: 'Enrolled successfully', course });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.uploadAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: 'Assignment file is required' });
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(500).json({ message: 'Cloudinary credentials are not configured' });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const student = await User.findById(userId);
    if (!student || student.role !== 'student') {
      return res.status(403).json({ message: 'Only students can upload assignments' });
    }

    const uploaded = await uploadToCloudinary(req.file.buffer, 'ngskillsforge-assignments', req.file.originalname);

    const assignment = await Assignment.create({
      course: course._id,
      student: userId,
      fileUrl: uploaded.secure_url,
      publicId: uploaded.public_id,
      originalName: req.file.originalname,
    });

    return res.status(201).json({
      message: 'Assignment uploaded successfully',
      assignment,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Fetch courses (videos) from YouTube Data API v3 using API key
exports.fetchYouTubeCourses = async (req, res) => {
  try {
    const q = (req.query.q || 'course').trim();
    const maxResults = parseInt(req.query.maxResults, 10) || 10;
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ message: 'Google API key not configured' });

    const params = new URLSearchParams({
      part: 'snippet',
      q,
      type: 'video',
      maxResults: String(maxResults),
      key: apiKey
    });

    const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      const text = await resp.text();
      return res.status(resp.status).json({ message: 'YouTube API error', detail: text });
    }
    const data = await resp.json();
    const items = (data.items || []).map(item => ({
      id: item.id?.videoId,
      title: item.snippet?.title,
      description: item.snippet?.description,
      channelTitle: item.snippet?.channelTitle,
      thumbnails: item.snippet?.thumbnails
    }));

    return res.status(200).json({ query: q, results: items });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}