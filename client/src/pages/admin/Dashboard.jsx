import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar, Pagination, Spinner, ConfirmModal } from '../../components/index';
import { getStats, adminGetPosts, adminDeletePost } from '../../services/api';
import { fmtDate, fmtNum } from '../../utils/helpers';

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [posts,   setPosts]   = useState([]);
  const [pages,   setPages]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [del,     setDel]     = useState(null);
  const [delBusy, setDelBusy] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getStats(), adminGetPosts({ page, limit: 15 })])
      .then(([s, p]) => {
        setStats(s);
        setPosts(p.posts);
        setPages(p.pages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const confirmDelete = async () => {
    setDelBusy(true);
    try {
      await adminDeletePost(del._id);
      setDel(null);
      load();
    } finally {
      setDelBusy(false);
    }
  };

  const STAT_CARDS = stats ? [
    { label: 'Total Posts',  value: fmtNum(stats.total),     color: 'text-white' },
    { label: 'Published',    value: fmtNum(stats.published), color: 'text-accent' },
    { label: 'Drafts',       value: fmtNum(stats.drafts),    color: 'text-yellow-400' },
    { label: 'Total Views',  value: fmtNum(stats.views),     color: 'text-blue-400' },
  ] : [];

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <AdminSidebar />
      <main className="flex-1 bg-slate-950 p-5 md:p-8 overflow-y-auto min-w-0">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-serif text-2xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-slate-400 text-sm mt-0.5">Manage your study posts</p>
            </div>
            <Link
              to="/admin/posts/new"
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors"
            >
              + New Post
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {STAT_CARDS.map((s) => (
              <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Posts table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-white">Recent Posts</h2>
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><Spinner /></div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-sm">No posts yet.</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-3 text-left font-medium">Title</th>
                    <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium hidden md:table-cell">Views</th>
                    <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Published</th>
                    <th className="px-6 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3">
                        <span className="text-white font-medium line-clamp-1 max-w-xs block">
                          {post.title.length > 55 ? post.title.slice(0, 55) + '...' : post.title}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-slate-400">
                        {post.category || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          post.status === 'published'
                            ? 'bg-accent/10 text-accent'
                            : 'bg-yellow-900/30 text-yellow-400'
                        }`}>
                          {post.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right hidden md:table-cell text-slate-400 font-mono text-xs">
                        {fmtNum(post.viewCount)}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                        {post.publishedAt ? fmtDate(post.publishedAt) : '-'}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/posts/edit/${post._id}`}
                            className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => setDel(post)}
                            className="px-3 py-1 text-xs bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <Pagination page={page} pages={pages} onChange={setPage} dark />
        </div>
      </main>

      {del && (
        <ConfirmModal
          title="Delete Post"
          message={`Delete "${del.title}"? This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setDel(null)}
          loading={delBusy}
        />
      )}
    </div>
  );
}
