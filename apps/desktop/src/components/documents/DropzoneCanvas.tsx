import React, { useRef, useState } from "react";

interface DropzoneCanvasProps {
  onFileSelect: (file: File) => void;
  onTauriSelect?: () => void;
  acceptExtensions?: string[];
}

export function DropzoneCanvas({
  onFileSelect,
  onTauriSelect,
  acceptExtensions = [".docx"],
}: DropzoneCanvasProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSelectFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  const validateAndSelectFile = (file: File) => {
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    if (acceptExtensions.includes(fileExtension)) {
      onFileSelect(file);
    } else {
      alert(
        `Format berkas tidak didukung. Harap pilih berkas dengan ekstensi ${acceptExtensions.join(", ")}`,
      );
    }
  };

  const triggerFileInput = (e: React.MouseEvent) => {
    if (onTauriSelect) {
      e.stopPropagation();
      onTauriSelect();
    } else {
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={triggerFileInput}
      className={`border-2 border-dashed rounded-xl p-lg flex flex-col items-center justify-center text-center cursor-pointer transition-all h-[160px] ${
        isDragActive
          ? "border-primary bg-primary/5 text-primary scale-[0.99]"
          : "border-outline-variant/40 hover:border-primary/50 hover:bg-surface-container/30 text-on-surface-variant hover:text-on-surface"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptExtensions.join(",")}
        onChange={handleFileInputChange}
        className="hidden"
      />
      <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center mb-sm">
        <span className="material-symbols-outlined text-primary text-xl">
          upload_file
        </span>
      </div>
      <p className="text-body-sm font-semibold">
        Tarik & Lepas dokumen di sini
      </p>
      <p className="text-meta-xs text-on-surface-variant/70 mt-xs">
        atau klik untuk memilih berkas ({acceptExtensions.join(", ")})
      </p>
    </div>
  );
}
