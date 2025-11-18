import type { ReactNode } from 'react';
import heroVideoSrc from "@/assets/gradient-hd-1763401176134.webm";

type HeroBackgroundProps = {
  children: ReactNode;
  className?: string;
};

export function HeroBackground({ children, className = '' }: HeroBackgroundProps) {
  return (
    <div className={`relative left-0 right-0 w-full max-w-none overflow-hidden min-h-screen ${className}`}>
      {/* Background video */}
      <video
        className="absolute inset-0 h-full w-full object-cover -z-10"
        autoPlay
        playsInline
        muted
        loop
        aria-hidden="true"
      >
        <source src={heroVideoSrc} type="video/webm" />
        <source src={heroVideoSrc.replace(".webm", ".mp4")} type="video/mp4" />
      </video>

      {/* Overlays */}
      <div className="absolute inset-0 bg-black/16" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,237,165,0.06),transparent_30%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(0,0,0,0.32),transparent_50%)]" />

      {/* Content */}
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}
