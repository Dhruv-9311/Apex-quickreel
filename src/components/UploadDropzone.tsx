import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type UploadDropzoneProps = {
  onFileSelected: (file: File, previewUrl: string) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
};

export function UploadDropzone({ onFileSelected, accept = "video/*,image/*", multiple = false, disabled }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      acceptedFiles.forEach((file) => {
        const previewUrl = URL.createObjectURL(file);
        onFileSelected(file, previewUrl);
      });
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept
      ? {
          "video/*": [".mp4", ".mov", ".avi", ".webm", ".mkv"],
          "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp"],
        }
      : undefined,
    multiple,
    disabled,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "rounded-2xl border-2 border-dashed p-8 transition-colors cursor-pointer",
        isDragActive || isDragging
          ? "border-[#ffeda5]/40 bg-[#ffeda5]/8"
          : "border-white/10 bg-white/2 hover:border-white/20 hover:bg-white/4",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full bg-[#ffeda5]/14 p-4">
          <svg
            className="w-8 h-8 text-[#ffeda5]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-white">
            {isDragActive ? "Drop files here" : "Drag & drop files here"}
          </p>
          <p className="text-sm text-white/60">
            or <span className="text-[#ffeda5] underline">browse</span> to upload
          </p>
          <p className="text-xs text-white/50">Supports videos and images</p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={disabled} className="mt-2">
          Select Files
        </Button>
      </div>
    </div>
  );
}

