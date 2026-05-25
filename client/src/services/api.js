const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const BASE = `${API_ORIGIN}/api`;
const TOKEN_KEY = 'studylog_admin_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const req = async (url, options = {}) => {
  const token = getToken();
  const res = await fetch(BASE + url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  const data = await res.json();
  if (res.status === 401) clearToken();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// Auth
export const login    = (body) => req('/auth/login',  { method: 'POST', body: JSON.stringify(body) });
export const logout   = ()     => {
  clearToken();
  return Promise.resolve({ message: 'Logged out.' });
};
export const getMe    = ()     => req('/auth/me');

// Public posts
export const getPosts       = (params = {}) => req('/posts?' + new URLSearchParams(params));
export const getPostBySlug  = (slug)        => req(`/posts/${slug}`);
export const incrementView  = (slug)        => req(`/posts/${slug}/view`, { method: 'POST' });

// Public categories
export const getCategories = () => req('/categories');

// Admin stats
export const getStats       = ()  => req('/admin/stats');
export const getRecentPosts = ()  => req('/admin/recent-posts');

// Admin posts
export const adminGetPosts   = (params = {}) => req('/admin/posts?' + new URLSearchParams(params));
export const adminGetPost    = (id)          => req(`/admin/posts/${id}`);
export const adminCreatePost = (body)        => req('/admin/posts',    { method: 'POST',   body: JSON.stringify(body) });
export const adminUpdatePost = (id, body)    => req(`/admin/posts/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const adminDeletePost = (id)          => req(`/admin/posts/${id}`, { method: 'DELETE' });

// Admin categories
export const adminCreateCategory = (body)    => req('/admin/categories',      { method: 'POST',   body: JSON.stringify(body) });
export const adminUpdateCategory = (id,body) => req(`/admin/categories/${id}`, { method: 'PUT',   body: JSON.stringify(body) });
export const adminDeleteCategory = (id)      => req(`/admin/categories/${id}`, { method: 'DELETE' });
