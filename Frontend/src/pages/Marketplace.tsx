import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "@/components/HeroBackground";
import toast from "react-hot-toast";

type TemplateEntry = {
  id: string;
  templateId: string;
  name: string;
  price: number;
  createdAt: string;
};

export default function Marketplace() {
  const [templates, setTemplates] = useState<TemplateEntry[]>([]);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  async function loadTemplates() {
    try {
      const res = await apiClient.get<TemplateEntry[]>("/api/templates");
      setTemplates(res.data || []);
    } catch (err) {
      console.error("Load templates error:", err);
    }
  }

  useEffect(() => {
    loadTemplates();
  }, []);

  async function handlePurchase(id: string) {
    const token = localStorage.getItem("apex_token");
    if (!token) {
      toast.error("Please sign in as a customer");
      return;
    }
    setPurchasingId(id);
    try {
      await apiClient.post(
        `/api/templates/${id}/purchase`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Template purchased");
    } catch (err: any) {
      console.error("Purchase error:", err);
      const msg = err?.response?.data?.error || "Failed to purchase template";
      toast.error(msg);
    } finally {
      setPurchasingId(null);
    }
  }

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-12 text-white">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              TEMPLATE MARKETPLACE
            </p>
            <h1 className="text-3xl font-bold">Browse templates</h1>
            <p className="text-sm text-white/70">
              Pick a template from creators and use it when rendering your reels.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur-2xl space-y-4">
            {templates.length === 0 ? (
              <p className="text-sm text-white/60">
                No templates have been published yet. Check back soon.
              </p>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {templates.map((t) => (
                  <li
                    key={t.id}
                    className="rounded-2xl border border-white/12 bg-white/5 px-5 py-4 space-y-2"
                  >
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-white/60">
                      Price: {t.price.toFixed(2)} · ID: {t.id}
                    </p>
                    <Button
                      size="sm"
                      className="mt-2 rounded-full bg-[#ffeda5] text-slate-900 hover:bg-[#ffe17f]"
                      disabled={purchasingId === t.id}
                      onClick={() => handlePurchase(t.id)}
                    >
                      {purchasingId === t.id ? "Purchasing..." : "Purchase"}
                    </Button>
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


