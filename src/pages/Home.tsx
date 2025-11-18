// src/pages/Home.tsx
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import type { JSX } from "react/jsx-runtime";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";

const heroVideoSrc = "/src/assets/gradient-hd-1763401176134.webm";

const templates = [
  { id: 1, name: "Modern Minimal", description: "Clean typography + neutral palettes" },
  { id: 2, name: "Bold & Dynamic", description: "High-energy cuts for social drops" },
  { id: 3, name: "Elegant Classic", description: "Timeless edits for luxury brands" },
  { id: 4, name: "Creative Playful", description: "Vivid color pops and motion sprites" },
  { id: 5, name: "Professional", description: "Business-friendly overlays and pacing" },
];

const steps = [
  { title: "Upload & pick a vibe", details: "Drop a clip and choose a Deep Flow preset to set the tone." },
  { title: "Personalize quickly", details: "Swap colors, typography, captions, and soundtrack with inline tools." },
  { title: "Render + share", details: "Hit render and post to socials or send to your team in seconds." },
];

const stats = [
  { label: "Stories published", value: "18k+" },
  { label: "Render success", value: "99.2%" },
  { label: "Avg. turnaround", value: "43 min" },
  { label: "Templates onboarded", value: "120+" },
];

const heroVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut", delay: i * 0.12 },
  }),
};

