import axios from 'axios';
import { toast } from 'sonner';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      toast.error('Session expired. Please log in again.');
      window.location.href = '/login';
    } else if (!error.response) {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

// Classes
export const fetchClasses = () => API.get('/classes');
export const createClass = (name) => API.post('/classes', { name });
export const updateClass = (id, data) => API.put(`/classes/${id}`, data);
export const deleteClass = (id) => API.delete(`/classes/${id}`);

// Students
export const fetchStudents = (classId, search = '') =>
  API.get('/students', { params: { classId, search } });
export const createStudent = (data) => API.post('/students', data);
export const bulkCreateStudents = (data) => API.post('/students/bulk', data);
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);
export const fetchStudentProfile = (id) => API.get(`/students/${id}/profile`);

// Toy Types
export const fetchToyTypes = () => API.get('/toy-types');
export const createToyType = (data) => API.post('/toy-types', data);
export const updateToyType = (id, data) => API.put(`/toy-types/${id}`, data);
export const deleteToyType = (id) => API.delete(`/toy-types/${id}`);

// Sessions
export const fetchSession = (classId, date) =>
  API.get('/sessions', { params: { classId, date } });
export const fetchAllSessions = (classId) =>
  API.get('/sessions/all', { params: { classId } });
export const createSession = (data) => API.post('/sessions', data);
export const deleteSession = (id) => API.delete(`/sessions/${id}`);
export const fetchSessionsByMonth = (classId, year, month) =>
  API.get('/sessions/calendar', { params: { classId, year, month } });

// Assignments
export const fetchAssignments = (sessionId, status = '') =>
  API.get('/assignments', { params: { sessionId, status } });
export const createAssignment = (data) => API.post('/assignments', data);
export const markReturned = (id) => API.put(`/assignments/${id}/return`);
export const deleteAssignment = (id) => API.delete(`/assignments/${id}`);
export const fetchOverdue = () => API.get('/assignments/overdue');
export const fetchReport = () => API.get('/assignments/report');
export const fetchSessionSummary = (sessionId) =>
  API.get('/assignments/summary', { params: { sessionId } });

// Memories
export const fetchMemories = (sessionId) =>
  API.get('/memories', { params: { sessionId } });
export const fetchAllMemories = (filters) =>
  API.get('/memories/all', { params: filters });
export const createMemory = (data) => API.post('/memories', data);
export const deleteMemory = (id) => API.delete(`/memories/${id}`);

// Auth
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const registerViewer = (data) => API.post('/auth/register-viewer', data);
export const verifyEmail = (data) => API.post('/auth/verify-email', data);
export const requestAdmin = (data) => API.post('/auth/request-admin', data);
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const resetPassword = (data) => API.post('/auth/reset-password', data);
export const fetchAdminRequests = () => API.get('/auth/admin-requests');
export const approveAdminRequest = (id) =>
  API.put(`/auth/admin-requests/${id}/approve`);
export const rejectAdminRequest = (id) =>
  API.put(`/auth/admin-requests/${id}/reject`);

// Volunteer requests
export const registerVolunteer = (data) => API.post('/auth/register-volunteer', data);
export const fetchVolunteerRequests = () => API.get('/auth/volunteer-requests');
export const approveVolunteerRequest = (id) =>
  API.put(`/auth/volunteer-requests/${id}/approve`);
export const rejectVolunteerRequest = (id) =>
  API.put(`/auth/volunteer-requests/${id}/reject`);

// Users
export const fetchProfile = () => API.get('/users/me');
export const updateProfile = (data) => API.put('/users/me', data);
export const fetchUser = (id) => API.get(`/users/${id}`);
export const fetchUsers = (params) => API.get('/users', { params });
export const createUser = (data) => API.post('/users', data);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const deleteUser = (id) => API.delete(`/users/${id}`);

// Feedback
export const fetchFeedback = (params) => API.get('/feedback', { params });
export const createFeedback = (data) => API.post('/feedback', data);
export const toggleFeedbackVisibility = (id) => API.patch(`/feedback/${id}/visibility`);
export const toggleFeedbackLike = (id) => API.post(`/feedback/${id}/like`);
export const deleteFeedback = (id) => API.delete(`/feedback/${id}`);

// Memories
export const toggleMemoryLike = (id) => API.post(`/memories/${id}/like`);

// Cloudinary direct upload (client-side, bypasses Vercel payload limit)
export function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  return axios.post(
    `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
    formData
  );
}

// Analytics
export const fetchDashboardAnalytics = () => API.get('/analytics/dashboard');

// Audit
export const fetchAuditLogs = (params) => API.get('/audit', { params });

export default API;