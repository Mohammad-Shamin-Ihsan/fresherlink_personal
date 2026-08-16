import express from 'express';
import {
    commentOnPost,
    createPost,
    deletePost,
    getFeed,
    getMyPosts,
    likePost,
    updatePost
} from '../../controllers/post.controller.js';
import { auth } from '../../middlewares/auth.js';
import { profileUpload } from '../../middlewares/upload.js'; // Use the exported multer instance

const router = express.Router();

router.use(auth);

router.post('/', profileUpload.single('media'), createPost); // 'media' matches frontend input name
router.get('/my-posts', getMyPosts);
router.get('/feed', getFeed);
router.put('/:id/like', likePost);
router.post('/:id/comment', commentOnPost);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);

export default router;
