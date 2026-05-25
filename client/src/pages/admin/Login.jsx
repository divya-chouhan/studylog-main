import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, setToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login({ email, password });
      setToken(data.token);
      setUser({ role: data.role });
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center text-white font-bold">S</span>
          <span className="font-serif text-2xl font-semibold text-ink">StudyLog</span>
        </Link>
        <form onSubmit={handleSubmit} className="bg-paper border border-line rounded-2xl p-7 space-y-4 shadow-sm">
          <div className="mb-5">
            <h1 className="font-serif text-2xl font-semibold text-ink">Admin Sign In</h1>
            <p className="text-muted text-sm mt-1">Manage your study publications.</p>
          </div>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>}
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Email</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="admin@studylog.com" className="w-full px-3 py-2.5 rounded-lg bg-paper border border-line text-ink placeholder-muted text-sm focus:outline-none focus:border-accent" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Password</label>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Your password" className="w-full px-3 py-2.5 rounded-lg bg-paper border border-line text-ink placeholder-muted text-sm focus:outline-none focus:border-accent" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
