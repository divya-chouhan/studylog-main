import { useEffect, useState } from 'react';
import { AdminSidebar, Spinner, ConfirmModal } from '../../components/index';
import { getCategories, adminCreateCategory, adminUpdateCategory, adminDeleteCategory } from '../../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    getCategories().then(setCategories).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addCategory = async (event) => {
    event.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    setError('');
    try {
      await adminCreateCategory({ name: newName.trim() });
      setNewName('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    setError('');
    try {
      await adminUpdateCategory(id, { name: editName.trim() });
      setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminDeleteCategory(deleting._id);
      setDeleting(null);
      load();
    } catch (err) {
      setError(err.message);
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <AdminSidebar dark={false} />
      <main className="flex-1 bg-paper p-5 md:p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-ink">Subject Portals</h1>
              <p className="text-muted text-sm mt-1">Organise posts into your subject categories.</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-5 flex justify-between">
              <span>{error}</span>
              <button onClick={() => setError('')}>x</button>
            </div>
          )}

          <form onSubmit={addCategory} className="flex gap-3 mb-6">
            <input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="New subject name"
              className="flex-1 px-4 py-2.5 bg-paper border border-line text-ink text-sm rounded-xl focus:outline-none focus:border-accent placeholder-muted"
            />
            <button type="submit" disabled={adding} className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium disabled:opacity-60">
              {adding ? 'Adding...' : '+ Add Subject'}
            </button>
          </form>

          <div className="bg-paper border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-line grid grid-cols-[1fr_auto_125px] gap-4">
              <span className="text-xs text-muted font-medium uppercase tracking-wider">Subject</span>
              <span className="text-xs text-muted font-medium uppercase tracking-wider">Posts</span>
              <span className="text-xs text-muted font-medium uppercase tracking-wider text-right">Actions</span>
            </div>
            {loading ? (
              <div className="flex justify-center py-12"><Spinner /></div>
            ) : categories.length === 0 ? (
              <div className="text-center py-12 text-muted text-sm">No categories yet.</div>
            ) : (
              <ul>
                {categories.map((category, index) => (
                  <li key={category._id} className={`grid grid-cols-[1fr_auto_125px] items-center gap-4 px-5 py-4 ${index < categories.length - 1 ? 'border-b border-line' : ''}`}>
                    {editId === category._id ? (
                      <input
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') saveEdit(category._id);
                          if (event.key === 'Escape') setEditId(null);
                        }}
                        className="px-3 py-1.5 bg-paper border border-accent text-ink text-sm rounded-lg focus:outline-none"
                        autoFocus
                      />
                    ) : (
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-accent-muted text-accent flex items-center justify-center text-xs font-bold">
                          {category.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-ink">{category.name}</p>
                          <p className="text-xs text-muted font-mono">{category.slug}</p>
                        </div>
                      </div>
                    )}
                    <span className="text-sm text-muted text-center">{category.publishedPostCount}</span>
                    <div className="flex justify-end gap-2">
                      {editId === category._id ? (
                        <>
                          <button onClick={() => saveEdit(category._id)} className="text-xs text-accent">Save</button>
                          <button onClick={() => setEditId(null)} className="text-xs text-muted">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => { setEditId(category._id); setEditName(category.name); }} className="text-xs px-2 py-1 border border-line rounded text-muted hover:text-accent">Edit</button>
                          <button onClick={() => setDeleting(category)} className="text-xs px-2 py-1 border border-line rounded text-muted hover:text-red-700">Delete</button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      {deleting && (
        <ConfirmModal
          title="Delete Category"
          message={`Delete "${deleting.name}"? Categories assigned to posts cannot be deleted.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
          loading={deleteBusy}
        />
      )}
    </div>
  );
}