export default function Home(): JSX.Element {
  return (
    <div className="flex flex-col">
      {/* HERO - full-bleed, responsive, premium */}
      <section
        role="region"
        aria-label="Apex hero"
        className="
          relative left-0 right-0 w-full max-w-none overflow-hidden
          min-h-screen flex items-center justify-center bg-transparent
        "
      >
        {/* Background video (webm + mp4 fallback) */}
        <video
          key={heroVideoSrc}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          playsInline
          muted
          loop
          poster="/media/deep-flow-hero-poster.jpg"
          aria-hidden="true"
        >
          <source src={heroVideoSrc} type="video/webm" />
          <source src={heroVideoSrc.replace(".webm", ".mp4")} type="video/mp4" />
        </video>

        {/* Warm overlays + vignette for readability */}
        <div className="absolute inset-0 bg-black/16 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,237,165,0.06),transparent_30%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(0,0,0,0.32),transparent_50%)] pointer-events-none" />

        {/* Content */}
        <motion.div
          className="relative z-10 w-full max-w-7xl px-6 sm:px-12 flex flex-col items-center text-center gap-8"
          initial="hidden"
          animate="show"
          variants={heroVariants}
        >
          <h1
            className="
              max-w-3xl w-full text-[clamp(28px,4.5vw,56px)]
              leading-[1.02] font-extralight tracking-[-0.02em]
              text-white/95 drop-shadow-[0_8px_30px_rgba(0,0,0,0.55)]
            "
          >
            <em>
              Your ideas. Refined. Accelerated.
              <br />
              A new standard for modern reel creation.
            </em>
          </h1>

          {/* CTA buttons */}
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="rounded-full bg-[#ffeda5] px-10 text-base font-semibold text-slate-900 shadow-lg shadow-black/20 hover:bg-[#ffe17f]"
            >
              <Link to="/editor">
                <em>Apéx</em>
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-white/14 px-10 text-base font-semibold text-white hover:bg-white/6 hover:ring-[#ffeda5]/25"
            >
              <Link to="/samples">
                <em>Véase el modelo</em>
              </Link>
            </Button>
          </div>

          <p className="mt-4 text-sm text-white/60">No signup. No fluff. Render-ready templates in seconds.</p>
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container mx-auto px-4 py-16 text-white">
        <motion.div
          className="space-y-10"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={heroVariants}
        >
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
              HOW IT WORKS
            </p>
            <h2 className="mt-3 text-3xl font-bold">A Deep Flow for every render</h2>
            <p className="mt-2 text-base text-white/70">
              Three simple steps keep your team confident, collaborative, and shipping consistent reels.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                className="rounded-3xl border border-white/10 bg-[#ffeda5]/14 p-6 shadow-xl shadow-black/30 backdrop-blur-2xl"
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffeda5]/18 text-[#ffeda5] text-base font-bold shadow-inner shadow-black/30">
                  {index + 1}
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm text-white/70">{step.details}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* TEMPLATE CAROUSEL */}
      <section className="container mx-auto px-4 py-12 text-white">
        <div className="space-y-8 text-center">
          <motion.div
            variants={heroVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
              TEMPLATE WALL
            </p>
            <h2 className="mt-3 text-3xl font-bold">Pick a vibe, stay on-brand</h2>
            <p className="mt-2 text-base text-white/70">
              Inspired by Deep Flow’s confident palette, built for creative control.
            </p>
          </motion.div>

          <div className="max-w-6xl mx-auto">
            <Carousel opts={{ align: "start", loop: true }} className="w-full">
              <CarouselContent className="-ml-4">
                {templates.map((template) => (
                  <CarouselItem
                    key={template.id}
                    className="pl-4 md:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                  >
                    <motion.div
                      className="h-full"
                      whileHover={{ y: -6 }}
                      transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    >
                      <Card className="h-full rounded-3xl border border-white/10 bg-[#ffeda5]/8 backdrop-blur-2xl">
                        <CardContent className="flex h-full flex-col gap-4 p-6">
                          <div className="aspect-video rounded-2xl border border-white/10 bg-gradient-to-br from-[#241900]/40 via-[#3d2e00]/30 to-[#6a4d07]/20" />
                          <div className="text-left">
                            <p className="text-base font-semibold">{template.name}</p>
                            <p className="text-sm text-white/70">{template.description}</p>
                          </div>
                          <Button
                            asChild
                            variant="ghost"
                            className="mt-auto rounded-full border border-white/14 text-white hover:bg-white/6 hover:ring-[#ffeda5]/25"
                          >
                            <Link to="/editor">Customize</Link>
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="-left-4 border border-white/14 bg-[#ffeda5]/8 text-white shadow-xl shadow-black/30 hover:bg-[#ffeda5]/14 hover:ring-[#ffeda5]/25" />
              <CarouselNext className="-right-4 border border-white/14 bg-[#ffeda5]/8 text-white shadow-xl shadow-black/30 hover:bg-[#ffeda5]/14 hover:ring-[#ffeda5]/25" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* STORIES + STATS */}
      <section className="container mx-auto px-4 py-16 text-white">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            className="rounded-[32px] border border-white/10 bg-[#ffeda5]/14 p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl"
            variants={heroVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
              LOVEABLE RENDERS
            </p>
            <h3 className="mt-3 text-3xl font-bold">“Feels like scrolling Deep Flow, but for my brand.”</h3>
            <p className="mt-4 text-base text-white/70">
              “We run pop-up experiences every week. Apex lets us drop friendly recap reels that feel as immersive as Deep Flow’s gradients. The templates and colors already match the energy, so all we do is tweak captions and hit render.”
            </p>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#3d2e00]/50 via-[#6a4d07]/40 to-[#ffeda5]/30" />
              <div>
                <p className="font-semibold">Leslie & Thomas, Event Partners</p>
                <p className="text-sm text-white/60">Apex creators since 2025</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="rounded-[32px] border border-white/10 bg-[#ffeda5]/14 p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl"
            variants={heroVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="grid grid-cols-2 gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/15 bg-[#ffeda5]/10 p-4 text-left shadow-inner shadow-black/20">
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-dashed border-white/20 p-5 text-sm text-white/70">
              Trusted by independent editors, agencies, and product teams that prefer Deep Flow’s cinematic depth to the usual sterile creative suites.
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16">
        <div className="container mx-auto rounded-[32px] border border-white/10 bg-gradient-to-br from-[#0b0c0e] via-[#1a1500]/40 to-[#3d2e00]/30 p-10 text-center text-white shadow-2xl shadow-black/40">
          <motion.div
            variants={heroVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="space-y-4"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70">
              READY TO RENDER?
            </p>
            <h3 className="text-3xl font-bold">
              Start a render, meet your status board, and share reels people love.
            </h3>
            <p className="text-base text-white/80">
              Pick a template, invite your team, and watch Apex keep everything on-brand without losing the Deep Flow calm.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" className="rounded-full bg-[#ffeda5] px-8 text-base text-slate-900 shadow-lg shadow-black/30 hover:bg-[#ffe17f]">
                <Link to="/editor">Open editor</Link>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="rounded-full border border-white/14 px-8 text-base text-white hover:bg-white/6 hover:ring-[#ffeda5]/25"
              >
                <Link to="/status">See render status</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
