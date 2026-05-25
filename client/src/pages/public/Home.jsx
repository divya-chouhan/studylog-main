import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PostCard from '../../components/PostCard';
import { PageLoader } from '../../components/index';
import { getPosts, getCategories } from '../../services/api';
import { fmtDate } from '../../utils/helpers';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'StudyLog | Clear study material';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Clear, structured study material across every subject.');
    getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = { limit: 7, page: 1 };
    if (activeTab) query.category = activeTab;
    getPosts(query)
      .then((data) => setPosts(data.posts))
      .finally(() => setLoading(false));
  }, [activeTab]);

  const featured = posts[0];
  const grid = posts.slice(1, 7);

  const handleSearch = (event) => {
    event.preventDefault();
    if (search.trim()) navigate(`/posts?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="public-shell flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="px-6 pt-12 pb-8">
          <div className="max-w-[1200px] mx-auto text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent mb-3">StudyLog</p>
            <h1 className="font-serif text-4xl font-semibold text-ink mb-3">Public Home Page</h1>
            <p className="text-muted text-sm mb-7">Clear, structured study material for focused learning.</p>
            <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search study posts"
                className="flex-1 px-4 py-2.5 rounded-xl bg-paper border border-line text-ink placeholder-muted text-sm focus:outline-none focus:border-accent"
              />
              <button type="submit" className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium">
                Search
              </button>
            </form>
          </div>
        </section>

        {loading ? (
          <PageLoader />
        ) : (
          <div className="max-w-[1200px] mx-auto px-6 pb-12">
            {featured && (
              <Link to={`/posts/${featured.slug}`} className="paper-panel group grid md:grid-cols-[1.1fr_1fr] overflow-hidden mb-8">
                <div className="h-60 md:h-auto min-h-[245px] bg-gradient-to-br from-accent to-[#113d35] overflow-hidden">
                  {featured.coverImageUrl ? (
                    <img src={featured.coverImageUrl} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="h-full flex items-end p-6 text-xs font-mono text-white/80">{featured.category}</div>
                  )}
                </div>
                <div className="p-8 flex flex-col justify-center">
                  <span className="text-xs text-accent bg-accent-muted px-2.5 py-1 rounded-full w-fit mb-4">Featured</span>
                  <h2 className="font-serif text-2xl font-semibold text-ink mb-3 group-hover:text-accent">{featured.title}</h2>
                  <p className="text-muted text-sm leading-relaxed mb-5 line-clamp-3">{featured.excerpt}</p>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="text-accent">{featured.category}</span>
                    <span>{fmtDate(featured.publishedAt || featured.createdAt)}</span>
                  </div>
                </div>
              </Link>
            )}

            <div className="flex flex-wrap gap-2 mb-7">
              <button onClick={() => setActiveTab('')} className={!activeTab ? 'topic-chip border-accent bg-accent-muted text-accent' : 'topic-chip'}>
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => setActiveTab(category.name === activeTab ? '' : category.name)}
                  className={activeTab === category.name ? 'topic-chip border-accent bg-accent-muted text-accent' : 'topic-chip'}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-semibold text-ink">Latest Publications</h2>
              <Link to="/posts" className="text-sm text-accent hover:underline">View all</Link>
            </div>
            {grid.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {grid.map((post, index) => <PostCard key={post._id} post={post} index={index} />)}
              </div>
            ) : !featured ? (
              <div className="text-center py-16 text-muted">No posts published yet.</div>
            ) : null}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
