/**
 * ============================================================================
 * FILE: server/services/storageService.js
 * PURPOSE: Handles storing uploaded citizen media (multilingual voice notes)
 *          either to AWS S3 (when ENABLE_AWS_S3=true) or to the local disk
 *          directory (server/uploads/) during local development.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

// Use /tmp/uploads on read-only serverless platforms like Vercel; local disk otherwise
const LOCAL_UPLOADS_DIR = process.env.VERCEL
  ? path.join('/tmp', 'uploads')
  : path.join(__dirname, '../uploads');

// Ensure local uploads directory exists so Multer/fs never throws ENOENT
if (!fs.existsSync(LOCAL_UPLOADS_DIR)) {
  fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
}

/**
 * uploadMediaFile - Saves an uploaded Multer file buffer/object to AWS S3
 *                   if enabled, otherwise writes it to server/uploads/.
 *
 * @param {object} file - Multer file object (with buffer, originalname, mimetype)
 * @returns {Promise<string>} Publicly accessible URL or relative /uploads/ path
 */
async function uploadMediaFile(file) {
  if (!file) return null;

  const safeFilename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;

  // If AWS S3 is enabled in .env, upload directly to S3 bucket
  if (process.env.ENABLE_AWS_S3 === 'true' && process.env.AWS_S3_BUCKET) {
    try {
      const s3 = new S3Client({
        region: process.env.AWS_REGION || 'ap-south-1',
      });

      const key = `voice-notes/${safeFilename}`;
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        })
      );

      const region = process.env.AWS_REGION || 'ap-south-1';
      return `https://${process.env.AWS_S3_BUCKET}.s3.${region}.amazonaws.com/${key}`;
    } catch (error) {
      console.warn('[AWS S3] Upload failed, falling back to local disk:', error.message);
    }
  }

  // Local machine fallback: write file buffer to server/uploads/
  const localPath = path.join(LOCAL_UPLOADS_DIR, safeFilename);
  fs.writeFileSync(localPath, file.buffer);
  return `/uploads/${safeFilename}`;
}

module.exports = {
  uploadMediaFile,
  LOCAL_UPLOADS_DIR,
};
