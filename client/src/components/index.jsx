import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Pagination({ page, pages, onChange, dark = false }) {
  if (pages <= 1) return null;
  const buttonClass = dark
    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
    : 'bg-paper border border-line text-muted hover:text-accent hover:border-accent/40';

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className={`px-4 py-2 text-sm rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${buttonClass}`}>
        Previous
      </button>
      <span className={dark ? 'text-sm text-slate-400 px-3' : 'text-sm text-muted px-3'}>
        {page} / {pages}
      </span>
      <button onClick={() => onChange(page + 1)} disabled={page >= pages} className={`px-4 py-2 text-sm rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${buttonClass}`}>
        Next
      </button>
    </div>
  );
}

export function Spinner({ size = 'md', dark = false }) {
  const dimension = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  return <div className={`${dimension} border-2 ${dark ? 'border-slate-700' : 'border-line'} border-t-accent rounded-full animate-spin`} />;
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Spinner size="lg" />
    </div>
  );
}

export function ConfirmModal({ title, message, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm">
      <div className="bg-paper border border-line rounded-xl p-6 max-w-sm w-full shadow-2xl">
        <h3 className="text-lg font-semibold text-ink mb-2">{title}</h3>
        <p className="text-sm text-muted mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} disabled={loading} className="px-4 py-2 text-sm rounded-lg border border-line text-muted hover:text-ink">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} className="px-4 py-2 text-sm rounded-lg bg-red-700 hover:bg-red-800 text-white disabled:opacity-60">
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'D' },
  { to: '/admin/posts/new', label: 'New Post', icon: '+' },
  { to: '/admin/categories', label: 'Categories', icon: 'C' },
];

export function AdminSidebar({ dark = true }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const shell = dark
    ? 'bg-slate-900 border-slate-800 text-slate-400'
    : 'bg-paper border-line text-muted';
  const divider = dark ? 'border-slate-800' : 'border-line';
  const logo = dark ? 'text-white' : 'text-ink';

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <header className={`md:hidden w-full h-14 px-4 border-b flex items-center justify-between ${shell} ${divider}`}>
        <Link to="/admin" className={`font-serif font-semibold ${logo}`}>StudyLog</Link>
        <nav className="flex items-center gap-4 text-xs">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/posts/new">Write</Link>
          <Link to="/admin/categories">Subjects</Link>
          <button onClick={signOut}>Sign Out</button>
        </nav>
      </header>
      <aside className={`hidden md:flex w-56 shrink-0 border-r min-h-screen flex-col ${shell}`}>
      <Link to="/admin" className={`flex items-center gap-2 px-5 py-5 border-b ${divider}`}>
        <span className="w-7 h-7 bg-accent rounded flex items-center justify-center text-white font-bold text-sm">S</span>
        <span className={`font-serif font-semibold ${logo}`}>StudyLog</span>
      </Link>
      <nav className="flex-1 py-4">
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) => `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-accent/10 text-accent border-r-2 border-accent'
                : dark ? 'hover:text-white hover:bg-slate-800' : 'hover:text-ink hover:bg-panel'
            }`}
          >
            <span className="text-xs w-5 text-center">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className={`px-4 py-4 border-t space-y-2 ${divider}`}>
        <Link to="/" className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${dark ? 'hover:text-white hover:bg-slate-800' : 'hover:text-ink hover:bg-panel'}`}>
          View Blog
        </Link>
        <button onClick={signOut} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${dark ? 'hover:text-red-400 hover:bg-slate-800' : 'hover:text-red-700 hover:bg-panel'}`}>
          Sign Out
        </button>
      </div>
      </aside>
    </>
  );
}
