function About() {
  return (
    <div className="container mx-auto px-4 py-12 text-white">
      <div className="mx-auto max-w-3xl space-y-8 rounded-3xl border border-white/10 bg-[#ffeda5]/14 p-10 shadow-2xl shadow-black/40 backdrop-blur-2xl">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
            ABOUT APEX
          </p>
          <h1 className="text-4xl font-bold">Flow-first storytelling engine</h1>
          <p className="text-white/70">
            Learn more about our video reel generation tool.
          </p>
        </div>
        <div className="space-y-4 text-white/75">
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
        </div>
      </div>
    </div>
  );
}

export default About;

