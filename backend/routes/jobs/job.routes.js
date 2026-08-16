import express from 'express';
import { auth, checkRole } from '../../middlewares/auth.js';
import {
  listJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getCompanyJobs,
  getJobApplicants,
  getRecommendedJobs
} from '../../controllers/job.controller.js';
import { getJobComments, addComment } from '../../controllers/comment.controller.js';

const router = express.Router();

router.get('/jobs', listJobs);
router.get('/jobs/:id', getJobById);
router.post('/jobs', auth, checkRole('company'), createJob);
router.put('/jobs/:id', auth, checkRole('company'), updateJob);
router.delete('/jobs/:id', auth, checkRole('company'), deleteJob);
router.get('/company/jobs', auth, checkRole('company'), getCompanyJobs);
router.get('/jobs/:jobId/applicants', auth, checkRole('company'), getJobApplicants);
router.get('/jobs/recommended', auth, checkRole('student'), getRecommendedJobs);
router.get('/jobs/:jobId/comments', getJobComments);
router.post('/jobs/:jobId/comments', auth, checkRole('student'), addComment);

export default router;
