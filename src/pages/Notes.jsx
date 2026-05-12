import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Grid, List, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import NoteCard from '../components/NoteCard';
import NoteModal from '../components/NoteModal';
import EmptyState from '../components/EmptyState';
import { GridSkeleton } from '../components/Skeleton';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [tags, setTags] = useState([]);
  const [view, setView] = useState('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 18 });
      if (search) params.set('search', search);
      if (activeTag) params.set('tag', activeTag);
      const { data } = await api.get(`/notes?${params}`);
      setNotes(data.notes);
      setTotalPages(data.totalPages);
    } catch { toast.error('Failed to load notes'); }
    finally { setLoading(false); }
  }, [search, activeTag, page]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  useEffect(() => {
    api.get('/tags').then(({ data }) => setTags(data)).catch(() => {});
  }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchNotes(); }, 400);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      toast.success('Note deleted');
    } catch { toast.error('Failed to delete note'); }
  };

  const handlePin = async (id) => {
    try {
      const { data } = await api.patch(`/notes/${id}/pin`);
      setNotes((prev) => prev.map((n) => (n._id === id ? data : n)).sort((a, b) => b.isPinned - a.isPinned));
    } catch { toast.error('Failed to pin note'); }
  };

  const handleSave = (data, isEdit) => {
    if (isEdit) setNotes((prev) => prev.map((n) => (n._id === data._id ? data : n)));
    else setNotes((prev) => [data, ...prev]);
  };

  const openEdit = (note) => { setEditNote(note); setModalOpen(true); };
  const openCreate = () => { setEditNote(null); setModalOpen(true); };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Notes</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{notes.length} notes</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> New Note
          </button>
        </div>

        {/* Search + View toggle */}
        <div className="flex gap-3 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button onClick={() => setView('grid')} className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-400'}`}>
              <Grid size={16} />
            </button>
            <button onClick={() => setView('list')} className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-400'}`}>
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Tag filters */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setActiveTag(''); setPage(1); }}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${!activeTag ? 'bg-purple-600 text-white border-purple-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-purple-300'}`}
            >
              All
            </button>
            {tags.map((t) => (
              <button
                key={t}
                onClick={() => { setActiveTag(t === activeTag ? '' : t); setPage(1); }}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${activeTag === t ? 'bg-purple-600 text-white border-purple-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-purple-300'}`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {/* Notes grid/list */}
        {loading ? (
          <GridSkeleton count={6} />
        ) : notes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No notes yet"
            description="Capture your thoughts, ideas, and knowledge."
            action={<button onClick={openCreate} className="btn-primary">Create your first note</button>}
          />
        ) : (
          <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} onEdit={openEdit} onDelete={handleDelete} onPin={handlePin} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 pt-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <NoteModal note={editNote} onClose={() => setModalOpen(false)} onSave={handleSave} />
      )}
    </Layout>
  );
}
