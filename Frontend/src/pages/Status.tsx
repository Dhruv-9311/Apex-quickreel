import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { RenderProgress } from "@/components/RenderProgress";
import { VideoPreview } from "@/components/VideoPreview";
import { useJobPoll } from "@/hooks/useJobPoll";
import { HeroBackground } from "@/components/HeroBackground";
import toast from "react-hot-toast";

export default function Status() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobId = searchParams.get("job");

  const { jobStatus, isPolling } = useJobPoll({
    jobId: jobId || null,
    onComplete: (resultUrl) => {
      toast.success("Render completed!");
    },
    onError: (error) => {
      toast.error(`Render failed: ${error}`);
    },
  });

  useEffect(() => {
    if (!jobId) {
      navigate("/editor");
    }
  }, [jobId, navigate]);

  if (!jobId) {
    return null;
  }

  const progress = jobStatus?.progress || 0;
  const status = jobStatus?.status || "pending";
  const resultUrl = jobStatus?.resultUrl;
  const error = jobStatus?.error;

  function handleDownload() {
    if (resultUrl) {
      // If resultUrl is relative, make it absolute for download
      const url = resultUrl.startsWith("http") ? resultUrl : `http://localhost:3001${resultUrl}`;
      const a = document.createElement("a");
      a.href = url;
      // Get file extension from URL or default to mp4
      const ext = resultUrl.match(/\.(\w+)(?:[?#]|$)/)?.[1] || "mp4";
      a.download = `reel-${jobId}.${ext}`;
      a.click();
    }
  }

  function handleNewRender() {
    navigate("/editor");
  }

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-12 text-white">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">RENDER STATUS</p>
            <h1 className="text-4xl font-bold">Track Your Render</h1>
            <p className="text-white/70">Monitor progress and download your completed reel.</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#ffeda5]/14 p-10 shadow-2xl shadow-black/40 backdrop-blur-2xl space-y-8">
            {/* Job Info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">Job ID</span>
                <span className="text-sm font-mono text-white/80">{jobId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">Status</span>
                <span
                  className={`
                    text-sm font-semibold
                    ${status === "completed" ? "text-[#ffeda5]" : ""}
                    ${status === "failed" ? "text-red-400" : ""}
                    ${status === "processing" ? "text-blue-400" : ""}
                    ${status === "pending" ? "text-white/60" : ""}
                  `}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>
            </div>

            {/* Progress */}
            {status !== "failed" && (
              <RenderProgress
                progress={progress}
                status={isPolling ? "Processing..." : status === "completed" ? "Completed" : undefined}
              />
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-300">
                <p className="font-semibold">Error</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            )}

            {/* Result Preview */}
            {status === "completed" && resultUrl && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Your Rendered Reel</h3>
                <VideoPreview
                  src={resultUrl}
                  type={resultUrl.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|bmp)$/) ? "image" : "video"}
                />
                <div className="flex gap-4">
                  <Button onClick={handleDownload} className="bg-[#ffeda5] text-slate-900 hover:bg-[#ffe17f]">
                    Download Reel
                  </Button>
                  <Button onClick={handleNewRender} variant="outline" className="border-white/14 hover:bg-white/6">
                    Create Another
                  </Button>
                </div>
              </div>
            )}

            {/* Pending/Processing State */}
            {status !== "completed" && status !== "failed" && (
              <div className="text-center text-white/60 py-8">
                <p>Your reel is being processed...</p>
                <p className="text-sm mt-2">This page will update automatically when complete.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </HeroBackground>
  );
}
