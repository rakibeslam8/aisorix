import { Link } from "react-router-dom";
import { ArrowRight, Home, LayoutGrid, CreditCard, LifeBuoy } from "lucide-react";
import logo from "@/assets/logo.svg";

const links = [
  { to: "/", label: "Home", desc: "Back to the start", icon: Home },
  { to: "/tools", label: "Tools", desc: "Chat, Deck, Imagine and more", icon: LayoutGrid },
  { to: "/#pricing", label: "Pricing", desc: "Plans for every team", icon: CreditCard },
  { to: "/docs", label: "Docs", desc: "Guides and help", icon: LifeBuoy },
];

const NotFound = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground flex items-center">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--primary) / 0.28) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative w-full max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <img src={logo} alt="AI Sorix" className="w-16 h-16 mx-auto mb-6 object-contain" />
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Error 404</p>
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
          The page you are looking for moved, never existed, or the link has a typo. Try one of these instead.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:brightness-95 transition"
        >
          Go to home <ArrowRight className="w-4 h-4" />
        </Link>
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {links.map(({ to, label, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-4 p-4 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition"
            >
              <span className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 group-hover:bg-primary transition">
                <Icon className="w-5 h-5 text-primary group-hover:text-primary-foreground" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted-foreground">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
