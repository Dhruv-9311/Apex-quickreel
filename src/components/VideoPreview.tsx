import { cn } from "@/lib/utils";

type VideoPreviewProps = {
  src: string;
  type: "video" | "image";
  className?: string;
  controls?: boolean;
  muted?: boolean;
  loop?: boolean;
};

export function VideoPreview({ src, type, className, controls = true, muted = false, loop = false }: VideoPreviewProps) {
  return (
    <div className={cn("relative w-full aspect-[9/16] bg-black/40 rounded-lg overflow-hidden", className)}>
      {type === "video" ? (
        <video
          src={src}
          controls={controls}
          muted={muted}
          loop={loop}
          className="w-full h-full object-contain"
          playsInline
        />
      ) : (
        <img src={src} alt="Preview" className="w-full h-full object-contain" />
      )}
    </div>
  );
}

