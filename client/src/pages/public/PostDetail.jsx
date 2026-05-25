import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import NotFound from './NotFound';
import { PageLoader } from '../../components/index';
import { getPostBySlug, incrementView } from '../../services/api';
import { fmtDate, slugify } from '../../utils/helpers';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [prev, setPrev] = useState(null);
  const [next, setNext] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setPost(null);
    setPrev(null);
    setNext(null);
    setError(false);

    getPostBySlug(slug)
      .then((data) => {
        setPost(data);
        setPrev(data.previousPost);
        setNext(data.nextPost);
        document.title = `${data.title} | StudyLog`;
        const meta = document.querySelector('meta[name="description"]') || document.createElement('meta');
        meta.name = 'description';
        meta.content = data.excerpt || data.title;
        if (!meta.parentNode) document.head.appendChild(meta);
        incrementView(slug).catch(() => {});
      })
      .catch(() => setError(true));
  }, [slug]);

  const share = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (error) return <NotFound />;
  if (!post) return <div className="public-shell"><Navbar /><PageLoader /></div>;

  const cleanBody = DOMPurify.sanitize(post.body);
  const categorySlug = slugify(post.category || '');

  return (
    <div className="public-shell flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-[1200px] mx-auto px-6 py-10 grid lg:grid-cols-[1fr_220px] gap-12">
          <article className="min-w-0 max-w-3xl">
            {post.coverImageUrl && (
              <img src={post.coverImageUrl} alt={post.title} className="w-full h-72 object-cover rounded-xl mb-8 border border-line" />
            )}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              {post.category && (
                <Link to={`/posts?category=${encodeURIComponent(categorySlug)}`} className="topic-chip text-xs text-accent">
                  {post.category}
                </Link>
              )}
              <span className="text-xs text-muted">{fmtDate(post.publishedAt || post.createdAt)}</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-ink mb-4 leading-tight">{post.title}</h1>
            {post.excerpt && <p className="text-muted text-lg leading-relaxed mb-9">{post.excerpt}</p>}

            <div className="post-body" dangerouslySetInnerHTML={{ __html: cleanBody }} />

            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-line">
                {post.tags.map((tag) => (
                  <Link key={tag} to={`/posts?tag=${encodeURIComponent(tag)}`} className="topic-chip text-xs">
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <button onClick={share} className="mt-7 px-4 py-2 text-sm border border-line hover:border-accent/40 text-muted hover:text-accent rounded-lg transition-colors">
              {copied ? 'Copied!' : 'Share link'}
            </button>

            {(prev || next) && (
              <div className="grid sm:grid-cols-2 gap-4 mt-12 pt-8 border-t border-line">
                {prev && (
                  <Link to={`/posts/${prev.slug}`} className="paper-panel p-4 hover:border-accent/40">
                    <p className="text-xs text-muted mb-1">Previous</p>
                    <p className="text-sm font-medium text-ink line-clamp-2">{prev.title}</p>
                  </Link>
                )}
                {next && (
                  <Link to={`/posts/${next.slug}`} className="paper-panel p-4 hover:border-accent/40 sm:text-right">
                    <p className="text-xs text-muted mb-1">Next</p>
                    <p className="text-sm font-medium text-ink line-clamp-2">{next.title}</p>
                  </Link>
                )}
              </div>
            )}
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">Navigation</p>
              <nav className="space-y-2 text-sm mb-8">
                <Link to="/" className="block text-muted hover:text-accent">Home</Link>
                <Link to="/posts" className="block text-muted hover:text-accent">Publications</Link>
                {post.category && <Link to={`/posts?category=${encodeURIComponent(categorySlug)}`} className="block text-accent">{post.category}</Link>}
              </nav>
              {post.tags?.length > 0 && (
                <>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <Link key={tag} to={`/posts?tag=${encodeURIComponent(tag)}`} className="topic-chip text-xs">{tag}</Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
