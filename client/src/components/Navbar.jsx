import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur border-b border-line">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="w-7 h-7 bg-accent rounded flex items-center justify-center text-white font-bold text-sm">S</span>
          <span className="font-serif font-semibold text-lg text-ink">StudyLog</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {[['/', 'Home'], ['/posts', 'Publications']].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-accent border-b border-accent pb-1' : 'text-muted hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <Link
          to={user ? '/admin' : '/admin/login'}
          className="px-4 py-1.5 text-sm font-medium bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors"
        >
          {user ? 'Dashboard' : 'Sign In'}
        </Link>
      </div>
    </header>
  );
}
