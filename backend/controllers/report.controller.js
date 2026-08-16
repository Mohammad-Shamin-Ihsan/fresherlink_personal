import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

export const reportContent = async (req, res) => {
    try {
        const { targetType, targetId, reason } = req.body;
        const reporterId = req.user.id;

        if (!['post', 'comment'].includes(targetType)) {
            return res.status(400).json({ message: 'Invalid target type' });
        }

        // Prevent duplicate reports from the same user for the same target
        const existingReport = await Report.findOne({
            reporter: reporterId,
            targetType,
            targetId
        });

        if (existingReport) {
            return res.status(400).json({ message: `You have already reported this ${targetType}.` });
        }

        const newReport = new Report({
            reporter: reporterId,
            targetType,
            targetId,
            reason
        });

        await newReport.save();

        // Notify all admins
        const admins = await User.find({ role: 'admin' });

        const notificationPromises = admins.map(admin => {
            return Notification.create({
                recipient: admin._id,
                sender: reporterId,
                message: `New ${targetType} report submitted by a user.`,
                type: targetType === 'post' ? 'post_report' : 'comment_report',
                relatedPost: targetType === 'post' ? targetId : null
            });
        });

        await Promise.all(notificationPromises);

        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (error) {
        console.error('Report error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const getReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('reporter', 'email')
            .sort({ createdAt: -1 });

        // Populate target content based on targetType
        const reportsWithContent = await Promise.all(reports.map(async (report) => {
            const reportObj = report.toObject();
            try {
                if (report.targetType === 'post') {
                    const post = await import('../models/Post.js').then(m => m.Post.findById(report.targetId).populate('author', 'email'));
                    if (post) {
                        const { Profile } = await import('../models/Profile.js');
                        const profile = await Profile.findOne({ userId: post.author._id });
                        const authorName = post.author.role === 'company' ? (profile?.companyName || post.author.email) : (profile?.name || post.author.email);
                        reportObj.targetContent = {
                            ...post.toObject(),
                            author: { ...post.author.toObject(), name: authorName }
                        };
                    }
                } else if (report.targetType === 'comment') {
                    const postWithComment = await import('../models/Post.js').then(m => m.Post.findOne({ 'comments._id': report.targetId }).populate('comments.userId', 'email role'));
                    if (postWithComment) {
                        const comment = postWithComment.comments.id(report.targetId);
                        const { Profile } = await import('../models/Profile.js');
                        const commentUserProfile = await Profile.findOne({ userId: comment.userId._id });
                        const commentUserName = comment.userId.role === 'company' ? (commentUserProfile?.companyName || comment.userId.email) : (commentUserProfile?.name || comment.userId.email);

                        reportObj.targetContent = {
                            comment: {
                                ...comment.toObject(),
                                userId: { ...comment.userId.toObject(), name: commentUserName }
                            },
                            postId: postWithComment._id,
                            postCaption: postWithComment.caption
                        };
                    }
                }
            } catch (err) {
                console.error('Error populating report content:', err);
            }
            return reportObj;
        }));

        res.json(reportsWithContent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateReportStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const report = await Report.findByIdAndUpdate(id, { status }, { new: true });
        if (!report) return res.status(404).json({ message: 'Report not found' });

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

