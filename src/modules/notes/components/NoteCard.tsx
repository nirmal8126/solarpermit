'use client';

interface NoteCardProps {
  id: string;
  title?: string;
  content: string;
  createdAt: string;
  createdBy?: string;
}

export default function NoteCard({
  id,
  title,
  content,
  createdAt,
  createdBy,
}: NoteCardProps) {
  const preview = content.length > 100 ? content.substring(0, 100) + '...' : content;

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 hover:border-white/40 rounded-xl p-4 transition">
      {title && <h4 className="text-white font-semibold mb-2">{title}</h4>}
      <p className="text-blue-100 text-sm mb-3">{preview}</p>
      <div className="flex justify-between items-center text-xs text-blue-100">
        {createdBy && <span>👤 {createdBy}</span>}
        <span>{new Date(createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}