'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Upload, Loader2, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
}

interface ImageUploadProps {
  /** Current URL – shown as preview when set */
  value?: string;
  /** Called with the new Cloudinary URL after a successful upload, or '' on clear */
  onChange: (url: string, result?: UploadResult) => void;
  /** Cloudinary folder slug (must match VALID_FOLDERS on the server) */
  folder?: 'properties' | 'avatars' | 'documents' | 'verification' | 'images';
  /** Input accept attribute */
  accept?: string;
  /** Button label */
  label?: string;
  /** Show a circular avatar preview instead of a rectangular one */
  variant?: 'default' | 'avatar';
  /** Disable the control */
  disabled?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  folder = 'images',
  accept = 'image/*',
  label = 'Upload Image',
  variant = 'default',
  disabled = false,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    try {
      const token =
        typeof window !== 'undefined' ? (localStorage.getItem('token') ?? '') : '';

      const res = await fetch('/api/v1/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const json = await res.json();

      if (json.success) {
        onChange(json.data.url, json.data as UploadResult);
      } else {
        setError(json.message ?? 'Upload failed');
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const isPdf = value?.toLowerCase().endsWith('.pdf');

  return (
    <div className="space-y-2">
      {/* Preview */}
      {value && (
        <div className="relative inline-block">
          {isPdf ? (
            <div className="flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4 text-primary" />
              <span className="max-w-[200px] truncate">{value.split('/').pop()}</span>
            </div>
          ) : variant === 'avatar' ? (
            <div className="relative h-20 w-20">
              <Image
                src={value}
                alt="Avatar"
                fill
                className="rounded-full object-cover border-2 border-border"
              />
            </div>
          ) : (
            <div className="relative h-40 w-64">
              <Image
                src={value}
                alt="Uploaded image"
                fill
                className="rounded-lg object-cover border"
              />
            </div>
          )}

          {/* Clear button */}
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange('', undefined)}
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"
              title="Remove"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFile(file);
            // Reset so the same file can be re-selected
            e.target.value = '';
          }
        }}
      />

      {/* Upload button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        className="gap-2"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        {uploading ? 'Uploading…' : label}
      </Button>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
