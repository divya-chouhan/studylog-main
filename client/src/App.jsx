import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PageLoader } from './components/index';

// Public pages
import Home       from './pages/public/Home';
import AllPosts   from './pages/public/AllPosts';
import PostDetail from './pages/public/PostDetail';
import NotFound   from './pages/public/NotFound';

// Admin pages
import Login      from './pages/admin/Login';
import Dashboard  from './pages/admin/Dashboard';
import PostEditor from './pages/admin/PostEditor';
import Categories from './pages/admin/Categories';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? children : <Navigate to="/admin/login" replace />;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? <Navigate to="/admin" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/"             element={<Home />} />
          <Route path="/posts"        element={<AllPosts />} />
          <Route path="/posts/:slug"  element={<PostDetail />} />

          {/* Admin - guest only */}
          <Route path="/admin/login" element={<GuestRoute><Login /></GuestRoute>} />

          {/* Admin - protected */}
          <Route path="/admin" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/posts/new"      element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
          <Route path="/admin/posts/edit/:id" element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
          <Route path="/admin/categories"     element={<ProtectedRoute><Categories /></ProtectedRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
