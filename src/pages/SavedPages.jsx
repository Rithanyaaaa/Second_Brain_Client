import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Trash2, ExternalLink, Edit2, Bookmark, Folder } from 'lucide-react';
import Layout from '../components/Layout';
import SavedPageModal from '../components/SavedPageModal';
import EmptyState from '../components/EmptyState';
import { GridSkeleton } from '../components/Skeleton';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDate, getDomain, truncate } from '../utils/helpers';

export default function SavedPages() {
  const [pages, setPages] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFolder, setActiveFolder] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [tags, setTags] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editPage, setEditPage] = useState(null);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (activeFolder) params.set('folder', activeFolder);
      if (activeTag) params.set('tag', activeTag);
      const [pagesRes, foldersRes, tagsRes] = await Promise.all([
        api.get(`/saved-pages?${params}`),
        api.get('/saved-pages/folders'),
        api.get('/tags'),
      ]);
      setPages(pagesRes.data.pages || []);
      setFolders(foldersRes.data);
      setTags(tagsRes.data);
    } catch { toast.error('Failed to load saved pages'); }
    finally { setLoading(false); }
  }, [search, activeFolder, activeTag]);

  useEffect(() => { fetchPages(); }, [fetchPages]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this saved page?')) return;
    try {
      await api.delete(`/saved-pages/${id}`);
      setPages((prev) => prev.filter((p) => p._id !== id));
      toast.success('Page deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSave = (data, isEdit) => {
    if (isEdit) setPages((prev) => prev.map((p) => (p._id === data._id ? data : p)));
    else setPages((prev) => [data, ...prev]);
  };

  const openEdit = (page) => { setEditPage(page); setModalOpen(true); };
  const openCreate = () => { setEditPage(null); setModalOpen(true); };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Saved Pages</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{pages.length} saved</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Save Page
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search saved pages..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="flex gap-5">
          {/* Folders sidebar */}
          {folders.length > 0 && (
            <div className="hidden md:block w-44 shrink-0">
              <div className="card p-3 space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2">Folders</p>
                <button
                  onClick={() => setActiveFolder('')}
                  className={`sidebar-link w-full ${!activeFolder ? 'active' : ''}`}
                >
                  <Folder size={15} /> All
                </button>
                {folders.map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFolder(f === activeFolder ? '' : f)}
                    className={`sidebar-link w-full ${activeFolder === f ? 'active' : ''}`}
                  >
                    <Folder size={15} /> {f}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 space-y-4">
            {/* Tag filters */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setActiveTag('')} className={`text-xs px-3 py-1 rounded-full border transition-colors ${!activeTag ? 'bg-purple-600 text-white border-purple-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>All</button>
                {tags.map((t) => (
                  <button key={t} onClick={() => setActiveTag(t === activeTag ? '' : t)} className={`text-xs px-3 py-1 rounded-full border transition-colors ${activeTag === t ? 'bg-purple-600 text-white border-purple-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>{t}</button>
                ))}
              </div>
            )}

            {loading ? <GridSkeleton count={6} /> : pages.length === 0 ? (
              <EmptyState icon={Bookmark} title="No saved pages" description="Save articles, websites, and resources for later." action={<button onClick={openCreate} className="btn-primary">Save your first page</button>} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {pages.map((page) => (
                  <div key={page._id} className="card overflow-hidden hover:shadow-md transition-all duration-200 group">
                    {page.thumbnail && (
                      <img src={page.thumbnail} alt={page.title} className="w-full h-32 object-cover" onError={(e) => e.target.style.display = 'none'} />
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 flex-1">{page.title}</h3>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button onClick={() => openEdit(page)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-purple-500">
                            <Edit2 size={13} />
                          </button>
                          <button onClick={() => handleDelete(page._id)} className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {page.description && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{truncate(page.description, 80)}</p>}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {page.favicon && <img src={page.favicon} alt="" className="w-3.5 h-3.5 rounded" onError={(e) => e.target.style.display = 'none'} />}
                          <span className="text-xs text-gray-400">{getDomain(page.url)}</span>
                        </div>
                        <a href={page.url} target="_blank" rel="noreferrer" className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-purple-500">
                          <ExternalLink size={13} />
                        </a>
                      </div>

                      {page.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {page.tags.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-400">{formatDate(page.createdAt)}</span>
                        {page.folder && <span className="text-xs text-purple-500 dark:text-purple-400">{page.folder}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && <SavedPageModal page={editPage} onClose={() => setModalOpen(false)} onSave={handleSave} />}
    </Layout>
  );
}
