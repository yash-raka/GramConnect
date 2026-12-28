/**
 * ============================================================================
 * FILE: server/middleware/upload.js
 * PURPOSE: Configures Multer file upload middleware using in-memory storage
 *          so storageService can route files to either AWS S3 or local disk.
 * ============================================================================
 */

const multer = require('multer');

/**
 * Memory storage keeps uploaded audio/media in a RAM buffer (req.file.buffer),
 * enforcing a strict 10 MB limit to protect server memory.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB maximum file size
  },
});

module.exports = upload;
