const multer = require("multer");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = /\.(pdf|docx)$/i;
    const allowedMimeTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const extensionValid = allowedExtensions.test(file.originalname);
    const mimeValid = allowedMimeTypes.includes(file.mimetype);

    if (extensionValid && mimeValid) {
      return cb(null, true);
    }

    cb(new Error("Only PDF and DOCX resumes are allowed."));
  },
});

module.exports = upload;