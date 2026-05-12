import { useEffect, useState, useCallback, useRef } from 'react';
import { Upload, Search, Trash2, Download, Eye, FileText, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import { GridSkeleton } from '../components/Skeleton';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, getFileIcon } from '../utils/helpers';
import useAuthStore from '../store/authStore';

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', tags: '', file: null });
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const fileRef = useRef();
  const { token } = useAuthStore();

  const handleDownload = (doc) => {
    const a = document.createElement('a');
    a.href = `http://localhost:5000/api/documents/${doc._id}/download?token=${token}`;
    a.download = doc.originalName || doc.title;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const { data } = await api.get(`/documents${params}`);
      setDocs(data.documents);
    } catch { toast.error('Failed to load documents'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) return toast.error('Please select a file');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadForm.file);
      fd.append('title', uploadForm.title || uploadForm.file.name);
      fd.append('tags', uploadForm.tags);
      const { data } = await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDocs((prev) => [data, ...prev]);
      setUploadForm({ title: '', tags: '', file: null });
      setShowUploadPanel(false);
      toast.success('Document uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      setDocs((prev) => prev.filter((d) => d._id !== id));
      toast.success('Document deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) { setUploadForm((f) => ({ ...f, file })); setShowUploadPanel(true); }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Documents</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{docs.length} files</p>
          </div>
          <button onClick={() => setShowUploadPanel(true)} className="btn-primary">
            <Upload size={16} /> Upload
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${dragOver ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
        >
          <Upload size={24} className="mx-auto mb-2 text-gray-400" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Drop files here or click to upload</p>
          <p className="text-xs text-gray-400 mt-1">PDF, DOCX, TXT, PPT — max 10MB</p>
          <input ref={fileRef} type="file" className="hidden" accept=".pdf,.docx,.doc,.txt,.ppt,.pptx" onChange={(e) => { setUploadForm((f) => ({ ...f, file: e.target.files[0] })); setShowUploadPanel(true); }} />
        </div>

        {/* Upload panel */}
        {showUploadPanel && uploadForm.file && (
          <div className="card p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Upload Details</h3>
              <button onClick={() => { setShowUploadPanel(false); setUploadForm({ title: '', tags: '', file: null }); }}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <span className="text-2xl">{getFileIcon(uploadForm.file.type)}</span>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{uploadForm.file.name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(uploadForm.file.size)}</p>
                </div>
              </div>
              <input className="input" placeholder="Title (optional)" value={uploadForm.title} onChange={(e) => setUploadForm((f) => ({ ...f, title: e.target.value }))} />
              <input className="input" placeholder="Tags (comma separated)" value={uploadForm.tags} onChange={(e) => setUploadForm((f) => ({ ...f, tags: e.target.value }))} />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowUploadPanel(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={uploading} className="btn-primary flex-1 justify-center">
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Documents grid */}
        {loading ? <GridSkeleton count={6} /> : docs.length === 0 ? (
          <EmptyState icon={FileText} title="No documents yet" description="Upload PDFs, Word docs, presentations and more." action={<button onClick={() => fileRef.current?.click()} className="btn-primary">Upload your first document</button>} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <div key={doc._id} className="card p-4 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{getFileIcon(doc.fileType)}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/documents/${doc._id}`} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-purple-500">
                      <Eye size={14} />
                    </Link>
                    <button onClick={() => handleDownload(doc)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-green-500">
                      <Download size={14} />
                    </button>
                    <button onClick={() => handleDelete(doc._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <Link to={`/documents/${doc._id}`}>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1 line-clamp-2 hover:text-purple-600 dark:hover:text-purple-400">{doc.title}</h3>
                </Link>
                <p className="text-xs text-gray-400 mb-2">{formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)}</p>
                {doc.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {doc.tags.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
