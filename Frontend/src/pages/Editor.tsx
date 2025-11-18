import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "@/lib/api";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/components/UploadDropzone";
import { VideoPreview } from "@/components/VideoPreview";
import { HeroBackground } from "@/components/HeroBackground";

export default function Editor() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templatePreviewUrl, setTemplatePreviewUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  // Check for file parameter from Samples page
  useEffect(() => {
    const fileParam = searchParams.get("file");
    if (fileParam) {
      // If a file URL is provided, we can load it
      setPreviewUrl(fileParam);
      // Fetch the file and create a File object for rendering
      fetch(fileParam)
        .then((res) => res.blob())
        .then((blob) => {
          const fileName = fileParam.split("/").pop() || "sample.mp4";
          const file = new File([blob], fileName, { type: blob.type });
          setSelectedFile(file);
        })
        .catch((err) => {
          console.error("Failed to load sample file:", err);
          toast.error("Failed to load sample file");
        });
    }
  }, [searchParams]);

  function handleFileSelected(file: File, url: string) {
    // Clean up previous preview URL
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(url);
  }

  function handleTemplateSelected(file: File, url: string) {
    // Clean up previous template preview URL
    if (templatePreviewUrl && templatePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(templatePreviewUrl);
    }

    setTemplateFile(file);
    setTemplatePreviewUrl(url);
  }

  async function handleRender() {
    if (!selectedFile || !templateFile) {
      toast.error("Please upload both a media file and a template");
      return;
    }
  
    // Safety: prevent double submit immediately
    if (isRendering) return;
    setIsRendering(true);
  
    try {
      // Basic client-side validation (optional but useful)
      const isSelectedVideo = selectedFile.type.startsWith("video/") || selectedFile.name.match(/\.(mp4|mov|webm|mkv|avi)$/i);
      const isTemplateVideo = templateFile.type.startsWith("video/") || templateFile.name.match(/\.(mp4|mov|webm|mkv|avi)$/i);
  
      if (!isSelectedVideo && !selectedFile.type.startsWith("image/")) {
        toast.error("Selected media must be a video or image (mp4, mov, webm, jpg, png).");
        setIsRendering(false);
        return;
      }
      if (!isTemplateVideo) {
        toast.error("Template must be a video file (mp4, mov, webm, mkv, avi).");
        setIsRendering(false);
        return;
      }
  
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("template", templateFile);
      formData.append("params", JSON.stringify({}));
  
      // Use apiClient - DO NOT set Content-Type header for FormData
      // Browser will automatically set it with the correct boundary
      const response = await apiClient.post<{ jobId: string }>("/api/render", formData, {
        headers: {
          // Explicitly remove Content-Type to let browser set it with boundary
          "Content-Type": undefined,
        },
        onUploadProgress: (_progressEvent) => {
          // Upload progress can be shown here if needed
        },
      });
  
      // success
      toast.success("Render started!");
      // navigate to status page (jobId must be present)
      if (response?.data?.jobId) {
        navigate(`/status?job=${response.data.jobId}`);
      } else {
        toast.error("Server responded but no job id returned");
      }
    } catch (error: any) {
      console.error("Render error:", error);
      const serverMsg = error?.response?.data?.error || error.message || "Failed to start render";
      toast.error(serverMsg);
    } finally {
      // ensure we always re-enable button
      setIsRendering(false);
    }
  }
  

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      if (templatePreviewUrl && templatePreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(templatePreviewUrl);
      }
    };
  }, [previewUrl, templatePreviewUrl]);

  const fileType = selectedFile
    ? selectedFile.type.startsWith("video/")
      ? "video"
      : "image"
    : previewUrl && previewUrl.endsWith(".mp4")
    ? "video"
    : "image";

  const templateType =
    templateFile && templateFile.type.startsWith("video/")
      ? "video"
      : "image";

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-8 text-white">
        <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">VIDEO / IMAGE EDITOR</p>
          <h1 className="text-4xl font-bold">Create a Reel from Template</h1>
          <p className="text-white/70">Upload your media and template, then render.</p>
        </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Media Upload */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#ffeda5]/8 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Media File</h3>
                {previewUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (previewUrl && previewUrl.startsWith("blob:")) {
                        URL.revokeObjectURL(previewUrl);
                      }
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="text-white/60 hover:text-white"
                  >
                    Clear
                  </Button>
                )}
              </div>
              {previewUrl ? (
                <div className="mb-4">
                  <VideoPreview src={previewUrl} type={fileType} />
                </div>
              ) : null}
              <UploadDropzone
                onFileSelected={handleFileSelected}
                accept="video/*,image/*"
                multiple={false}
                disabled={isRendering}
              />
            </div>
          </div>

          {/* Right: Template Upload */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#ffeda5]/8 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Template File</h3>
                {templatePreviewUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (templatePreviewUrl && templatePreviewUrl.startsWith("blob:")) {
                        URL.revokeObjectURL(templatePreviewUrl);
                      }
                      setTemplateFile(null);
                      setTemplatePreviewUrl(null);
                    }}
                    className="text-white/60 hover:text-white"
                  >
                    Clear
                  </Button>
                )}
              </div>
              {templatePreviewUrl ? (
                <div className="mb-4">
                  <VideoPreview src={templatePreviewUrl} type={templateType} />
                </div>
              ) : null}
              <UploadDropzone
                onFileSelected={handleTemplateSelected}
                accept="video/*"
                multiple={false}
                disabled={isRendering}
              />
              <p className="text-xs text-white/50 mt-2 text-center">Upload a video template</p>
            </div>
          </div>
        </div>

          {/* Render Button */}
          <div className="rounded-2xl border border-white/10 bg-[#ffeda5]/8 p-6 backdrop-blur-sm">
            <Button
              onClick={handleRender}
              disabled={!selectedFile || !templateFile || isRendering}
              className="w-full bg-[#ffeda5] text-slate-900 hover:bg-[#ffe17f] disabled:opacity-50 disabled:cursor-not-allowed"
              size="lg"
            >
              {isRendering ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Rendering...
                </span>
              ) : (
                "Render Reel"
              )}
            </Button>
            {(!selectedFile || !templateFile) && (
              <p className="mt-3 text-xs text-white/60 text-center">
                {!selectedFile && !templateFile
                  ? "Upload media and template files to enable rendering"
                  : !selectedFile
                  ? "Upload a media file to enable rendering"
                  : "Upload a template file to enable rendering"}
              </p>
            )}
          </div>
        </div>
      </div>
    </HeroBackground>
  );
}
