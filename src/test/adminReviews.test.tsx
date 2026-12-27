import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const invokeAdmin = vi.fn();
vi.mock("@/admin/lib/adminApi", () => ({ invokeAdmin: (...a: unknown[]) => invokeAdmin(...a) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import AdminReviews from "@/admin/pages/AdminReviews";

const row = (over: Record<string, unknown>) => ({
  id: "r1", name: "Rahim", role: "Student", location: "Dhaka", review: "Great tool", rating: 5,
  verified: false, status: "pending", created_at: "2026-12-20T10:00:00Z", ...over,
});

beforeEach(() => {
  invokeAdmin.mockReset();
  invokeAdmin.mockImplementation(async (_fn: string, body: { action: string }) => {
    if (body.action === "list") return { reviews: [row({}), row({ id: "r2", name: "Karim", status: "approved", review: "Live review" })] };
    return { ok: true };
  });
});

describe("Admin reviews moderation", () => {
  it("shows pending reviews first and approves one", async () => {
    render(<AdminReviews />);
    expect(await screen.findByText("Great tool")).toBeTruthy();
    expect(screen.queryByText("Live review")).toBeNull(); // approved ones are under the Approved tab
    fireEvent.click(screen.getByText("Approve"));
    await waitFor(() => expect(invokeAdmin).toHaveBeenCalledWith("admin-reviews-crud", { action: "set_status", id: "r1", status: "approved" }));
  });

  it("can switch to approved reviews and reject or delete them", async () => {
    render(<AdminReviews />);
    await screen.findByText("Great tool");
    fireEvent.click(screen.getByText(/^approved \(1\)/i));
    expect(await screen.findByText("Live review")).toBeTruthy();
    fireEvent.click(screen.getByText("Reject"));
    await waitFor(() => expect(invokeAdmin).toHaveBeenCalledWith("admin-reviews-crud", { action: "set_status", id: "r2", status: "rejected" }));
  });
});
