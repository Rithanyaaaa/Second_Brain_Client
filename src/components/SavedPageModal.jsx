import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function SavedPageModal({ page, onClose, onSave }) {
  const [form, setForm] = useState({ title: '', url: '', description: '', thumbnail: '', tags: '', folder: 'General' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (page) setForm({ ...page, tags: page.tags?.join(', ') || '' });
  }, [page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) return toast.error('Title and URL are required');
    setLoading(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
      const { data } = page
        ? await api.put(`/saved-pages/${page._id}`, payload)
        : await api.post('/saved-pages', payload);
      toast.success(page ? 'Page updated' : 'Page saved');
      onSave(data, !!page);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save page');
    } finally {
      setLoading(false);
    }
  };

  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 animate-fade-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">{page ? 'Edit Saved Page' : 'Save New Page'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <input className="input" placeholder="Title *" value={form.title} onChange={f('title')} />
          <input className="input" placeholder="URL * (https://...)" value={form.url} onChange={f('url')} />
          <textarea className="input resize-none" rows={3} placeholder="Description" value={form.description} onChange={f('description')} />
          <input className="input" placeholder="Thumbnail URL (optional)" value={form.thumbnail} onChange={f('thumbnail')} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="Folder (e.g. Research)" value={form.folder} onChange={f('folder')} />
            <input className="input" placeholder="Tags (comma separated)" value={form.tags} onChange={f('tags')} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Saving...' : 'Save Page'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
