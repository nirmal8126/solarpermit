
'use client';

import Link from 'next/link';

interface ProjectCardProps {
  id: string;
  name: string;
  description?: string;
  address?: string;
  status: string;
  createdAt: string;
}

export default function ProjectCard({
  id,
  name,
  description,
  address,
  status,
  createdAt,
}: ProjectCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-500/20 text-gray-200 border-gray-500/50';
      case 'active':
        return 'bg-green-500/20 text-green-200 border-green-500/50';
      case 'completed':
        return 'bg-blue-500/20 text-blue-200 border-blue-500/50';
      default:
        return 'bg-gray-500/20 text-gray-200 border-gray-500/50';
    }
  };

  return (
    <Link href={`/projects/${id}`}>
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 hover:border-white/40 rounded-2xl p-6 transition hover:shadow-lg cursor-pointer">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-white flex-1">{name}</h3>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
              status
            )}`}
          >
            {status}
          </span>
        </div>

        {description && <p className="text-blue-100 text-sm mb-2">{description}</p>}

        {address && (
          <p className="text-blue-100 text-sm mb-4">
            📍 {address}
          </p>
        )}

        <p className="text-blue-100 text-xs">
          Created {new Date(createdAt).toLocaleDateString()}
        </p>
      </div>
    </Link>
  );
}
