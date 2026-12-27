import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { validateContact, RateLimiter } from "../../supabase/functions/submit-contact/logic";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
vi.mock("../contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));

import ContactUs from "@/components/ContactUs";

describe("validateContact", () => {
  const good = { name: " Rakib ", email: "a@b.co", subject: "Hi", message: "Hello there" };
  it("accepts and trims a valid message", () => {
    const r = validateContact(good);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.value.name).toBe("Rakib"); expect(r.honeypot).toBe(false); }
  });
  it("rejects missing name, bad email and short message", () => {
    expect(validateContact({ ...good, name: "" }).ok).toBe(false);
    expect(validateContact({ ...good, email: "nope" }).ok).toBe(false);
    expect(validateContact({ ...good, message: "hi" }).ok).toBe(false);
    expect(validateContact(null).ok).toBe(false);
  });
  it("flags the honeypot and caps field length", () => {
    const r = validateContact({ ...good, website: "http://spam", message: "x".repeat(9000) });
    expect(r.ok && r.honeypot).toBe(true);
    if (r.ok) expect(r.value.message.length).toBe(4000);
  });
});

describe("RateLimiter", () => {
  it("blocks after the max inside the window and recovers after it", () => {
    const l = new RateLimiter(2, 1000);
    expect(l.allow("ip", 0)).toBe(true);
    expect(l.allow("ip", 1)).toBe(true);
    expect(l.allow("ip", 2)).toBe(false);
    expect(l.allow("other", 2)).toBe(true);
    expect(l.allow("ip", 1500)).toBe(true);
  });
});

describe("ContactUs form", () => {
  beforeEach(() => { invoke.mockReset(); });
  const fill = (c: HTMLElement) => {
    const set = (n: string, v: string) => fireEvent.change(c.querySelector(`[name="${n}"]`)!, { target: { name: n, value: v } });
    set("name", "Rakib"); set("email", "r@x.com"); set("subject", "Help"); set("message", "Hello there team");
  };
  it("sends to the submit-contact function and shows success", async () => {
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    const { container } = render(<ContactUs onOpenChat={() => {}} />);
    fill(container);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(screen.getByRole("status")).toBeTruthy());
    expect(invoke).toHaveBeenCalledWith("submit-contact", expect.objectContaining({ body: expect.objectContaining({ email: "r@x.com", message: "Hello there team" }) }));
  });
  it("shows an error message when the function fails", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("boom") });
    const { container } = render(<ContactUs onOpenChat={() => {}} />);
    fill(container);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
  });
});
