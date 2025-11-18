import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "@/components/HeroBackground";
import sample1 from "@/assets/sample1.mp4";
import sample2 from "@/assets/sample2.mp4";
import sample3 from "@/assets/sample3.mp4";
import sample4 from "@/assets/sample4.mp4";
import sample5 from "@/assets/sample5.mp4";
import sample6 from "@/assets/sample6.mp4";

const SAMPLE_FILES = [
  { id: 1, name: "Sample 1", url: sample1 },
  { id: 2, name: "Sample 2", url: sample2 },
  { id: 3, name: "Sample 3", url: sample3 },
  { id: 4, name: "Sample 4", url: sample4 },
  { id: 5, name: "Sample 5", url: sample5 },
  { id: 6, name: "Sample 6", url: sample6 },
];

export default function Samples() {
  const navigate = useNavigate();

  function handleUseSample(url: string) {
    navigate(`/editor?file=${encodeURIComponent(url)}`);
  }

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="rounded-3xl border border-white/10 bg-[#ffeda5]/14 p-10 shadow-2xl shadow-black/40 backdrop-blur-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">SAMPLE LIBRARY</p>
            <h1 className="mt-3 text-4xl font-bold">Browse Sample Reels</h1>
            <p className="mt-2 text-white/70">Choose a sample to use as a starting point for your reel.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_FILES.map((sample) => (
              <div
                key={sample.id}
                className="group relative rounded-2xl border border-white/14 bg-gradient-to-br from-[#0b0c0e] via-[#241900]/40 to-[#6a4d07]/30 overflow-hidden shadow-xl shadow-black/30 transition-all hover:border-[#ffeda5]/30 hover:shadow-2xl"
              >
                <div className="aspect-video relative bg-gradient-to-br from-[#241900]/40 via-[#3d2e00]/30 to-[#6a4d07]/20">
                  <video
                    src={sample.url}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    playsInline
                    onMouseEnter={(e) => e.currentTarget.play()}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="font-semibold text-white">{sample.name}</h3>
                  <Button
                    onClick={() => handleUseSample(sample.url)}
                    className="w-full bg-[#ffeda5] text-slate-900 hover:bg-[#ffe17f]"
                  >
                    Use This Sample
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HeroBackground>
  );
}
