import { Pin, Trash2 } from 'lucide-react';
import { formatDate } from '../utils/helpers';

export default function NoteCard({ note, onEdit, onDelete, onPin }) {
  return (
    <div
      className="card p-4 hover:shadow-md transition-all duration-200 group cursor-pointer relative"
      style={{ backgroundColor: note.color !== '#ffffff' ? note.color : undefined }}
      onClick={() => onEdit(note)}
    >
      {note.isPinned && (
        <Pin size={13} className="absolute top-3 right-3 text-purple-500 fill-purple-500" />
      )}

      <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1.5 pr-5 line-clamp-2">{note.title}</h3>
      {note.content && (
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3 mb-3">{note.content}</p>
      )}

      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{formatDate(note.updatedAt)}</span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onPin(note._id); }}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-purple-500"
          >
            <Pin size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(note._id); }}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
