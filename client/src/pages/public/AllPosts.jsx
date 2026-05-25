import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PostCard from '../../components/PostCard';
import { Pagination, PageLoader } from '../../components/index';
import { getPosts, getCategories } from '../../services/api';

export default function AllPosts() {
  const [params, setParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');

  const category = params.get('category') || '';
  const tag = params.get('tag') || '';
  const searchQuery = params.get('search') || '';
  const page = Number(params.get('page') || 1);

  const load = useCallback(() => {
    setLoading(true);
    const query = { page, limit: 9 };
    if (category) query.category = category;
    if (tag) query.tag = tag;
    if (searchQuery) query.search = searchQuery;
    getPosts(query)
      .then((data) => {
        setPosts(data.posts);
        setTotal(data.total);
        setPages(data.pages || 1);
      })
      .finally(() => setLoading(false));
  }, [page, category, tag, searchQuery]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    document.title = 'All Publications | StudyLog';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Browse and filter StudyLog study publications.');
    getCategories().then(setCategories);
  }, []);
  useEffect(() => { setSearch(searchQuery); }, [searchQuery]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    updateFilter('search', search.trim());
  };

  const clearAll = () => {
    setSearch('');
    setParams({});
  };

  return (
    <div className="public-shell flex flex-col">
      <Navbar />
      <main className="flex-1">
        <header className="px-6 pt-12 pb-8">
          <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="font-serif text-4xl font-semibold text-ink mb-2">All Publications</h1>
              <p className="text-muted text-sm">Browse study notes by subject, tag, or keyword.</p>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-96">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search publications"
                className="flex-1 px-4 py-2.5 rounded-xl bg-paper border border-line text-ink placeholder-muted text-sm focus:outline-none focus:border-accent"
              />
              <button type="submit" className="bg-accent hover:bg-accent-hover text-white rounded-xl px-4 text-sm">
                Search
              </button>
            </form>
          </div>
        </header>

        <div className="max-w-[1200px] mx-auto px-6 pb-12 flex gap-8">
          <aside id="subjects" className="w-52 shrink-0 hidden md:block">
            <p className="text-xs uppercase tracking-widest text-muted mb-4">Subjects</p>
            <nav className="space-y-1">
              <button onClick={clearAll} className={!category ? 'block w-full text-left text-sm px-3 py-2 rounded-lg text-accent bg-accent-muted' : 'block w-full text-left text-sm px-3 py-2 rounded-lg text-muted hover:bg-panel'}>
                All
              </button>
              {categories.map((item) => (
                <button
                  key={item._id}
                  onClick={() => updateFilter('category', category === item.slug ? '' : item.slug)}
                  className={category === item.slug ? 'block w-full text-left text-sm px-3 py-2 rounded-lg text-accent bg-accent-muted' : 'block w-full text-left text-sm px-3 py-2 rounded-lg text-muted hover:bg-panel'}
                >
                  {item.name}
                </button>
              ))}
            </nav>
          </aside>

          <section className="flex-1 min-w-0">
            <div id="subjects-mobile" className="flex md:hidden gap-2 overflow-x-auto pb-4 mb-3">
              <button onClick={clearAll} className={!category ? 'topic-chip shrink-0 text-accent border-accent' : 'topic-chip shrink-0'}>All</button>
              {categories.map((item) => (
                <button key={item._id} onClick={() => updateFilter('category', category === item.slug ? '' : item.slug)} className={category === item.slug ? 'topic-chip shrink-0 text-accent border-accent' : 'topic-chip shrink-0'}>
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {category && (
                <button onClick={() => updateFilter('category', '')} className="topic-chip text-xs text-accent">
                  {category} x
                </button>
              )}
              {tag && (
                <button onClick={() => updateFilter('tag', '')} className="topic-chip text-xs text-accent">
                  #{tag} x
                </button>
              )}
              {searchQuery && (
                <button onClick={() => updateFilter('search', '')} className="topic-chip text-xs text-accent">
                  &quot;{searchQuery}&quot; x
                </button>
              )}
              <span className="text-xs text-muted ml-auto">{total} publication{total === 1 ? '' : 's'}</span>
            </div>

            {loading ? (
              <PageLoader />
            ) : posts.length === 0 ? (
              <div className="paper-panel text-center py-20 text-muted">
                <p className="text-lg mb-3">
                  {searchQuery ? `No results found for "${searchQuery}".` : 'No posts found.'}
                </p>
                <button onClick={clearAll} className="text-accent text-sm hover:underline">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {posts.map((post, index) => <PostCard key={post._id} post={post} index={index} />)}
              </div>
            )}
            <Pagination
              page={page}
              pages={pages}
              onChange={(nextPage) => {
                const next = new URLSearchParams(params);
                next.set('page', nextPage);
                setParams(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
