import { useNavigate } from "react-router-dom";
import { ArrowLeft, Stethoscope, Leaf, Crown, Presentation, Workflow, Palette, Languages, Music, Clapperboard, FolderKanban } from "lucide-react";
import SEOHead from "@/components/SEOHead";

const tools = [
  { id: "health", name: "Sorix Health", desc: "AI health analysis assistant", icon: Stethoscope, route: "/health", gradient: "from-orange-400 to-orange-600", free: true },
  { id: "agro", name: "Sorix Agro", desc: "AI agriculture advisor", icon: Leaf, route: "/agro", gradient: "from-orange-400 to-orange-600", free: true },
  { id: "legends", name: "Sorix Legends", desc: "Chat with historical legends", icon: Crown, route: "/legends", gradient: "from-orange-400 to-orange-600", free: false },
  { id: "deck", name: "Sorix Deck", desc: "AI presentation generator", icon: Presentation, route: "/deck", gradient: "from-orange-400 to-orange-600", free: false },
  { id: "flowbuilder", name: "Sorix FlowBuilder", desc: "AI flowchart & diagram builder", icon: Workflow, route: "/flowbuilder", gradient: "from-orange-500 to-orange-700", free: false },
  { id: "cineshoot", name: "Sorix Cineshoot", desc: "AI video generation from text, image & video", icon: Clapperboard, route: "/cineshoot", gradient: "from-orange-500 to-orange-700", free: false },
  { id: "imagine", name: "Sorix Imagine", desc: "AI image generation & editing", icon: Palette, route: "/imagine", gradient: "from-orange-400 to-orange-600", free: false },
  { id: "codex", name: "Sorix Codex", desc: "Project workspaces with VS Code explorer & GitHub sync", icon: FolderKanban, route: "/chat", gradient: "from-slate-600 to-slate-800", free: false },
];

const comingSoon = [
  { name: "Sorix Translate", desc: "AI translation tool", icon: Languages, gradient: "from-orange-500 to-orange-700" },
  { name: "Sorix Music", desc: "AI music generator", icon: Music, gradient: "from-amber-500 to-yellow-500" },
];

const ToolsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Sorix Tools | AI Tools Gallery | AI Sorix"
        description="Explore Sorix Tools — Health, Agro, Legends, Deck, FlowBuilder, Imagine. A complete suite of specialized AI tools by AI Sorix."
        path="/tools"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "Sorix Tools",
        "url": "https://www.aisorix.com/tools",
        "description": "A gallery of specialized AI tools by AI Sorix: Health, Agro, Legends, Deck, FlowBuilder, and Imagine.",
        "image": "https://storage.googleapis.com/gpt-engineer-file-uploads/TW4KYntEtgdPvf4urbHFts3hfl32/uploads/1770273544597-logo_(2).png",
        "isPartOf": { "@type": "WebSite", "name": "AI Sorix", "url": "https://www.aisorix.com" },
        "publisher": { "@type": "Organization", "name": "AI Sorix", "url": "https://www.aisorix.com" },
        "mainEntity": {
          "@type": "ItemList",
          "itemListElement": tools.map((t, i) => ({
            "@type": "ListItem",
            "position": i + 1,
            "item": {
              "@type": "SoftwareApplication",
              "name": t.name,
              "description": t.desc,
              "url": `https://www.aisorix.com${t.route}`,
              "image": "https://storage.googleapis.com/gpt-engineer-file-uploads/TW4KYntEtgdPvf4urbHFts3hfl32/uploads/1770273544597-logo_(2).png",
              "applicationCategory": "BusinessApplication",
              "operatingSystem": "Web",
              "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
            }
          }))
        }
      }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.aisorix.com/" },
          { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.aisorix.com/tools" }
        ]
      }) }} />
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Sorix Tools</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
        {/* Active Tools */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => navigate(tool.route)}
              className="group relative flex items-start gap-4 p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all text-left"
            >
              <div className={`shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center shadow-md`}>
                <tool.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{tool.name}</span>
                  {tool.free && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500">FREE</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{tool.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Coming Soon */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">More Tools Coming Soon</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {comingSoon.map((tool) => (
              <div
                key={tool.name}
                className="relative flex items-start gap-4 p-5 rounded-2xl border border-border/50 bg-card/50 opacity-60 cursor-default"
              >
                <div className={`shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center shadow-md opacity-50`}>
                  <tool.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{tool.name}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">COMING SOON</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{tool.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolsPage;
