import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  label: string;
  previewUrl?: string;
  fileName?: string;
  onChange: (previewUrl?: string, fileName?: string) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  label,
  previewUrl,
  fileName,
  onChange,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be under 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChange(String(reader.result), file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="block text-xs font-medium text-slate-300 mb-1.5">{label}</label>
      {previewUrl ? (
        <div className="relative flex items-center gap-3 p-3 rounded-xl bg-navy-800 border border-navy-600">
          <img
            src={previewUrl}
            alt={fileName || 'Uploaded preview'}
            className="w-16 h-16 rounded-lg object-cover border border-navy-600"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">{fileName}</p>
            <p className="text-[11px] text-emerald-400 mt-0.5">Image attached (local preview)</p>
          </div>
          <button
            type="button"
            onClick={() => onChange(undefined, undefined)}
            className="p-1.5 rounded-lg bg-navy-700 hover:bg-emergency-600 text-slate-300 hover:text-white transition-colors"
            aria-label="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2.5 p-4 rounded-xl border border-dashed border-navy-600 bg-navy-800/50 hover:bg-navy-800 hover:border-sky-500/60 cursor-pointer transition-colors">
          <Upload className="w-4 h-4 text-sky-400" />
          <span className="text-xs text-slate-300 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
            Click to upload photo (optional, max 3 MB)
          </span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      )}
      {error && <p className="text-xs text-emergency-400 mt-1.5">{error}</p>}
    </div>
  );
};
