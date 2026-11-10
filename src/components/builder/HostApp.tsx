"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";

type Session = {
  user: { id: string; name: string; email: string; role: "owner" | "manager" | "staff" };
  org: { id: string; name: string; retentionDays: number };
  notifications: { id: string; title: string; body: string; href: string; read: boolean; at: string }[];
};

const HostContext = createContext<{ session: Session; refresh: () => Promise<void> } | null>(null);
export function useHost() {
  const value = useContext(HostContext);
  if (!value) throw new Error("Host session is missing.");
  return value;
}

const links = [
  ["/host", "Overview"],
  ["/host/properties", "Properties"],
  ["/host/builder", "Form Builder"],
  ["/host/forms", "My Forms"],
  ["/host/submissions", "Guest Submissions"],
  ["/host/checkins", "Check-in Management"],
  ["/host/analytics", "Analytics"],
  ["/host/settings", "Settings"],
];

export function HostApp({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(false);
  const [menu, setMenu] = useState(false);

  async function refresh() {
    const response = await fetch("/api/builder/session");
    const body = await response.json();
    setSession(response.ok && body.ok ? body : null);
    setReady(true);
  }

  useEffect(() => {
    void refresh();
  }, []);

  if (!ready) return <div className="grid min-h-screen place-items-center bg-[#f6f7f9] text-sm text-[#6b7280]">Loading workspace…</div>;
  if (!session) return <AuthScreen onSuccess={refresh} />;
  const bare = /\/host\/(builder|preview)\/.+/.test(pathname);
  if (bare) return <HostContext.Provider value={{ session, refresh }}>{children}</HostContext.Provider>;

  return (
    <HostContext.Provider value={{ session, refresh }}>
      <div className="min-h-screen bg-[#f6f7f9] text-[#121417] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className={`${open ? "fixed inset-0 z-40" : "hidden"} bg-white lg:static lg:block lg:border-r lg:border-[#e6e8ec]`}>
          <div className="flex h-16 items-center justify-between px-5">
            <Link href="/host" className="text-sm font-semibold tracking-tight">Aarya Check-in</Link>
            <button type="button" className="lg:hidden" onClick={() => setOpen(false)}>Close</button>
          </div>
          <nav className="space-y-1 px-3">
            {links.map(([href, label]) => {
              const active = href === "/host" ? pathname === "/host" : pathname.startsWith(href);
              return <Link key={href} href={href} onClick={() => setOpen(false)} className={`block rounded-xl px-3 py-2 text-sm ${active ? "bg-[#111827] text-white" : "text-[#374151] hover:bg-[#f3f4f6]"}`}>{label}</Link>;
            })}
          </nav>
        </aside>
        <div className="min-w-0">
          <header className="flex h-16 items-center justify-between border-b border-[#e6e8ec] bg-white px-4">
            <button type="button" className="h-9 rounded-lg border px-3 text-sm lg:hidden" onClick={() => setOpen(true)}>Menu</button>
            <p className="hidden text-sm text-[#6b7280] lg:block">{session.org.name}</p>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={() => { setNotes((value) => !value); setMenu(false); }}>Notifications</button>
                {notes ? (
                  <div className="absolute right-0 z-20 mt-2 w-80 rounded-2xl border border-[#e6e8ec] bg-white p-3 shadow-sm">
                    {session.notifications.length === 0 ? <p className="text-sm text-[#6b7280]">No notifications yet.</p> : session.notifications.map((item) => (
                      <Link key={item.id} href={item.href} className="block rounded-xl px-2 py-2 hover:bg-[#f8f9fb]" onClick={() => setNotes(false)}>
                        <span className="block text-sm font-medium">{item.title}</span>
                        <span className="block text-xs text-[#6b7280]">{item.body}</span>
                      </Link>
                    ))}
                    <button type="button" className="mt-2 text-xs text-[#6b7280]" onClick={() => void fetch("/api/builder/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "read" }) }).then(refresh)}>Mark read</button>
                  </div>
                ) : null}
              </div>
              <div className="relative">
                <button type="button" className="h-9 rounded-full bg-[#111827] px-3 text-sm text-white" onClick={() => { setMenu((value) => !value); setNotes(false); }}>{session.user.name}</button>
                {menu ? (
                  <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-[#e6e8ec] bg-white p-2 text-sm shadow-sm">
                    <p className="px-2 py-1 text-xs text-[#6b7280]">{session.user.email}</p>
                    <Link href="/host/settings" className="block rounded-lg px-2 py-2 hover:bg-[#f8f9fb]" onClick={() => setMenu(false)}>Account settings</Link>
                    <button type="button" className="block w-full rounded-lg px-2 py-2 text-left hover:bg-[#f8f9fb]" onClick={() => void fetch("/api/builder/session", { method: "DELETE" }).then(() => { setSession(null); router.push("/host"); })}>Log out</button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <div className="p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </HostContext.Provider>
  );
}

function AuthScreen({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const response = await fetch("/api/builder/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: mode,
        name: data.get("name"),
        organization: data.get("organization"),
        email: data.get("email"),
        password: data.get("password"),
      }),
    });
    const body = await response.json();
    setPending(false);
    if (!response.ok || !body.ok) {
      setError(body.error || "Could not sign in.");
      return;
    }
    await onSuccess();
  }
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-[#e6e8ec] bg-white p-8">
        <p className="text-sm text-[#6b7280]">Aarya Check-in</p>
        <h1 className="mt-2 text-2xl font-semibold">{mode === "signup" ? "Create your host account" : "Welcome back"}</h1>
        <div className="mt-6 space-y-3">
          {mode === "signup" ? <input name="name" required placeholder="Your name" className="h-11 w-full rounded-xl border px-3" /> : null}
          {mode === "signup" ? <input name="organization" required placeholder="Business name" className="h-11 w-full rounded-xl border px-3" /> : null}
          <input name="email" type="email" required placeholder="Email" className="h-11 w-full rounded-xl border px-3" />
          <input name="password" type="password" required minLength={8} placeholder="Password" className="h-11 w-full rounded-xl border px-3" />
        </div>
        {error ? <p className="mt-3 text-sm text-[#b42318]">{error}</p> : null}
        <button disabled={pending} className="mt-5 h-11 w-full rounded-full bg-[#111827] text-sm text-white">{pending ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
        <button type="button" className="mt-3 text-sm text-[#4b5563]" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>{mode === "signup" ? "I already have an account" : "Create an account"}</button>
      </form>
    </main>
  );
}
