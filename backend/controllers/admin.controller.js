import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { Notification } from '../models/Notification.js';
import { Post } from '../models/Post.js';
import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';

export const getDashboardStats = async (req, res) => {
    try {
        const studentCount = await User.countDocuments({ role: 'student' });
        const companyCount = await User.countDocuments({ role: 'company' });
        const jobCount = await Job.countDocuments(); // Count all jobs for admin
        const applicationCount = await Application.countDocuments();

        const recentRegistrations = await User.find()
            .select('email role createdAt')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            students: studentCount,
            companies: companyCount,
            jobs: jobCount,
            applications: applicationCount,
            recentRegistrations
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const { search, role, page = 1, limit = 3 } = req.query;
        let query = {};

        if (search) {
            query.email = new RegExp(search, 'i');
        }

        if (role && role !== 'all') {
            query.role = role;
        }

        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Get total count for pagination
        const totalUsers = await User.countDocuments(query);

        // Get paginated users
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        res.json({
            users,
            totalUsers,
            currentPage: pageNum,
            totalPages: Math.ceil(totalUsers / limitNum),
            hasNextPage: pageNum < Math.ceil(totalUsers / limitNum),
            hasPrevPage: pageNum > 1
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isVerified, isActive } = req.body;

        const updateData = {};
        if (isVerified !== undefined) updateData.isVerified = isVerified;
        if (isActive !== undefined) updateData.isActive = isActive;

        const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndDelete(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Optionally delete related data here as well
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminDeletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findByIdAndDelete(id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // Mark all reports for this post as resolved
        await (await import('../models/Report.js')).Report.updateMany(
            { postId: id },
            { isResolved: true }
        );

        res.json({ message: 'Post deleted by admin successfully', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminDeleteComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.comments = post.comments.filter(c => c._id.toString() !== commentId);
        await post.save();

        const updatedPost = await Post.findById(postId)
            .populate('author', 'name email role')
            .populate('comments.userId', 'email role');

        // Attach names to comments
        const commentsWithNames = await Promise.all(updatedPost.comments.map(async (comment) => {
            const { Profile } = await import('../models/Profile.js');
            const profile = await Profile.findOne({ userId: comment.userId._id });
            const name = comment.userId.role === 'company' ? (profile?.companyName || comment.userId.email) : (profile?.name || comment.userId.email);
            const photo = profile?.photo || null;
            return {
                ...comment.toObject(),
                userId: {
                    ...comment.userId.toObject(),
                    name,
                    photo
                }
            };
        }));

        res.json({ message: 'Comment deleted by admin successfully', post: { ...updatedPost.toObject(), comments: commentsWithNames } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate('author', 'email role')
            .populate('comments.userId', 'email role');

        // For each post, populate the author's profile to get name
        const postsWithNames = await Promise.all(posts.map(async (post) => {
            const profile = await Profile.findOne({ userId: post.author._id });
            const postObj = post.toObject();
            // Set name based on role
            if (post.author.role === 'company') {
                postObj.author.name = profile?.companyName || post.author.email || 'Deleted Company';
            } else {
                postObj.author.name = profile?.name || post.author.email || 'Deleted User';
            }
            postObj.author.photo = profile?.photo;

            // Also populate comment user names
            postObj.comments = await Promise.all(postObj.comments.map(async (comment) => {
                const commentProfile = await Profile.findOne({ userId: comment.userId._id });
                const commentUser = comment.userId;
                if (commentUser && commentUser.role === 'company') {
                    commentUser.name = commentProfile?.companyName || commentUser.email || 'Deleted Company';
                } else {
                    commentUser.name = commentProfile?.name || commentUser?.email || 'Deleted User';
                }
                if (commentUser) commentUser.photo = commentProfile?.photo;
                return {
                    ...comment,
                    userId: commentUser || { name: 'Deleted User', _id: comment.userId }
                };
            }));

            return postObj;
        }));

        res.json(postsWithNames);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllReports = async (req, res) => {
    try {
        const reports = await (await import('../models/Report.js')).Report.find({ isResolved: false })
            .sort({ createdAt: -1 })
            .populate('postId')
            .populate('reportedBy', 'email role');

        // Populate post author and reporter names
        const reportsWithDetails = await Promise.all(reports.map(async (report) => {
            const reportObj = report.toObject();

            // Populate post author name
            if (reportObj.postId) {
                const authorProfile = await Profile.findOne({ userId: reportObj.postId.author });
                if (authorProfile) {
                    reportObj.postId.author = {
                        ...reportObj.postId.author,
                        name: reportObj.postId.author.role === 'company' ? authorProfile.companyName : authorProfile.name,
                        photo: authorProfile.photo
                    };
                }
            }

            // Populate reporter name
            const reporterProfile = await Profile.findOne({ userId: reportObj.reportedBy._id });
            if (reporterProfile) {
                reportObj.reportedBy = {
                    ...reportObj.reportedBy,
                    name: reportObj.reportedBy.role === 'company' ? reporterProfile.companyName : reporterProfile.name,
                    photo: reporterProfile.photo
                };
            }

            return reportObj;
        }));

        res.json(reportsWithDetails);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminGetAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate('companyId', 'email isVerified')
            .sort({ createdAt: -1 });

        // For each job, populate the company's profile to get company name
        const jobsWithCompanyNames = await Promise.all(jobs.map(async (job) => {
            const profile = job.companyId ? await Profile.findOne({ userId: job.companyId._id }) : null;
            const jobObj = job.toObject();
            if (jobObj.companyId) {
                jobObj.companyId.name = profile?.companyName || job.companyId.email || 'Unknown Company';
            } else {
                jobObj.companyId = { name: 'Deleted Company', _id: null };
            }
            return jobObj;
        }));

        res.json(jobsWithCompanyNames);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminDeleteJob = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findByIdAndDelete(id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json({ message: 'Job deleted by admin successfully', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminToggleFeatured = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findById(id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        job.isFeatured = !job.isFeatured;
        await job.save();
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminCleanupExpired = async (req, res) => {
    try {
        const result = await Job.deleteMany({
            deadline: { $lt: new Date() }
        });
        res.json({ message: `${result.deletedCount} expired jobs deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const adminSendAnnouncement = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ message: 'Message is required' });

        const users = await User.find({ role: { $ne: 'admin' } }).select('_id');

        const notifications = users.map(u => ({
            recipient: u._id,
            sender: req.user.id,
            message: message,
            type: 'announcement'
        }));

        await Notification.insertMany(notifications);

        res.json({ message: `Announcement sent to ${users.length} users successfully` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
