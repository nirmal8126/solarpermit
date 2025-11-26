'use client';

interface TaskItemProps {
  id: string;
  title: string;
  description?: string;
  status: string;
  dueDate?: string;
  assignedTo?: string;
}

export default function TaskItem({
  id,
  title,
  description,
  status,
  dueDate,
  assignedTo,
}: TaskItemProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-500/20 text-gray-200';
      case 'in_progress':
        return 'bg-yellow-500/20 text-yellow-200';
      case 'completed':
        return 'bg-green-500/20 text-green-200';
      default:
        return 'bg-gray-500/20 text-gray-200';
    }
  };

  const getDueDateColor = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    if (due < today) return 'text-red-300';
    if (due.getTime() - today.getTime() < 86400000) return 'text-yellow-300';
    return 'text-blue-100';
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 hover:border-white/40 rounded-xl p-4 transition">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-white font-semibold flex-1">{title}</h4>
        <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(status)}`}>
          {status}
        </span>
      </div>

      {description && <p className="text-blue-100 text-sm mb-3">{description}</p>}

      <div className="flex justify-between items-center text-xs text-blue-100">
        {assignedTo && <span>👤 {assignedTo}</span>}
        {dueDate && <span className={getDueDateColor(dueDate)}>📅 {new Date(dueDate).toLocaleDateString()}</span>}
      </div>
    </div>
  );
}