import React from "react";
import { Link } from "react-router-dom";
import { LucideIcon, ArrowRight, CheckCircle2, Sparkles, ShieldCheck, Zap } from "lucide-react";
import logo from "@/assets/logo.svg";
import SEOHead from "@/components/SEOHead";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export interface InfoFeature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

export interface InfoFAQ {
  q: string;
  a: string;
}

export interface InfoPageProps {
  // SEO
  seoTitle: string;
  seoDescription: string;
  path: string;
  schemaType?: "WebPage" | "Article" | "Service" | "AboutPage" | "CollectionPage";
  about?: string;
  // Hero
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta?: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
  // Content
  intro?: React.ReactNode;
  features?: InfoFeature[];
  sections?: { title: string; body: React.ReactNode }[];
  bullets?: string[];
  faqs?: InfoFAQ[];
  // CTA banner
  ctaTitle?: string;
  ctaDesc?: string;
  ctaButton?: { label: string; to: string };
}

const BASE = "https://www.aisorix.com";

const InfoPage: React.FC<InfoPageProps> = ({
  seoTitle,
  seoDescription,
  path,
  schemaType = "WebPage",
  about,
  eyebrow,
  title,
  subtitle,
  primaryCta = { label: "Try AI Sorix Free", to: "/register" },
  secondaryCta = { label: "Explore Tools", to: "/tools" },
  intro,
  features,
  sections,
  bullets,
  faqs,
  ctaTitle = "Start building with AI Sorix today",
  ctaDesc = "Join thousands of teams using AI Sorix to ship work faster with frontier AI models in one workspace.",
  ctaButton = { label: "Get Started Free", to: "/register" },
}) => {
  const url = `${BASE}${path}`;
  const jsonLd: any[] = [
    {
      "@context": "https://schema.org",
      "@type": schemaType,
      name: title,
      url,
      description: seoDescription,
      about: about || title,
      isPartOf: { "@type": "WebSite", name: "AI Sorix", url: BASE },
      publisher: {
        "@type": "Organization",
        name: "AI Sorix",
        url: BASE,
        logo: `${BASE}/logo.png`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE },
        { "@type": "ListItem", position: 2, name: title, item: url },
      ],
    },
  ];
  if (faqs && faqs.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead title={seoTitle} description={seoDescription} path={path} />
      {jsonLd.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }}
        />
      ))}
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.35] pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--primary) / 0.28) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-14 sm:pt-20 sm:pb-20">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {eyebrow}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-balance">
                {title}
              </h1>
              <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                {subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={primaryCta.to}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:brightness-95 transition shadow-lg shadow-primary/25"
                >
                  {primaryCta.label} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={secondaryCta.to}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card font-semibold hover:border-primary/40 hover:bg-primary/5 transition"
                >
                  {secondaryCta.label}
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> No credit card needed</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> 10+ frontier AI models</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> Zero-trust privacy</span>
              </div>
            </div>

            {/* Highlights panel */}
            <div className="hidden lg:block" aria-hidden="true">
              <div className="relative rounded-3xl border border-border bg-card shadow-2xl shadow-primary/10 overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-border bg-muted/60">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/40" />
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/20" />
                  <img src={logo} alt="" className="ml-auto h-5 w-auto" />
                </div>
                <div className="p-5 space-y-3">
                  {(features && features.length > 0
                    ? features.slice(0, 3)
                    : [
                        { icon: Sparkles, title: "10+ frontier models", desc: "ChatGPT, Claude, Gemini, DeepSeek and more in one place." },
                        { icon: ShieldCheck, title: "Zero-trust privacy", desc: "Your chats and files stay yours." },
                        { icon: Zap, title: "Built to ship", desc: "From first prompt to finished work, faster." },
                      ]
                  ).map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.title} className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/70 p-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm">{f.title}</div>
                          <div className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mt-0.5">{f.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      {intro && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="prose prose-invert max-w-none text-muted-foreground text-base sm:text-lg leading-relaxed space-y-4">
            {intro}
          </div>
        </section>
      )}

      {/* Features */}
      {features && features.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">What you get</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Everything in one workspace</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group p-6 rounded-2xl border border-border bg-card hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition">
                    <Icon className="w-5 h-5 text-primary group-hover:text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sections */}
      {sections && sections.length > 0 && (
        <section className="border-y border-border/60 bg-muted/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
            {sections.map((s, idx) => (
              <article key={s.title} className="grid lg:grid-cols-[0.8fr_1.2fr] gap-6 lg:gap-14">
                <div>
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-primary-foreground text-sm font-bold mb-4">
                    {idx + 1}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">{s.title}</h2>
                </div>
                <div className="text-muted-foreground text-base sm:text-lg leading-relaxed space-y-3">{s.body}</div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Bullets */}
      {bullets && bullets.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bullets.map((b) => (
              <li
                key={b}
                className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card"
              >
                <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground/90">{b}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQ */}
      {faqs && faqs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">FAQ</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Can't find what you need? Email <a className="text-primary font-medium hover:underline" href="mailto:support@aisorix.com">support@aisorix.com</a>.
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group p-5 rounded-xl border border-border bg-card hover:border-primary/40 open:border-primary/50 open:shadow-md open:shadow-primary/5 transition"
                >
                  <summary className="cursor-pointer font-semibold text-foreground list-none flex justify-between items-center gap-4">
                    <span>{f.q}</span>
                    <span className="flex w-7 h-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary text-lg leading-none group-open:rotate-45 transition">+</span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-[#17120d] text-white p-8 sm:p-14 text-center">
          <div className="absolute -top-24 -right-16 w-72 h-72 bg-primary/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-28 -left-16 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3 text-balance">{ctaTitle}</h2>
            <p className="text-white/70 max-w-2xl mx-auto mb-7">{ctaDesc}</p>
            <Link
              to={ctaButton.to}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:brightness-95 transition shadow-lg shadow-primary/30"
            >
              {ctaButton.label} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default InfoPage;
