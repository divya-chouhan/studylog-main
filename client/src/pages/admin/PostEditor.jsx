import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { AdminSidebar, Spinner } from '../../components/index';
import { adminGetPost, adminCreatePost, adminUpdatePost, getCategories } from '../../services/api';
import { slugify, buildExcerpt } from '../../utils/helpers';

const BlockEmbed = ReactQuill.Quill.import('blots/block/embed');
class DividerBlot extends BlockEmbed {}
DividerBlot.blotName = 'divider';
DividerBlot.tagName = 'hr';
ReactQuill.Quill.register(DividerBlot);

const MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ['bold', 'italic', 'underline', 'code'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link', 'image'],
    ['clean'],
  ],
};
const FORMATS = ['header','bold','italic','underline','code','list','bullet','blockquote','code-block','link','image','divider'];

const EMPTY = {
  title: '', slug: '', body: '', excerpt: '',
  coverImageUrl: '', category: '', tags: '', status: 'draft',
};

export default function PostEditor() {
  const { id }  = useParams();
  const isEdit  = Boolean(id);
  const navigate = useNavigate();

  const [form,       setForm]       = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(isEdit);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState('');
  const [coverImageError, setCoverImageError] = useState(false);
  const slugEdited = useRef(false);
  const editorRef = useRef(null);

  useEffect(() => {
    getCategories().then(setCategories);
    if (isEdit) {
      adminGetPost(id)
        .then((p) => {
          setCoverImageError(false);
          setForm({
            title:         p.title,
            slug:          p.slug,
            body:          p.body,
            excerpt:       p.excerpt,
            coverImageUrl: p.coverImageUrl || '',
            category:      p.category || '',
            tags:          (p.tags || []).join(', '),
            status:        p.status,
          });
          slugEdited.current = true;
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const onTitleChange = (val) => {
    set('title', val);
    if (!slugEdited.current) set('slug', slugify(val));
  };

  const onBodyChange = (val) => {
    set('body', val);
    if (!form.excerpt) set('excerpt', buildExcerpt(val));
  };

  const save = async (status) => {
    if (!form.title.trim()) { setError('Title is required.'); return; }
    if (!form.category) { setError('Category is required.'); return; }
    if (form.coverImageUrl && !/^https?:\/\/\S+$/i.test(form.coverImageUrl.trim())) {
      setError('Cover Image URL must be a valid http(s) image URL.');
      return;
    }
    if (form.coverImageUrl && coverImageError) {
      setError('Cover image could not load. Use a direct image URL, for example an images.unsplash.com link.');
      return;
    }
    setSaving(true); setError('');
    const payload = {
      ...form,
      status,
      coverImageUrl: form.coverImageUrl.trim(),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (isEdit) {
        await adminUpdatePost(id, payload);
      } else {
        await adminCreatePost(payload);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const insertDivider = () => {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    const index = editor.getSelection(true)?.index ?? editor.getLength() - 1;
    editor.insertEmbed(index, 'divider', true, 'user');
    editor.setSelection(index + 1, 0, 'silent');
  };

  if (loading) return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <AdminSidebar dark={false} />
      <div className="flex-1 flex items-center justify-center bg-paper">
        <Spinner size="lg" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <AdminSidebar dark={false} />
      <main className="flex-1 bg-paper overflow-y-auto">
        <div className="max-w-6xl mx-auto p-5 md:p-8">
          <h1 className="font-serif text-2xl font-semibold text-ink mb-6">
            {isEdit ? 'Edit Post' : 'Create Post Workspace'}
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Editor area */}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted mb-4 font-medium uppercase tracking-wider">Rich Text Editor</p>
              <ReactQuill
                ref={editorRef}
                value={form.body}
                onChange={onBodyChange}
                modules={MODULES}
                formats={FORMATS}
                placeholder="Start writing your study post..."
                className="mb-6"
              />
              <button type="button" onClick={insertDivider} className="editor-divider-button">
                Insert horizontal divider
              </button>
            </div>

            {/* Settings panel */}
            <aside className="w-full xl:w-72 shrink-0 space-y-5">
              <div className="bg-panel border border-line rounded-xl p-5">
                <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">Settings</p>

                {/* Title */}
                <div className="mb-4">
                  <label className="text-xs text-muted mb-1 block">Title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    maxLength={200}
                    placeholder="Post title"
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent placeholder-muted"
                  />
                </div>

                {/* Slug */}
                <div className="mb-4">
                  <label className="text-xs text-muted mb-1 block">Slug</label>
                  <input
                    value={form.slug}
                    onChange={(e) => { slugEdited.current = true; set('slug', e.target.value); }}
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent placeholder-muted font-mono"
                  />
                </div>

                {/* Category */}
                <div className="mb-4">
                  <label className="text-xs text-muted mb-1 block">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => set('category', e.target.value)}
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Cover Image */}
                <div className="mb-4">
                  <label className="text-xs text-muted mb-1 block">Cover Image URL</label>
                  <input
                    value={form.coverImageUrl}
                    onChange={(e) => {
                      set('coverImageUrl', e.target.value);
                      setCoverImageError(false);
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent placeholder-muted"
                  />
                  {form.coverImageUrl && !coverImageError && (
                    <img
                      src={form.coverImageUrl}
                      alt="Cover preview"
                      className="mt-2 rounded-lg w-full h-24 object-cover"
                      onLoad={() => setCoverImageError(false)}
                      onError={() => setCoverImageError(true)}
                    />
                  )}
                  {coverImageError && (
                    <p className="text-xs text-red-700 mt-2">
                      Image could not load. Paste a direct image URL, not the photo page URL.
                    </p>
                  )}
                  <p className="text-xs text-muted mt-2">
                    For Unsplash, use an <code>images.unsplash.com</code> URL instead of an <code>unsplash.com/photos</code> page.
                  </p>
                </div>

                {/* Tags */}
                <div className="mb-4">
                  <label className="text-xs text-muted mb-1 block">Tags</label>
                  <input
                    value={form.tags}
                    onChange={(e) => set('tags', e.target.value)}
                    placeholder="algebra, class 10, equations"
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent placeholder-muted"
                  />
                  <p className="text-xs text-muted mt-1">Comma-separated</p>
                </div>

                {/* Excerpt */}
                <div className="mb-5">
                  <label className="text-xs text-muted mb-1 block">Excerpt</label>
                  <textarea
                    value={form.excerpt}
                    onChange={(e) => set('excerpt', e.target.value)}
                    rows={3}
                    placeholder="Short summary (auto-generated if blank)"
                    className="w-full px-3 py-2 bg-paper border border-line text-ink text-sm rounded-lg focus:outline-none focus:border-accent placeholder-muted resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  <button
                    onClick={() => save('published')}
                    disabled={saving}
                    className="w-full py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : isEdit ? 'Save & Publish' : 'Create Post'}
                  </button>
                  <button
                    onClick={() => save('draft')}
                    disabled={saving}
                    className="w-full py-2.5 bg-paper border border-line hover:border-accent/40 text-muted rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
                  >
                    Save as Draft
                  </button>
                </div>

                {/* Status indicator */}
                {isEdit && (
                  <div className="mt-3 pt-3 border-t border-line">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${
                      form.status === 'published'
                        ? 'bg-accent/10 text-accent'
                        : 'bg-slate-100 text-muted'
                    }`}>
                      Current: {form.status}
                    </span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
