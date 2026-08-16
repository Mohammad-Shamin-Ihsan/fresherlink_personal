import axios from 'axios';

const API = axios.create({
  baseURL: '/api'
});

// Add token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses (token expired)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
      localStorage.removeItem('userId');
      // We don't force a redirect here to avoid breaking React state flow
      // The individual pages or AuthContext will catch this.
    }
    return Promise.reject(error);
  }
);

// ========== AUTH ==========
export const loginUser = (data) => API.post('/login', data);
export const signupStudent = (data) => API.post('/signup/student', data);
export const signupCompany = (data) => API.post('/signup/company', data);
export const deleteAccount = () => API.delete('/delete-account');
export const forgotPassword = (email) => API.post('/forgot-password', { email });
export const resetPassword = (data) => API.post('/reset-password', data);

// ========== PROFILE ==========
export const getProfile = () => API.get('/profile');
export const updateProfile = (data) => API.post('/profile', data);
export const deleteProfileField = (field) => API.delete(`/profile/${field}`);

// ========== JOBS ==========
export const getAllJobs = (params) => API.get('/jobs', { params });
export const getJobById = (id) => API.get(`/jobs/${id}`);
export const createJob = (data) => API.post('/jobs', data);
export const updateJob = (id, data) => API.put(`/jobs/${id}`, data);
export const deleteJob = (id) => API.delete(`/jobs/${id}`);
export const getCompanyJobs = () => API.get('/company/jobs');

// ========== FAVORITES ==========
export const addFavorite = (jobId) => API.post(`/favorites/${jobId}`);
export const removeFavorite = (jobId) => API.delete(`/favorites/${jobId}`);
export const getFavorites = () => API.get('/favorites');
export const checkFavorite = (jobId) => API.get(`/favorites/check/${jobId}`);

// ========== APPLICATIONS ==========
export const applyToJob = (jobId, data) => API.post(`/applications/${jobId}/apply`, data);
export const getMyApplications = () => API.get('/applications/my-applications');
export const updateApplicationStatus = (applicationId, status) => API.put(`/applications/${applicationId}/status`, { status });
export const getJobApplicants = (jobId) => API.get(`/jobs/${jobId}/applicants`);

// ========== COMMENTS ==========
export const getJobComments = (jobId) => API.get(`/jobs/${jobId}/comments`);
export const addComment = (jobId, text) => API.post(`/jobs/${jobId}/comments`, { text });
export const deleteComment = (commentId) => API.delete(`/comments/${commentId}`);

// ========== RECOMMENDATIONS ==========
export const getRecommendedJobs = () => API.get('/jobs/recommendations');

// ========== NOTIFICATIONS ==========
export const getNotifications = () => API.get('/notifications');
export const markNotificationAsRead = (id) => API.put(`/notifications/${id}/read`);

// ========== SOCIAL FEED ==========
export const createPost = (formData) => API.post('/posts', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getMyPosts = () => API.get('/posts/my-posts');
export const getFeed = () => API.get('/posts/feed');
export const getAllUsers = () => API.get('/users/all');
export const followUser = (id) => API.put(`/users/${id}/follow`);
export const unfollowUser = (id) => API.put(`/users/${id}/unfollow`);
export const likePost = (id) => API.put(`/posts/${id}/like`);
export const addPostComment = (id, text) => API.post(`/posts/${id}/comment`, { text });
export const reportPost = (id, reason) => API.post('/reports', { targetType: 'post', targetId: id, reason });
export const reportComment = (id, reason) => API.post('/reports', { targetType: 'comment', targetId: id, reason });
export const updatePost = (id, data) => API.put(`/posts/${id}`, data);
export const deletePost = (id) => API.delete(`/posts/${id}`);
export const getAdminStats = () => API.get('/admin/stats');
export const getAdminUsers = (params) => API.get('/admin/users', { params });
export const getAdminPosts = () => API.get('/admin/posts');
export const getAdminReports = () => API.get('/reports');
export const updateAdminUserStatus = (id, data) => API.patch(`/admin/users/${id}/status`, data);
export const deleteAdminUser = (id) => API.delete(`/admin/users/${id}`);
export const adminDeletePost = (id) => API.delete(`/admin/posts/${id}`);
export const adminDeleteComment = (postId, commentId) => API.delete(`/admin/posts/${postId}/comments/${commentId}`);

export const getAdminJobs = () => API.get('/admin/jobs');
export const deleteAdminJob = (id) => API.delete(`/admin/jobs/${id}`);
export const toggleAdminJobFeatured = (id) => API.patch(`/admin/jobs/${id}/featured`);
export const cleanupAdminExpiredJobs = () => API.post('/admin/jobs/cleanup');
export const sendAdminAnnouncement = (message) => API.post('/admin/announce', { message });

export default API;