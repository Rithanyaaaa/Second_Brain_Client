import { useState, useEffect, useRef } from 'react';
import { Search, FileText, Upload, Bookmark, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function SearchModal({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ notes: [], documents: [], savedPages: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) { setResults({ notes: [], documents: [], savedPages: [] }); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(data);
      } catch { /* silent */ }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const total = results.notes.length + results.documents.length + results.savedPages.length;

  const go = (path) => { navigate(path); onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-slide-in" onClick={(e) => e.stopPropagation()}>
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, documents, saved pages..."
            className="flex-1 bg-transparent text-sm outline-none text-gray-900 dark:text-white placeholder-gray-400"
          />
          {loading && <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />}
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {query && total === 0 && !loading && (
            <p className="text-center text-sm text-gray-400 py-8">No results for "{query}"</p>
          )}

          {results.notes.length > 0 && (
            <Section title="Notes" icon={FileText}>
              {results.notes.map((n) => (
                <ResultItem key={n._id} title={n.title} sub={n.content?.slice(0, 60)} onClick={() => go('/notes')} />
              ))}
            </Section>
          )}

          {results.documents.length > 0 && (
            <Section title="Documents" icon={Upload}>
              {results.documents.map((d) => (
                <ResultItem key={d._id} title={d.title} sub={d.originalName} onClick={() => go(`/documents/${d._id}`)} />
              ))}
            </Section>
          )}

          {results.savedPages.length > 0 && (
            <Section title="Saved Pages" icon={Bookmark}>
              {results.savedPages.map((p) => (
                <ResultItem key={p._id} title={p.title} sub={p.url} onClick={() => go('/saved-pages')} />
              ))}
            </Section>
          )}

          {!query && (
            <p className="text-center text-sm text-gray-400 py-8">Start typing to search...</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="py-2">
      <div className="flex items-center gap-2 px-4 py-1.5">
        <Icon size={13} className="text-gray-400" />
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</span>
      </div>
      {children}
    </div>
  );
}

function ResultItem({ title, sub, onClick }) {
  return (
    <button onClick={onClick} className="w-full text-left px-4 py-2.5 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors">
      <p className="text-sm font-medium text-gray-900 dark:text-white">{title}</p>
      {sub && <p className="text-xs text-gray-400 truncate mt-0.5">{sub}</p>}
    </button>
  );
}
