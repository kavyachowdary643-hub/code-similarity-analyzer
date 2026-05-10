// API client for communicating with backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export const apiCall = async <T,>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  try {
    const token = localStorage.getItem('authToken');
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      return { error: error.error || 'API request failed' };
    }

    const data = await response.json();
    return { data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

// Auth API
export const authAPI = {
  register: (email: string, username: string, password: string) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password }),
    }),

  login: (email: string, password: string) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },
};

// Analysis API
export const analysisAPI = {
  save: (code1: string, code2: string, similarity: number, details: object) =>
    apiCall('/analysis/save', {
      method: 'POST',
      body: JSON.stringify({ code1, code2, similarity, details }),
    }),

  getHistory: () => apiCall('/analysis/history'),

  getById: (id: string) => apiCall(`/analysis/${id}`),

  delete: (id: string) =>
    apiCall(`/analysis/${id}`, { method: 'DELETE' }),
};
