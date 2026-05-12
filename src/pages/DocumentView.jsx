import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Trash2, Tag, Calendar, HardDrive, FileType, Save, ExternalLink } from 'lucide-react';
import Layout from '../components/Layout';
import { Skeleton } from '../components/Skeleton';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, getFileIcon } from '../utils/helpers';
import useAuthStore from '../store/authStore';

const SERVER_URL = 'http://localhost:5000/api';

export default function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/documents/${id}`)
      .then(({ data }) => { setDoc(data); setNotes(data.notes || ''); })
      .catch(() => { toast.error('Document not found'); navigate('/documents'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await api.put(`/documents/${id}`, { notes });
      toast.success('Notes saved');
    } catch { toast.error('Failed to save notes'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      toast.success('Document deleted');
      navigate('/documents');
    } catch { toast.error('Failed to delete'); }
  };

  // Download file with correct filename
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = `${SERVER_URL}/documents/${id}/download?token=${token}`;
    a.download = doc.originalName || doc.title;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // Open file inline in new tab using the /view endpoint
  const handleOpen = () => {
    window.open(`${SERVER_URL}/documents/${id}/view?token=${token}`, '_blank');
  };

  const isPDF = doc?.fileType?.includes('pdf');
  const isText = doc?.fileType?.includes('text');

  if (loading) return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/documents')} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{doc?.title}</h1>
            <p className="text-xs text-gray-400">{doc?.originalName}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleOpen} className="btn-secondary">
              <ExternalLink size={15} /> Open
            </button>
            <button onClick={handleDownload} className="btn-primary">
              <Download size={15} /> Download
            </button>
            <button onClick={handleDelete} className="btn-secondary text-red-500 hover:text-red-600 hover:border-red-200">
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Preview panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card overflow-hidden">
              {isPDF ? (
                <iframe
                  src={`${SERVER_URL}/documents/${id}/view?token=${token}`}
                  className="w-full h-[500px]"
                  title="PDF Preview"
                />
              ) : isText ? (
                <TextPreview id={id} token={token} />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <span className="text-7xl mb-4">{getFileIcon(doc?.fileType)}</span>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{doc?.originalName}</p>
                  <p className="text-xs text-gray-400 mb-6">Preview not available for this file type</p>
                  <div className="flex gap-3">
                    <button onClick={handleOpen} className="btn-secondary">
                      <ExternalLink size={15} /> Open in Browser
                    </button>
                    <button onClick={handleDownload} className="btn-primary">
                      <Download size={15} /> Download File
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Notes & Comments</h3>
              <textarea
                className="input resize-none mb-3"
                rows={5}
                placeholder="Add notes or comments about this document..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <button onClick={handleSaveNotes} disabled={saving} className="btn-primary">
                <Save size={15} /> {saving ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">File Details</h3>
              <div className="space-y-3">
                <MetaRow icon={FileType} label="Type" value={doc?.fileType?.split('/')[1]?.toUpperCase() || 'Unknown'} />
                <MetaRow icon={HardDrive} label="Size" value={formatFileSize(doc?.fileSize)} />
                <MetaRow icon={Calendar} label="Uploaded" value={formatDate(doc?.createdAt)} />
                <MetaRow icon={Calendar} label="Modified" value={formatDate(doc?.updatedAt)} />
              </div>
            </div>

            {doc?.tags?.length > 0 && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Tag size={15} className="text-gray-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {doc.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </div>
              </div>
            )}

            {/* Quick actions */}
            <div className="card p-5 space-y-2">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Actions</h3>
              <button onClick={handleDownload} className="btn-primary w-full justify-center">
                <Download size={15} /> Download File
              </button>
              <button onClick={handleOpen} className="btn-secondary w-full justify-center">
                <ExternalLink size={15} /> Open in New Tab
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Text file preview component
function TextPreview({ id, token }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`http://localhost:5000/api/documents/${id}/view?token=${token}`)
      .then((r) => r.text())
      .then(setContent)
      .catch(() => setContent('Could not load file preview.'))
      .finally(() => setLoading(false));
  }, [id, token]);

  if (loading) return <div className="p-6"><Skeleton className="h-48" /></div>;

  return (
    <pre className="p-6 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono overflow-auto max-h-[500px]">
      {content}
    </pre>
  );
}

function MetaRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center">
        <Icon size={14} className="text-gray-400" />
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
