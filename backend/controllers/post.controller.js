import { Post } from '../models/Post.js';
import { Profile } from '../models/profile.js';
import { User } from '../models/user.js';

// Helper to attach profile name/companyName to author field
const attachAuthorName = async (posts) => {
    const arr = Array.isArray(posts) ? posts : [posts];

    return Promise.all(arr.map(async (p) => {
        const postObj = p.toObject ? p.toObject() : p;
        try {
            const authorId = postObj.author?._id || postObj.author;
            const profile = await Profile.findOne({ userId: authorId });
            if (profile) {
                postObj.author = postObj.author || {};
                postObj.author.name = profile.name || profile.companyName || postObj.author.name;
                postObj.author.photo = profile.photo || postObj.author.photo;
            }
        } catch (err) {
            // ignore
        }
        return postObj;
    }));
};

// Helper to attach profile info to comment userIds
const attachCommentUserInfo = async (posts) => {
    const arr = Array.isArray(posts) ? posts : [posts];

    return Promise.all(arr.map(async (p) => {
        const postObj = p.toObject ? p.toObject() : p;
        if (postObj.comments && postObj.comments.length > 0) {
            // Get unique userIds from comments
            const userIds = [...new Set(postObj.comments.map(c => c.userId?._id || c.userId).filter(id => id))];
            if (userIds.length > 0) {
                const profiles = await Profile.find({ userId: { $in: userIds } });
                const profileMap = profiles.reduce((map, profile) => {
                    map[profile.userId.toString()] = profile;
                    return map;
                }, {});

                postObj.comments = postObj.comments.map(comment => {
                    const userId = comment.userId?._id || comment.userId;
                    const profile = profileMap[userId.toString()];
                    if (profile) {
                        comment.userId = comment.userId || {};
                        comment.userId.name = profile.name || profile.companyName || comment.userId.name;
                        comment.userId.photo = profile.photo || comment.userId.photo;
                    }
                    return comment;
                });
            }
        }
        return postObj;
    }));
};

export const createPost = async (req, res) => {
    try {
        const { caption } = req.body;
        let mediaUrl = null;
        let mediaType = null;

        if (req.file) {
            mediaUrl = `uploads/posts/${req.file.filename}`;
            // Simple mime type check, or just rely on extension if needed
            // multer gives mimetype (e.g. image/jpeg, video/mp4)
            if (req.file.mimetype.startsWith('image')) {
                mediaType = 'image';
            } else if (req.file.mimetype.startsWith('video')) {
                mediaType = 'video';
            }
        }

        const newPost = new Post({
            author: req.user.id,
            caption,
            mediaUrl,
            mediaType
        });

        await newPost.save();
        const populated = await Post.findById(newPost._id).populate('author', 'email role');
        const [withName] = await attachAuthorName(populated);
        res.status(201).json(withName);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyPosts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id })
            .sort({ createdAt: -1 })
            .populate('author', 'email role')
            .populate('comments.userId', 'email role');

        // Attach names to authors and comment users
        const postsWithNames = await attachAuthorName(posts);
        const postsWithCommentInfo = await attachCommentUserInfo(postsWithNames);

        res.json(postsWithCommentInfo);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getFeed = async (req, res) => {
    try {
        // Get the current user with following list
        const user = await User.findById(req.user.id).select('following');
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Feed = Posts from followed users + own posts
        const followingIds = [...user.following, req.user.id];
        const posts = await Post.find({ author: { $in: followingIds } })
            .sort({ createdAt: -1 })
            .populate('author', 'email role')
            .populate('comments.userId', 'email role');

        // Attach names to authors and comment users
        const postsWithNames = await attachAuthorName(posts);
        const postsWithCommentInfo = await attachCommentUserInfo(postsWithNames);

        res.json(postsWithCommentInfo);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const likePost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const userId = req.user.id;
        const index = post.likes.findIndex(l => l.toString() === userId);

        let didLike = false;
        if (index === -1) {
            post.likes.push(userId);
            didLike = true;
        } else {
            post.likes.splice(index, 1);
        }

        await post.save();

        // Create notification if someone liked someone else's post
        if (didLike && post.author.toString() !== userId) {
            try {
                const { Notification } = await import('../models/Notification.js');
                const { Profile } = await import('../models/profile.js');
                const likerProfile = await Profile.findOne({ userId });
                const likerName = likerProfile ? (likerProfile.name || likerProfile.companyName) : 'Someone';

                await Notification.create({
                    recipient: post.author,
                    sender: userId,
                    message: `${likerName} liked your post`,
                    type: 'post_like',
                    relatedPost: post._id
                });
            } catch (err) {
                console.error('Failed to create like notification', err.message);
            }
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const commentOnPost = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text) return res.status(400).json({ message: 'Comment text is required' });

        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const newComment = {
            userId: req.user.id,
            text,
            createdAt: new Date()
        };

        post.comments.push(newComment);
        await post.save();

        // Create notification for post author (if commenter is not author)
        try {
            if (post.author.toString() !== req.user.id) {
                const { Notification } = await import('../models/Notification.js');
                const { Profile } = await import('../models/profile.js');
                const commenterProfile = await Profile.findOne({ userId: req.user.id });
                const commenterName = commenterProfile ? (commenterProfile.name || commenterProfile.companyName) : 'Someone';

                await Notification.create({
                    recipient: post.author,
                    sender: req.user.id,
                    message: `${commenterName} commented on your post`,
                    type: 'post_comment',
                    relatedPost: post._id
                });
            }
        } catch (err) {
            console.error('Failed to create comment notification', err.message);
        }

        // Return the new comment with populated user
        const { Profile } = await import('../models/profile.js');
        const profile = await Profile.findOne({ userId: req.user.id });
        const name = req.user.role === 'company' ? (profile?.companyName || req.user.email) : (profile?.name || req.user.email);
        const photo = profile?.photo || null;
        const commentToReturn = {
            ...newComment,
            userId: {
                _id: req.user.id,
                email: req.user.email,
                role: req.user.role,
                name,
                photo
            }
        };

        res.json({ comment: commentToReturn });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { caption } = req.body;

        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // Verify ownership
        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        if (caption !== undefined) post.caption = caption;

        await post.save();
        res.json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // Verify ownership
        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        await Post.findByIdAndDelete(id);
        res.json({ message: 'Post deleted successfully', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const reportPost = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // Check if user already reported this post
        const existingReport = await (await import('../models/Report.js')).Report.findOne({
            postId: id,
            reportedBy: req.user.id
        });
        if (existingReport) {
            return res.status(400).json({ message: 'You have already reported this post' });
        }

        // Create report
        const report = new (await import('../models/Report.js')).Report({
            postId: id,
            reportedBy: req.user.id,
            reason: reason || ''
        });
        await report.save();

        // Create notification for admin
        try {
            const { Notification } = await import('../models/Notification.js');
            const { Profile } = await import('../models/profile.js');
            const reporterProfile = await Profile.findOne({ userId: req.user.id });
            const reporterName = reporterProfile ? (reporterProfile.name || reporterProfile.companyName) : 'Someone';

            // Find admin user
            const { User } = await import('../models/user.js');
            const admin = await User.findOne({ role: 'admin' });
            if (admin) {
                await Notification.create({
                    recipient: admin._id,
                    sender: req.user.id,
                    message: `${reporterName} reported a post`,
                    type: 'report',
                    relatedPost: post._id
                });
            }
        } catch (err) {
            console.error('Failed to create report notification', err.message);
        }

        res.status(201).json({ message: 'Post reported successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
