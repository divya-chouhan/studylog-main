import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-panel border-t border-line mt-20">
      <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-serif font-semibold text-ink">StudyLog</p>
          <p className="text-sm text-muted mt-1">Clear, structured study material. Always free.</p>
        </div>
        <nav className="flex gap-6 text-sm text-muted">
          <Link to="/" className="hover:text-accent transition-colors">Home</Link>
          <Link to="/posts" className="hover:text-accent transition-colors">All Posts</Link>
          <Link to="/posts#subjects" className="hover:text-accent transition-colors">Subjects</Link>
        </nav>
        <p className="text-xs text-muted">&copy; {new Date().getFullYear()} StudyLog</p>
      </div>
    </footer>
  );
}
