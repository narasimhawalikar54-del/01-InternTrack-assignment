const express = require('express');
const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
} = require('../controllers/applicationController');

const router = express.Router();

// Note: /stats must be registered before /:id so "stats" is not treated as an ObjectId
router.get('/stats', getApplicationStats);

router.route('/').get(getApplications).post(createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

module.exports = router;
