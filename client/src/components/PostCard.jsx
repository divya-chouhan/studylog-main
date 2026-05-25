import { Link } from 'react-router-dom';
import { fmtDate } from '../utils/helpers';

const PLACEHOLDERS = [
  'from-emerald-900 to-slate-900',
  'from-teal-900 to-slate-900',
  'from-cyan-900 to-slate-900',
  'from-violet-900 to-slate-900',
  'from-indigo-900 to-slate-900',
];

export default function PostCard({ post, index = 0 }) {
  const grad = PLACEHOLDERS[index % PLACEHOLDERS.length];

  return (
    <article className="group publication-card overflow-hidden">
      {/* Cover */}
      <Link to={`/posts/${post.slug}`} className="block h-44 overflow-hidden">
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${grad} flex items-end p-4`}>
            <span className="text-xs font-mono text-white/80">{post.category || 'Study'}</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-5">
        {post.category && (
          <span className="inline-block text-xs font-medium text-accent bg-accent-muted px-2.5 py-0.5 rounded-full mb-2">
            {post.category}
          </span>
        )}
        <Link to={`/posts/${post.slug}`}>
          <h3 className="font-serif font-semibold text-ink text-base leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors">
            {post.title}
          </h3>
          <p className="text-sm text-muted line-clamp-2 mb-4">{post.excerpt}</p>
        </Link>

        <div className="flex items-center justify-between text-xs text-muted">
          <span>{fmtDate(post.publishedAt || post.createdAt)}</span>
        </div>

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {post.tags.slice(0, 3).map((t) => (
              <Link key={t} to={`/posts?tag=${encodeURIComponent(t)}`} className="topic-chip text-xs">
                {t}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
