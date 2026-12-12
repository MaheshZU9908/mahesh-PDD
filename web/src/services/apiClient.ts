import axios, { AxiosError } from 'axios';

const CUSTOM_API_URL_KEY = 'pathoai_custom_api_url';

export const normalizeApiUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return /\/api(\/|$)/i.test(withScheme) ? withScheme : `${withScheme}/api`;
};

export const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    if ((window as any).AndroidBridge?.getBackendUrl) {
      return (window as any).AndroidBridge.getBackendUrl();
    }
    const savedOverride = localStorage.getItem(CUSTOM_API_URL_KEY);
    if (savedOverride) {
      return savedOverride;
    }
    if (window.location) {
      const host = window.location.hostname;
      if (host && host !== 'localhost' && host !== '127.0.0.1' && window.location.protocol !== 'file:') {
        return `${window.location.protocol}//${host}:5000/api`;
      }
    }
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
};

export const setApiBaseUrl = (rawUrl: string): string => {
  const normalized = normalizeApiUrl(rawUrl);
  if (!normalized) {
    localStorage.removeItem(CUSTOM_API_URL_KEY);
    const defaultUrl = getApiBaseUrl();
    apiClient.defaults.baseURL = defaultUrl;
    return defaultUrl;
  }
  localStorage.setItem(CUSTOM_API_URL_KEY, normalized);
  if (typeof window !== 'undefined' && (window as any).AndroidBridge?.setBackendUrl) {
    (window as any).AndroidBridge.setBackendUrl(normalized);
  }
  apiClient.defaults.baseURL = normalized;
  return normalized;
};

const API_BASE_URL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: typeof window !== 'undefined' ? window.location.protocol !== 'file:' && !(window as any).AndroidBridge : true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach token
apiClient.interceptors.request.use(
  config => {
    const token = localStorage.getItem('clinical_ai_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor: extract error message
apiClient.interceptors.response.use(
  response => response,
  (error: AxiosError<any>) => {
    let errorMessage = 'An unexpected network error occurred.';
    let errorCode = 'NETWORK_ERROR';

    if (error.response) {
      errorMessage = error.response.data?.message || `Server returned error status ${error.response.status}`;
      errorCode = error.response.data?.code || `HTTP_${error.response.status}`;

      if (error.response.status === 401 && !window.location.href.includes('login')) {
        localStorage.removeItem('clinical_ai_token');
      }
    } else if (error.request) {
      errorMessage = `Unable to connect to the backend server (${apiClient.defaults.baseURL}). Please verify the server URL and that the backend is running.`;
      errorCode = 'SERVER_UNREACHABLE';
    }

    const enhancedError = new Error(errorMessage) as any;
    enhancedError.code = errorCode;
    enhancedError.status = error.response?.status;
    enhancedError.response = error.response;
    return Promise.reject(enhancedError);
  }
);
