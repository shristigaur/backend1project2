const multer = require('multer');

const storage = multer.memoryStorage();

// Allowed MIME types and file extensions
const ALLOWED_MIME_TYPES = [
  'application/pdf',                                                                     // PDF
  'image/jpeg',                                                                          // JPG/JPEG
  'image/png',                                                                           // PNG
  'image/gif',                                                                           // GIF
  'application/msword',                                                                  // DOC
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'            // DOCX
];

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.doc', '.docx'];

const fileFilter = (req, file, cb) => {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed. Only PDF, images (JPG, PNG, GIF), and documents (DOC, DOCX) are accepted.`));
  }

  // Check file extension
  const fileExtension = '.' + file.originalname.split('.').pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
    return cb(new Error(`File extension ${fileExtension} is not allowed. Only PDF, images (JPG, PNG, GIF), and documents (DOC, DOCX) are accepted.`));
  }

  cb(null, true);
};

module.exports = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});