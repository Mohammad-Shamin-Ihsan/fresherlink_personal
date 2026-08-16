import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';
import { Profile } from '../models/profile.js';
import { Post } from '../models/Post.js';
import { Job } from '../models/job.js';
import { Application } from '../models/application.js';
import { Favorite } from '../models/favorite.js';
import { Comment } from '../models/Comment.js';

const JWT_SECRET = process.env.JWT_SECRET;

export const signupStudent = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ email, password, role: 'student' });
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, role: user.role, userId: user._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const signupCompany = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ email, password, role: 'company' });
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, role: user.role, userId: user._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, role: user.role, userId: user._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    await Profile.findOneAndDelete({ userId });
    await Post.deleteMany({ author: userId });
    await Job.deleteMany({ companyId: userId });
    await Application.deleteMany({ studentId: userId });
    await Favorite.deleteMany({ studentId: userId });
    await Comment.deleteMany({ userId });

    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
