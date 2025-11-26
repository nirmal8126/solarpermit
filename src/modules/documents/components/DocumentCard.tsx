'use client';

interface DocumentCardProps {
  id: string;
  name: string;
  fileType: string;
  fileSize: number;
  uploadedBy?: string;
  createdAt: string;
}

export default function DocumentCard({
  id,
  name,
  fileType,
  fileSize,
  uploadedBy,
  createdAt,
}: DocumentCardProps) {
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return '📕';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('video')) return '🎬';
    if (fileType.includes('word') || fileType.includes('document')) return '📄';
    if (fileType.includes('sheet') || fileType.includes('excel')) return '📊';
    return '📎';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 hover:border-white/40 rounded-xl p-4 transition">
      <div className="flex items-start gap-3">
        <span className="text-3xl">{getFileIcon(fileType)}</span>
        <div className="flex-1">
          <h4 className="text-white font-semibold truncate">{name}</h4>
          <p className="text-blue-100 text-xs mt-1">{formatFileSize(fileSize)}</p>
          <div className="flex justify-between items-center mt-2 text-xs text-blue-100">
            {uploadedBy && <span>👤 {uploadedBy}</span>}
            <span>{new Date(createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}