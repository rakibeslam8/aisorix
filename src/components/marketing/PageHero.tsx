import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  primaryCta?: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
}

/**
 * Drop-in gradient hero matching the new InfoPage look.
 * Use directly under <Navbar /> in legacy pages without changing their existing body.
 */
const PageHero: React.FC<PageHeroProps> = ({
  eyebrow = "AI Sorix",
  title,
  subtitle,
  primaryCta = { label: "Try AI Sorix Free", to: "/register" },
  secondaryCta = { label: "Explore Tools", to: "/tools" },
}) => {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--primary) / 0.28) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25 mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          {eyebrow}
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] max-w-4xl text-balance">
          {title}
        </h1>
        <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
          {subtitle}
        </p>
        {(primaryCta || secondaryCta) && (
          <div className="mt-7 flex flex-wrap gap-3">
            {primaryCta && (
              <Link
                to={primaryCta.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:brightness-95 transition shadow-lg shadow-primary/25"
              >
                {primaryCta.label} <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {secondaryCta && (
              <Link
                to={secondaryCta.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card font-semibold hover:border-primary/40 hover:bg-primary/5 transition"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export const PageCTA: React.FC<{
  title?: string;
  desc?: string;
  button?: { label: string; to: string };
}> = ({
  title = "Start building with AI Sorix today",
  desc = "Join thousands of teams using AI Sorix to ship work faster with frontier AI models in one unified, zero-trust workspace.",
  button = { label: "Get Started Free", to: "/register" },
}) => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
    <div className="relative overflow-hidden rounded-3xl bg-[#17120d] text-white p-8 sm:p-14 text-center">
      <div className="absolute -top-24 -right-16 w-72 h-72 bg-primary/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -left-16 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="relative">
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3 text-balance">{title}</h2>
        <p className="text-white/70 max-w-2xl mx-auto mb-7">{desc}</p>
        <Link
          to={button.to}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:brightness-95 transition shadow-lg shadow-primary/30"
        >
          {button.label} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  </section>
);

export default PageHero;
