import { HeroBackground } from "@/components/HeroBackground";

function About() {
  return (
    <div className="flex flex-col">
      <HeroBackground className="flex items-center justify-center">
        <div className="relative z-10 w-full max-w-4xl px-6 py-16 sm:px-12">
          <div className="space-y-8 rounded-3xl border border-white/10 bg-[#ffeda5]/14 p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-10">
            <div className="space-y-2 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
                ABOUT APEX
              </p>
              <h1 className="text-4xl font-bold">Flow-first storytelling engine</h1>
              <p className="text-white/70">
                Learn more about our video reel generation tool.
              </p>
            </div>
            <div className="space-y-6 text-white/75">
          <p>
            Apex is a simple UI-based tool that helps you create professional
            video reels with ease. Upload your video, choose a template, and
            customize it to match your style while our Deep Flow gradient keeps every frame cohesive.
          </p>
          <p>
            Our platform makes it easy for anyone to create stunning video
            content without the need for complex video editing software. You
            control copy, pacing, and layout while we provide cinematic color harmony.
          </p>

          <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-[#ffeda5]">Why creators pick Apex</p>
              <ul className="mt-3 space-y-2 text-sm text-white/70">
                <li>• Auto-balanced color + typography presets</li>
                <li>• Template-aware pacing so clips never feel rushed</li>
                <li>• Direct status tracking with instant preview exports</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#ffeda5]">Built for production teams</p>
              <ul className="mt-3 space-y-2 text-sm text-white/70">
                <li>• Upload custom templates for clients or campaigns</li>
                <li>• Parameter presets keep brand guidelines intact</li>
                <li>• Render webhooks + API polling for pipelines</li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <p className="text-sm font-semibold text-[#ffeda5]">Our roadmap</p>
            <p className="text-sm">
              We’re shipping multi-track audio, AI-powered cut suggestions, and shared libraries
              for distributed teams. Subscribe to the status page to get early access.
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-white/60">
              <span className="rounded-full border border-white/20 px-3 py-1">Multi-track audio</span>
              <span className="rounded-full border border-white/20 px-3 py-1">Storyboard mode</span>
              <span className="rounded-full border border-white/20 px-3 py-1">Team workspaces</span>
            </div>
          </div>

          <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-3">
            <div>
              <p className="text-3xl font-semibold text-[#ffeda5]">2.7K+</p>
              <p className="text-xs uppercase tracking-widest text-white/50 mt-1">Creators shipped</p>
              <p className="text-xs text-white/60 mt-2">Freelancers, studios, and agencies building reels every week.</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[#ffeda5]">38%</p>
              <p className="text-xs uppercase tracking-widest text-white/50 mt-1">Faster turnaround</p>
              <p className="text-xs text-white/60 mt-2">Flow presets eliminate color-correction passes and draft reviews.</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[#ffeda5]">12 TB</p>
              <p className="text-xs uppercase tracking-widest text-white/50 mt-1">Media rendered</p>
              <p className="text-xs text-white/60 mt-2">Our infra keeps renders fault-tolerant with resumable steps.</p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm font-semibold text-[#ffeda5]">What teams say</p>
            <div className="space-y-3 text-sm text-white/70">
              <p>
                “Apex lets us storyboard and deliver campaign reels in a single afternoon. The status page finally gives
                producers confidence that renders are on track.” — <span className="text-white/90">Studio Rivulet</span>
              </p>
              <p>
                “Templates + API hooks meant we automated an entire weekly showcase. The gold accents even made our legal team smile.”
                — <span className="text-white/90">Northwind Growth</span>
              </p>
            </div>
              </div>
            </div>
          </div>
        </div>
      </HeroBackground>
    </div>
  );
}

export default About;
