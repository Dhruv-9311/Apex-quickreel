import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/components/UploadDropzone";
import { HeroBackground } from "@/components/HeroBackground";
import toast from "react-hot-toast";

type TemplateEntry = {
  id: string;
  templateId: string;
  name: string;
  price: number;
  createdAt: string;
};

export default function CreatorDashboard() {
  const [templates, setTemplates] = useState<TemplateEntry[]>([]);
  const [uploading, setUploading] = useState(false);

  async function loadTemplates() {
    try {
      const token = localStorage.getItem("apex_token");
      if (!token) return;
      const res = await apiClient.get<TemplateEntry[]>("/api/me/templates", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTemplates(res.data || []);
    } catch (err) {
      console.error("Load creator templates error:", err);
    }
  }

  useEffect(() => {
    loadTemplates();
  }, []);

  async function handleTemplateUpload(file: File, url: string) {
    setUploading(true);
    try {
      // 1) upload raw template file
      const form = new FormData();
      form.append("template", file);
      const uploadRes = await apiClient.post<{ templateId: string; templateUrl: string }>(
        "/api/upload-template",
        form,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const { templateId } = uploadRes.data;
      const name = file.name;

      // 2) register in marketplace
      const token = localStorage.getItem("apex_token");
      if (!token) {
        toast.error("You must be signed in as a creator");
        return;
      }

      await apiClient.post(
        "/api/templates",
        { templateId, name, price: 0 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Template uploaded");
      loadTemplates();
    } catch (err: any) {
      console.error("Upload template error:", err);
      const msg = err?.response?.data?.error || "Failed to upload template";
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  }

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-12 text-white">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              CREATOR DASHBOARD
            </p>
            <h1 className="text-3xl font-bold">Your templates</h1>
            <p className="text-sm text-white/70">
              Upload templates and make them available to customers in the marketplace.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#ffeda5]/8 p-6 backdrop-blur-2xl space-y-4">
            <h2 className="text-lg font-semibold">Upload new template</h2>
            <UploadDropzone
              onFileSelected={handleTemplateUpload}
              accept="video/*"
              multiple={false}
              disabled={uploading}
            />
            {uploading && (
              <p className="text-xs text-white/60">Uploading and registering template...</p>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Registered templates</h2>
              <Button variant="ghost" size="sm" onClick={loadTemplates}>
                Refresh
              </Button>
            </div>
            {templates.length === 0 ? (
              <p className="text-sm text-white/60">No templates yet. Upload your first one above.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {templates.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-white/60">
                        ID: {t.id} · Price: {t.price.toFixed(2)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </HeroBackground>
  );
}


