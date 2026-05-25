import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function NotFound() {
  useEffect(() => { document.title = 'Page Not Found | StudyLog'; }, []);

  return (
    <div className="public-shell flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-mono text-7xl font-bold text-accent/20 mb-4">404</p>
          <h1 className="font-serif text-3xl text-ink mb-2">Page Not Found</h1>
          <p className="text-muted text-sm mb-8">This page does not exist or has been removed.</p>
          <Link to="/" className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
