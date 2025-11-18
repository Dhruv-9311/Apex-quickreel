import { cn } from "@/lib/utils";

type RenderProgressProps = {
  progress: number; // 0-100
  status?: string;
  className?: string;
};

export function RenderProgress({ progress, status, className }: RenderProgressProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {status && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/80">{status}</span>
          <span className="text-[#ffeda5] font-semibold">{Math.round(progress)}%</span>
        </div>
      )}
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#ffeda5] to-[#ffe17f] transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
      {!status && (
        <div className="text-xs text-white/60 text-center">{Math.round(progress)}% complete</div>
      )}
    </div>
  );
}

