import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.svg";
import { fetchAdminRoles, isAdminEmail } from "../lib/adminApi";

export default function AdminLogin() {
  const { user, signIn } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "/admin/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // Auto-route if already an admin
  useEffect(() => {
    if (!user) return;
    (async () => {
      if (!isAdminEmail(user.email)) return;
      const roles = await fetchAdminRoles(user.id);
      if (roles.length) nav(redirect, { replace: true });
    })();
  }, [user, nav, redirect]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminEmail(email)) {
      toast.error("Admin portal is restricted to @aisorix.com emails");
      return;
    }
    setBusy(true);
    const { error } = await signIn(email.trim(), password);
    setBusy(false);
    if (error) {
      toast.error(error.message || "Invalid credentials");
      return;
    }
    nav(redirect, { replace: true });
  };

  return (
    <div data-admin-theme className="relative min-h-screen flex items-center justify-center bg-background p-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        style={{ backgroundImage: "radial-gradient(hsl(var(--primary) / 0.28) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
      />
      <Card className="relative w-full max-w-md p-8 bg-card border-border shadow-2xl shadow-primary/10">
        <div className="flex flex-col items-center gap-3 mb-7">
          <img src={logo} alt="AI Sorix" className="w-14 h-14 object-contain" />
          <div className="text-center">
            <h1 className="text-2xl brand-wordmark text-foreground">AI Sorix Admin</h1>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
              <Shield className="w-3.5 h-3.5 text-primary" /> Restricted access · @aisorix.com only
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@aisorix.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" disabled={busy} className="w-full h-11 font-semibold">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign in to Admin"}
          </Button>
        </form>
        <div className="mt-6 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to main app</Link>
        </div>
      </Card>
    </div>
  );
}
