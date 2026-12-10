"use client";

import { useState } from "react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/webcheckin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const payload = await response.json().catch(() => ({}));
    if (payload.ok) window.location.reload();
    else setError(payload.error || "Could not log in.");
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#F6F1E8] px-4 text-ink">
      <form onSubmit={submit} className="w-full max-w-[360px] rounded-[20px] bg-white p-6 shadow-sm">
        <p className="font-display text-[24px]">Aarya Stays</p>
        <p className="mt-1 text-[14px] text-mist">Property desk login</p>
        <label className="mt-5 block text-[13px] font-medium" htmlFor="admin-password">Admin password</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-[#E1DCD4] px-3 py-2.5 text-[15px]" required />
        {error && <p className="mt-2 text-[13px] text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="mt-4 w-full rounded-xl bg-pine px-4 py-2.5 text-[15px] font-medium text-white disabled:opacity-60">
          {busy ? "Checking…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
