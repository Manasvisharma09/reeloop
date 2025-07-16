// routes/returnRoutes.js
const express = require('express');
const router = express.Router();
const {
  assignSuggestionAndUpdate,
  getReturns,
  acceptSuggestion,
  rewriteSuggestion
} = require('../controllers/returnController.js');
const { checkToken, checkAdmin } = require('../middlewares/auth');
const mongoose = require('mongoose');

// Initialize GridFS bucket (modern approach)
let bucket;
mongoose.connection.once('open', () => {
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads'
  });
  console.log('✅ GridFS bucket initialized');
});

// Image route with proper error handling
router.get('/image/:id', async (req, res) => {
  try {
    console.log("🎯 IMAGE ROUTE HIT WITH:", req.params.id);
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid image ID format' });
    }

    // Check if bucket is initialized
    if (!bucket) {
      return res.status(500).json({ error: 'GridFS not initialized' });
    }

    const _id = new mongoose.Types.ObjectId(id);

    try {
      // Find file metadata
      const files = await bucket.find({ _id }).toArray();
      
      if (!files || files.length === 0) {
        return res.status(404).json({ error: 'No file exists for this ID' });
      }

      const file = files[0];
      console.log("🔍 GridFS file found:", file.filename);

      // Set proper headers
      res.set({
        'Content-Type': file.contentType || 'application/octet-stream',
        'Content-Length': file.length,
        'Content-Disposition': `inline; filename="${file.filename}"`,
        'Cache-Control': 'public, max-age=31536000' // Cache for 1 year
      });

      // Create download stream and pipe to response
      const downloadStream = bucket.openDownloadStream(_id);
      
      downloadStream.on('error', (error) => {
        console.error('❌ GridFS download stream error:', error);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error streaming file' });
        }
      });

      downloadStream.pipe(res);

    } catch (gridfsError) {
      console.error('❌ GridFS operation error:', gridfsError);
      return res.status(500).json({ error: 'Error accessing file' });
    }

  } catch (err) {
    console.error('🔥 GridFS Image route error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// Return management routes
router.get('/', getReturns);
router.put('/:id/assign-suggestion', checkToken, checkAdmin, assignSuggestionAndUpdate);
router.put('/:id/accept', checkToken, checkAdmin, acceptSuggestion);
router.put('/:id/rewrite', checkToken, checkAdmin, rewriteSuggestion);

module.exports = router;