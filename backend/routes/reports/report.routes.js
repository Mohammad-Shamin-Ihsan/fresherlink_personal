import express from 'express';
import { auth } from '../../middlewares/auth.js';
import { reportContent, getReports, updateReportStatus } from '../../controllers/report.controller.js';
import { checkRole } from '../../middlewares/auth.js';

const router = express.Router();

router.post('/', auth, reportContent);
router.get('/', auth, checkRole('admin'), getReports);
router.patch('/:id/status', auth, checkRole('admin'), updateReportStatus);

export default router;
