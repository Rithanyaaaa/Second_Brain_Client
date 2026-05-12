import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload, Bookmark, Plus, TrendingUp, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import { formatDate, getFileIcon } from '../utils/helpers';
import { Skeleton } from '../components/Skeleton';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState({ notes: [], documents: [], savedPages: [] });
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [notesRes, docsRes, pagesRes, tagsRes] = await Promise.all([
          api.get('/notes?limit=5'),
          api.get('/documents?limit=5'),
          api.get('/saved-pages?limit=5'),
          api.get('/tags'),
        ]);
        setStats({
          notes: notesRes.data.total,
          documents: docsRes.data.total,
          savedPages: pagesRes.data.total,
        });
        setRecent({
          notes: notesRes.data.notes || [],
          documents: docsRes.data.documents || [],
          savedPages: pagesRes.data.pages || [],
        });
        setTags(tagsRes.data);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Notes', value: stats?.notes ?? 0, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', to: '/notes' },
    { label: 'Documents', value: stats?.documents ?? 0, icon: Upload, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', to: '/documents' },
    { label: 'Saved Pages', value: stats?.savedPages ?? 0, icon: Bookmark, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', to: '/saved-pages' },
    { label: 'Total Items', value: (stats?.notes ?? 0) + (stats?.documents ?? 0) + (stats?.savedPages ?? 0), icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', to: '/dashboard' },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-500 rounded-2xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-1">Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-purple-100 text-sm">Your knowledge base is ready. What will you capture today?</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color, bg, to }) => (
            <Link key={label} to={to} className="card p-4 hover:shadow-md transition-all duration-200 group">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={20} className={color} />
              </div>
              {loading ? <Skeleton className="h-7 w-12 mb-1" /> : (
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <div className="lg:col-span-2 card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-gray-400" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            </div>
            <div className="space-y-2">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)
              ) : (
                [...recent.notes.map(n => ({ ...n, type: 'note' })),
                 ...recent.documents.map(d => ({ ...d, type: 'doc' })),
                 ...recent.savedPages.map(p => ({ ...p, type: 'page' }))]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .slice(0, 8)
                  .map((item) => (
                    <div key={item._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <span className="text-lg">{item.type === 'note' ? '📝' : item.type === 'doc' ? getFileIcon(item.fileType) : '🔖'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
                        <p className="text-xs text-gray-400">{formatDate(item.createdAt)}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        item.type === 'note' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' :
                        item.type === 'doc' ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                        'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
                      }`}>
                        {item.type === 'note' ? 'Note' : item.type === 'doc' ? 'Doc' : 'Page'}
                      </span>
                    </div>
                  ))
              )}
              {!loading && recent.notes.length === 0 && recent.documents.length === 0 && recent.savedPages.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-6">No activity yet. Start adding content!</p>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h2>
              <div className="space-y-2">
                <Link to="/notes" className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors group">
                  <Plus size={16} className="text-blue-500" />
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Create Note</span>
                </Link>
                <Link to="/documents" className="flex items-center gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                  <Upload size={16} className="text-green-500" />
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">Upload Document</span>
                </Link>
                <Link to="/saved-pages" className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
                  <Bookmark size={16} className="text-purple-500" />
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Save a Page</span>
                </Link>
              </div>
            </div>

            {/* Tags */}
            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Your Tags</h2>
              {loading ? <Skeleton className="h-16" /> : tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 15).map((t) => <span key={t} className="tag">{t}</span>)}
                </div>
              ) : (
                <p className="text-xs text-gray-400">No tags yet. Add tags to your notes and documents.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
