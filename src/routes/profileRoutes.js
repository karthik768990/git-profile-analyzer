const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const validate = require('../middleware/validate');
const { 
  analyzeSchema, 
  getProfilesSchema, 
  searchSchema 
} = require('../validations/profileValidation');

// 1. Stats endpoint
// GET /api/stats
router.get('/stats', profileController.getStats);

// 2. Search endpoint (MUST be defined before GET /api/profiles/:username to avoid conflicts)
// GET /api/profiles/search
router.get(
  '/profiles/search', 
  validate(searchSchema, 'query'), 
  profileController.searchProfiles
);

// 3. Analyze Profile endpoint
// POST /api/profiles/analyze/:username
router.post(
  '/profiles/analyze/:username', 
  validate(analyzeSchema, 'params'), 
  profileController.analyzeProfile
);

// 4. Get All Profiles endpoint
// GET /api/profiles
router.get(
  '/profiles', 
  validate(getProfilesSchema, 'query'), 
  profileController.getAllProfiles
);

// 5. Get Single Profile endpoint
// GET /api/profiles/:username
router.get(
  '/profiles/:username', 
  validate(analyzeSchema, 'params'), 
  profileController.getSingleProfile
);

// 6. Re-analyze Profile endpoint
// PUT /api/profiles/reanalyze/:username
router.put(
  '/profiles/reanalyze/:username', 
  validate(analyzeSchema, 'params'), 
  profileController.reanalyzeProfile
);

// 7. Delete Profile endpoint
// DELETE /api/profiles/:username
router.delete(
  '/profiles/:username', 
  validate(analyzeSchema, 'params'), 
  profileController.deleteProfile
);

module.exports = router;
