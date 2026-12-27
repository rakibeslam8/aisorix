import { useEffect, useMemo, useState } from "react";
import { invokeAdmin } from "@/admin/lib/adminApi";
import DataTable from "@/admin/components/DataTable";
import StatusPill from "@/admin/components/StatusPill";
import ConfirmDialog from "@/admin/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Check, Star, Trash2, X } from "lucide-react";

interface ReviewRow {
  id: string; name: string; role: string; location: string; review: string;
  rating: number; verified: boolean | null; status: string; created_at: string;
}

type Filter = "pending" | "approved" | "rejected" | "all";

export default function AdminReviews() {
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("pending");
  const [delId, setDelId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { reviews } = await invokeAdmin<{ reviews: ReviewRow[] }>("admin-reviews-crud", { action: "list" });
      setRows(reviews);
    } catch (e) { toast.error((e as Error).message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: "approved" | "rejected" | "pending") => {
    try {
      await invokeAdmin("admin-reviews-crud", { action: "set_status", id, status });
      toast.success(status === "approved" ? "Review is now live on the site" : status === "rejected" ? "Review rejected" : "Moved back to pending");
      load();
    } catch (e) { toast.error((e as Error).message); }
  };

  const remove = async () => {
    if (!delId) return;
    try { await invokeAdmin("admin-reviews-crud", { action: "delete", id: delId }); toast.success("Deleted"); setDelId(null); load(); }
    catch (e) { toast.error((e as Error).message); }
  };

  const counts = useMemo(() => ({
    pending: rows.filter((r) => r.status === "pending").length,
    approved: rows.filter((r) => r.status === "approved").length,
    rejected: rows.filter((r) => r.status === "rejected").length,
    all: rows.length,
  }), [rows]);
  const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        New reviews wait here. Only approved reviews appear on the public Reviews page.
      </p>
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "rejected", "all"] as Filter[]).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
            {f} ({counts[f]})
          </Button>
        ))}
      </div>

      {loading ? <div className="text-sm text-muted-foreground">Loading…</div> : (
        <DataTable
          rows={visible}
          searchKeys={["name", "role", "review", "location"]}
          empty={<span className="text-sm text-muted-foreground">No {filter === "all" ? "" : filter} reviews.</span>}
          columns={[
            { key: "name", header: "Reviewer", render: (r) => (
              <div><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.role} · {r.location}</div></div>
            ) },
            { key: "rating", header: "Rating", render: (r) => (
              <span className="inline-flex items-center gap-1 text-amber-600"><Star className="w-3.5 h-3.5 fill-current" /> {r.rating}</span>
            ) },
            { key: "review", header: "Review", render: (r) => <p className="text-sm text-foreground max-w-md whitespace-pre-wrap break-words">{r.review}</p> },
            { key: "status", header: "Status", render: (r) => <StatusPill value={r.status} /> },
            { key: "created_at", header: "Submitted", render: (r) => <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span> },
            { key: "actions", header: "", render: (r) => (
              <div className="flex gap-1 justify-end">
                {r.status !== "approved" && (
                  <Button size="sm" variant="outline" className="text-emerald-700" onClick={() => setStatus(r.id, "approved")}><Check className="w-3.5 h-3.5 mr-1" /> Approve</Button>
                )}
                {r.status !== "rejected" && (
                  <Button size="sm" variant="outline" onClick={() => setStatus(r.id, "rejected")}><X className="w-3.5 h-3.5 mr-1" /> Reject</Button>
                )}
                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDelId(r.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            ) },
          ]}
        />
      )}

      <ConfirmDialog
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        title="Delete this review?"
        description="This permanently removes the review."
        confirmLabel="Delete"
        destructive
        onConfirm={remove}
      />
    </div>
  );
}
