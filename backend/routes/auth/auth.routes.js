import express from 'express';
import { signupStudent, signupCompany, login, deleteAccount } from '../../controllers/auth.controller.js';
import { auth } from '../../middlewares/auth.js';

const router = express.Router();

router.post('/signup/student', signupStudent);
router.post('/signup/company', signupCompany);
router.post('/login', login);
router.delete('/delete-account', auth, deleteAccount);

export default router;
