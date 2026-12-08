import type React from "react";
import { useRef, useState } from "react";
import Button from "@/shared-ui/components/Button";

interface SingleUploadProps {
  hasImage?: boolean; // 🔥 tambahkan ini
  accept?: string;
  label?: string;
  disabled?: boolean;
  onUpload: (file: File, onProgress: (percent: number) => void) => Promise<void>;
}

export function UploadButton({
  onUpload,
  hasImage = false,
  accept = "image/*",
  label: customLabel,
  disabled = false,
}: SingleUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setProgress(0);

      await onUpload(file, setProgress);
    } finally {
      setUploading(false);
      e.target.value = "";
      setTimeout(() => setProgress(0), 800);
    }
  };

  const buttonLabel = uploading
    ? `Uploading ${progress}%`
    : (customLabel ?? (hasImage ? "Ubah Foto" : "Ambil Foto"));

  return (
    <div className="space-y-3 w-full max-w-sm">
      <input ref={fileInputRef} type="file" hidden accept={accept} onChange={handleFileChange} />

      <Button
        variant="outline"
        fullWidth
        loading={uploading}
        disabled={disabled}
        onClick={() => fileInputRef.current?.click()}
      >
        {buttonLabel}
      </Button>

      {uploading && (
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
