import axios from 'axios';

const api = axios.create({
  baseURL: '/',
  headers: { 'Content-Type': 'application/json' }
});

const externalApi = axios.create({
  baseURL: 'https://t4e-testserver.onrender.com/api',
  headers: { 'Content-Type': 'application/json' }
});

const externalApiCredentials = {
  studentId: 'E0223002',
  password: '250202',
  set: 'setA'
};

const externalDatasetEndpoint = '/private/dataset';

export const getToken = async (studentId, password, set) => {
  const response = await externalApi.post('/public/token', {
    studentId,
    password,
    set
  });
  return response.data;
};

export const getDataset = async (token, dataUrl) => {
  const requestUrl = typeof dataUrl === 'string' && dataUrl.startsWith('http')
    ? dataUrl
    : `${externalApi.defaults.baseURL}${dataUrl}`;

  const response = await axios.get(requestUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const fetchExternalDataset = async () => {
  const tokenResponse = await externalApi.post('/public/token', externalApiCredentials);
  const token = tokenResponse.data.token || tokenResponse.data.accessToken;
  if (!token) {
    throw new Error('External API authentication failed: no token returned');
  }

  const actualDataUrl = tokenResponse.data.dataUrl || tokenResponse.data.dataEndpoint || externalDatasetEndpoint;
  const response = await externalApi.get(actualDataUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data;
};

export const fetchExternalDatasetAndSync = async () => {
  const dataset = await fetchExternalDataset();
  return api.post('/sync', dataset);
};

export const fetchRemoteDatasetAndSync = () => api.post('/sync/fetch');

// Attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Health
export const getHealth = () => api.get('/health');

// Sync
export const syncData = (data) => api.post('/sync', data);

// Students
export const getStudents = (params) => api.get('/students', { params });
export const getStudent = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Companies
export const getCompanies = (params) => api.get('/companies', { params });
export const getCompany = (id) => api.get(`/companies/${id}`);
export const createCompany = (data) => api.post('/companies', data);
export const updateCompany = (id, data) => api.put(`/companies/${id}`, data);
export const deleteCompany = (id) => api.delete(`/companies/${id}`);

// Drives
export const getDrives = (params) => api.get('/drives', { params });
export const getDrive = (id) => api.get(`/drives/${id}`);
export const createDrive = (data) => api.post('/drives', data);
export const updateDrive = (id, data) => api.put(`/drives/${id}`, data);
export const deleteDrive = (id) => api.delete(`/drives/${id}`);

// Applications
export const getApplications = (params) => api.get('/applications', { params });
export const getApplication = (id) => api.get(`/applications/${id}`);
export const createApplication = (data) => api.post('/applications', data);
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);

// Interviews
export const getInterviews = (params) => api.get('/interviews', { params });
export const getInterview = (id) => api.get(`/interviews/${id}`);
export const scheduleInterview = (data) => api.post('/interviews', data);
export const updateInterviewResult = (id, data) => api.patch(`/interviews/${id}`, data);

// Analytics
export const getPlacementAnalytics = () => api.get('/analytics/placement');
export const getDepartmentAnalytics = () => api.get('/analytics/departments');
export const getCompanyAnalytics = () => api.get('/analytics/companies');

export default api;
