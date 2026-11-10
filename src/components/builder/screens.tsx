"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { EditorForm, PublicForm, StayProperty } from "@/lib/builder/types";
import { GuestPortal } from "./GuestPortal";
import { useHost } from "./HostApp";

type FormSummary = { id: string; propertyId: string; title: string; slug: string; status: string; updatedAt: string; publishedAt: string | null; version: number };
type Row = { id: string; kind: string; formId: string; formTitle: string; propertyId: string; propertyName: string; guestName: string; bookingId: string; checkIn: string; checkOut: string; guestCount: number; email: string; createdAt: string; status: string; verification: string };

export function Overview() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [forms, setForms] = useState<FormSummary[]>([]);
  useEffect(() => {
    void Promise.all([fetch("/api/builder/submissions?pageSize=5").then((response) => response.json()), fetch("/api/builder/forms").then((response) => response.json())]).then(([submissions, formBody]) => {
      if (submissions.ok) {
        setStats(submissions.stats);
        setRows(submissions.rows);
      }
      if (formBody.ok) setForms(formBody.forms);
    });
  }, []);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-[#6b7280]">Create a property, build a check-in form, then share it with guests.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Forms" value={forms.length} />
        <Stat label="Submitted" value={(stats?.completed || 0) + (stats?.pending || 0)} />
        <Stat label="Today" value={stats?.today || 0} />
      </div>
      <div className="flex gap-2">
        <Link href="/host/properties" className="h-10 rounded-full bg-[#111827] px-4 text-sm leading-10 text-white">Add property</Link>
        <Link href="/host/builder" className="h-10 rounded-full border px-4 text-sm leading-10">Open form builder</Link>
      </div>
      <Panel title="Recent check-ins">
        {rows.length === 0 ? <Empty text="Submissions appear here after a guest completes a published form." /> : rows.map((row) => <p key={row.id} className="text-sm">{row.guestName || "Guest"} · {row.propertyName} · {row.status}</p>)}
      </Panel>
    </div>
  );
}

export function PropertiesScreen() {
  const [properties, setProperties] = useState<StayProperty[]>([]);
  const [error, setError] = useState("");
  async function load() {
    const body = await (await fetch("/api/builder/properties")).json();
    if (body.ok) setProperties(body.properties);
  }
  useEffect(() => { void load(); }, []);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const response = await fetch("/api/builder/properties", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.get("name"), city: data.get("city"), address: data.get("address") }) });
    const body = await response.json();
    if (!body.ok) setError(body.error);
    else {
      form.reset();
      await load();
    }
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Properties</h1>
      <form onSubmit={create} className="grid gap-2 rounded-2xl border border-[#e6e8ec] bg-white p-4 sm:grid-cols-4">
        <input name="name" required placeholder="Property name" className="h-11 rounded-xl border px-3" />
        <input name="city" placeholder="City" className="h-11 rounded-xl border px-3" />
        <input name="address" placeholder="Address" className="h-11 rounded-xl border px-3" />
        <button className="h-11 rounded-full bg-[#111827] text-sm text-white">Add property</button>
      </form>
      {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {properties.map((property) => <PropertyCard key={property.id} property={property} onChange={load} />)}
      </div>
      {properties.length === 0 ? <Empty text="Add the homestay, villa, or hotel this account manages." /> : null}
    </div>
  );
}

function PropertyCard({ property, onChange }: { property: StayProperty; onChange: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <article className="rounded-2xl border border-[#e6e8ec] bg-white p-4">
        <h2 className="font-medium">{property.name}</h2>
        <p className="text-sm text-[#6b7280]">{[property.address, property.city].filter(Boolean).join(", ") || "No address yet"}</p>
        <div className="mt-3 flex gap-2">
          <button type="button" className="text-sm" onClick={() => setEditing(true)}>Edit</button>
          <button type="button" className="text-sm text-[#b42318]" onClick={() => void fetch(`/api/builder/properties/${property.id}`, { method: "DELETE" }).then(async (response) => { const body = await response.json(); if (!body.ok) alert(body.error); else await onChange(); })}>Delete</button>
        </div>
      </article>
    );
  }
  return (
    <form className="space-y-2 rounded-2xl border border-[#e6e8ec] bg-white p-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      void fetch(`/api/builder/properties/${property.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.get("name"), city: data.get("city"), address: data.get("address") }) }).then(onChange);
    }}>
      <input name="name" defaultValue={property.name} className="h-10 w-full rounded-lg border px-2" />
      <input name="city" defaultValue={property.city} className="h-10 w-full rounded-lg border px-2" />
      <input name="address" defaultValue={property.address} className="h-10 w-full rounded-lg border px-2" />
      <button className="h-9 rounded-full bg-[#111827] px-3 text-sm text-white">Save</button>
    </form>
  );
}

export function FormsScreen() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [properties, setProperties] = useState<StayProperty[]>([]);
  const [error, setError] = useState("");
  async function load() {
    const [formBody, propertyBody] = await Promise.all([(await fetch("/api/builder/forms")).json(), (await fetch("/api/builder/properties")).json()]);
    if (formBody.ok) setForms(formBody.forms);
    if (propertyBody.ok) setProperties(propertyBody.properties);
  }
  useEffect(() => { void load(); }, []);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/builder/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: data.get("title"), propertyId: data.get("propertyId"), template: data.get("template") }) });
    const body = await response.json();
    if (!body.ok) setError(body.error);
    else window.location.href = `/host/builder/${body.form.id}`;
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My forms</h1>
      {properties.length === 0 ? <Empty text="Create a property before starting a form." /> : (
        <form onSubmit={create} className="grid gap-2 rounded-2xl border border-[#e6e8ec] bg-white p-4 md:grid-cols-4">
          <input name="title" required placeholder="Form title" className="h-11 rounded-xl border px-3" />
          <select name="propertyId" className="h-11 rounded-xl border px-3">{properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}</select>
          <select name="template" className="h-11 rounded-xl border px-3"><option value="checkin">Guest check-in template</option><option value="blank">Blank form</option></select>
          <button className="h-11 rounded-full bg-[#111827] text-sm text-white">Create form</button>
        </form>
      )}
      {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
      <div className="grid gap-3">
        {forms.map((form) => (
          <article key={form.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e8ec] bg-white p-4">
            <div>
              <h2 className="font-medium">{form.title}</h2>
              <p className="text-sm text-[#6b7280]">{form.status} · /checkin/{form.slug}</p>
            </div>
            <div className="flex gap-2 text-sm">
              <Link href={`/host/builder/${form.id}`}>Edit</Link>
              <button type="button" onClick={() => void fetch(`/api/builder/forms/${form.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: form.status === "published" ? "unpublish" : "publish" }) }).then(load)}>{form.status === "published" ? "Unpublish" : "Publish"}</button>
              <button type="button" onClick={() => void navigator.clipboard.writeText(`${window.location.origin}/checkin/${form.slug}`)}>Copy URL</button>
              <button type="button" className="text-[#b42318]" onClick={() => void fetch(`/api/builder/forms/${form.id}`, { method: "DELETE" }).then(load)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function SubmissionsScreen({ preset }: { preset?: "today" | "upcoming" }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [properties, setProperties] = useState<StayProperty[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(tomorrowDate);

  async function load(nextPage = page) {
    const params = new URLSearchParams({ page: String(nextPage), pageSize: "8" });
    if (query) params.set("q", query);
    if (status) params.set("status", status);
    if (propertyId) params.set("propertyId", propertyId);
    if (preset === "today") params.set("on", today);
    if (preset === "upcoming") params.set("from", tomorrow);
    const body = await (await fetch(`/api/builder/submissions?${params.toString()}`)).json();
    if (body.ok) {
      setRows(body.rows);
      setStats(body.stats);
      setTotal(body.total);
      setPage(body.page);
    }
  }
  useEffect(() => { void load(1); void fetch("/api/builder/properties").then((response) => response.json()).then((body) => body.ok && setProperties(body.properties)); }, [query, status, propertyId, preset]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">{preset === "today" ? "Today's check-ins" : preset === "upcoming" ? "Upcoming check-ins" : "Guest submissions"}</h1>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total" value={stats.total || 0} />
        <Stat label="Verified" value={stats.completed || 0} />
        <Stat label="Incomplete" value={stats.incomplete || 0} />
        <Stat label="Pending" value={stats.pending || 0} />
        <Stat label="Today" value={stats.today || 0} />
        <Stat label="Upcoming" value={stats.upcoming || 0} />
      </div>
      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, booking, property" className="h-10 rounded-xl border px-3 text-sm" />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border px-3 text-sm">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Verified</option>
          <option value="incomplete">Incomplete</option>
          <option value="info_requested">Info requested</option>
        </select>
        <select value={propertyId} onChange={(event) => setPropertyId(event.target.value)} className="h-10 rounded-xl border px-3 text-sm">
          <option value="">All properties</option>
          {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
        </select>
        <a className="h-10 rounded-full border px-4 text-sm leading-10" href={`/api/builder/submissions?format=csv${query ? `&q=${encodeURIComponent(query)}` : ""}${status ? `&status=${status}` : ""}`}>Export CSV</a>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#e6e8ec] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b text-xs uppercase text-[#6b7280]"><tr>{["Guest", "Booking", "Property", "Check-in", "Check-out", "Guests", "Submitted", "Status", ""].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="px-3 py-3">{row.guestName || "—"}</td>
                <td className="px-3 py-3">{row.bookingId || "—"}</td>
                <td className="px-3 py-3">{row.propertyName}</td>
                <td className="px-3 py-3">{row.checkIn || "—"}</td>
                <td className="px-3 py-3">{row.checkOut || "—"}</td>
                <td className="px-3 py-3">{row.guestCount}</td>
                <td className="px-3 py-3">{row.createdAt.slice(0, 10)}</td>
                <td className="px-3 py-3 capitalize">{row.status.replaceAll("_", " ")}</td>
                <td className="px-3 py-3"><button type="button" className="underline" onClick={() => setOpen(row.id)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="p-6 text-sm text-[#6b7280]">No records match these filters.</p> : null}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => void load(page - 1)}>Previous</button>
        <span>Page {page} of {Math.max(1, Math.ceil(total / 8))}</span>
        <button type="button" disabled={page * 8 >= total} onClick={() => void load(page + 1)}>Next</button>
      </div>
      {open ? <RecordDrawer id={open} onClose={() => setOpen(null)} onChanged={() => void load()} /> : null}
    </div>
  );
}

function RecordDrawer({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => { void fetch(`/api/builder/submissions/${id}`).then((response) => response.json()).then((body) => body.ok && setDetail(body)); }, [id]);
  if (!detail) return null;
  const presented = (detail.presented as { label: string; value: string }[]) || [];
  const submission = detail.submission as { verification?: string; note?: string; termsAcceptedAt?: string; termsVersion?: string; createdAt?: string } | null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/20" onClick={onClose}>
      <aside className="h-full w-full max-w-lg overflow-auto bg-white p-5" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Guest record</h2><button type="button" onClick={onClose}>Close</button></div>
        <p className="mt-1 text-xs text-[#6b7280]">{submission?.createdAt || "Incomplete draft"} · {submission?.verification || "draft"} {submission?.termsAcceptedAt ? `· Terms ${submission.termsVersion} accepted` : ""}</p>
        <div className="mt-4 space-y-2 text-sm">
          {presented.map((item) => <p key={item.label}><span className="text-[#6b7280]">{item.label}: </span>{item.value || "—"}</p>)}
        </div>
        {submission?.note ? <p className="mt-4 rounded-xl bg-[#f8f9fb] p-3 text-sm">Request: {submission.note}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <a className="rounded-full border px-3 py-2" href={`/api/builder/submissions/${id}?format=pdf`}>Download PDF</a>
          <a className="rounded-full border px-3 py-2" href={`/api/builder/submissions/${id}?format=zip`}>Download documents</a>
          {submission ? <button type="button" className="rounded-full bg-[#111827] px-3 py-2 text-white" onClick={() => void fetch(`/api/builder/submissions/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify" }) }).then(() => { onChanged(); onClose(); })}>Mark verified</button> : null}
          <button type="button" className="rounded-full border px-3 py-2 text-[#b42318]" onClick={() => void fetch(`/api/builder/submissions/${id}`, { method: "DELETE" }).then(() => { onChanged(); onClose(); })}>Delete</button>
        </div>
        {submission ? (
          <form className="mt-4 space-y-2" onSubmit={(event) => { event.preventDefault(); void fetch(`/api/builder/submissions/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "request", note }) }).then(() => { onChanged(); onClose(); }); }}>
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ask the guest for a missing document or correction" className="min-h-20 w-full rounded-xl border px-3 py-2 text-sm" />
            <button className="h-9 rounded-full border px-3 text-sm">Request additional information</button>
          </form>
        ) : null}
      </aside>
    </div>
  );
}

export function CheckinsScreen() {
  const [tab, setTab] = useState<"today" | "upcoming">("today");
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" className={`h-9 rounded-full px-4 text-sm ${tab === "today" ? "bg-[#111827] text-white" : "border"}`} onClick={() => setTab("today")}>Today</button>
        <button type="button" className={`h-9 rounded-full px-4 text-sm ${tab === "upcoming" ? "bg-[#111827] text-white" : "border"}`} onClick={() => setTab("upcoming")}>Upcoming</button>
      </div>
      <SubmissionsScreen preset={tab} />
    </div>
  );
}

export function AnalyticsScreen() {
  const [data, setData] = useState<{ stats: Record<string, number>; byDay: { day: string; count: number }[]; byProperty: { name: string; count: number }[] } | null>(null);
  useEffect(() => { void fetch("/api/builder/submissions?view=analytics").then((response) => response.json()).then((body) => body.ok && setData(body)); }, []);
  if (!data) return <p className="text-sm text-[#6b7280]">Loading analytics…</p>;
  const max = Math.max(1, ...data.byDay.map((item) => item.count));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total" value={data.stats.total || 0} />
        <Stat label="Verified" value={data.stats.completed || 0} />
        <Stat label="Incomplete" value={data.stats.incomplete || 0} />
        <Stat label="Pending" value={data.stats.pending || 0} />
        <Stat label="Today" value={data.stats.today || 0} />
        <Stat label="Upcoming" value={data.stats.upcoming || 0} />
      </div>
      <Panel title="Submissions, last 14 days">
        <div className="flex h-40 items-end gap-2">
          {data.byDay.map((item) => <div key={item.day} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t bg-[#111827]" style={{ height: `${(item.count / max) * 100}%` }} /><span className="text-[10px] text-[#6b7280]">{item.day.slice(5)}</span></div>)}
        </div>
      </Panel>
      <Panel title="By property">
        {data.byProperty.length === 0 ? <Empty text="Publish a form and collect a check-in to see property totals." /> : data.byProperty.map((item) => <p key={item.name} className="text-sm">{item.name}: {item.count}</p>)}
      </Panel>
    </div>
  );
}

export function SettingsScreen() {
  const { session, refresh } = useHost();
  const [members, setMembers] = useState<{ name: string; email: string; role: string }[]>([]);
  const [audit, setAudit] = useState<{ id: string; action: string; target: string; at: string }[]>([]);
  const [message, setMessage] = useState("");
  useEffect(() => { void fetch("/api/builder/account").then((response) => response.json()).then((body) => { if (body.ok) { setMembers(body.members); setAudit(body.audit); } }); }, []);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <form className="space-y-3 rounded-2xl border border-[#e6e8ec] bg-white p-4" onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void fetch("/api/builder/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "profile", name: data.get("name"), organization: data.get("organization"), retentionDays: Number(data.get("retention")), currentPassword: data.get("current"), newPassword: data.get("next") }) }).then(async (response) => {
          const body = await response.json();
          setMessage(body.ok ? "Saved." : body.error);
          if (body.ok) await refresh();
        });
      }}>
        <input name="name" defaultValue={session.user.name} className="h-11 w-full rounded-xl border px-3" />
        <input name="organization" defaultValue={session.org.name} className="h-11 w-full rounded-xl border px-3" />
        <label className="block text-sm">Document retention (days)<input name="retention" type="number" min={7} max={3650} defaultValue={session.org.retentionDays} className="mt-1 h-11 w-full rounded-xl border px-3" /></label>
        <input name="current" type="password" placeholder="Current password" className="h-11 w-full rounded-xl border px-3" />
        <input name="next" type="password" placeholder="New password" className="h-11 w-full rounded-xl border px-3" />
        <button className="h-10 rounded-full bg-[#111827] px-4 text-sm text-white">Save account</button>
        {message ? <p className="text-sm">{message}</p> : null}
      </form>
      {session.user.role === "owner" ? (
        <form className="space-y-2 rounded-2xl border border-[#e6e8ec] bg-white p-4" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void fetch("/api/builder/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "invite", name: data.get("name"), email: data.get("email"), password: data.get("password"), role: data.get("role") }) }).then(async (response) => {
            const body = await response.json();
            setMessage(body.ok ? "Team member added." : body.error);
            if (body.ok) location.reload();
          });
        }}>
          <h2 className="font-medium">Team</h2>
          {members.map((member) => <p key={member.email} className="text-sm">{member.name} · {member.email} · {member.role}</p>)}
          <input name="name" required placeholder="Name" className="h-10 w-full rounded-lg border px-2" />
          <input name="email" type="email" required placeholder="Email" className="h-10 w-full rounded-lg border px-2" />
          <input name="password" required minLength={8} placeholder="Temporary password" className="h-10 w-full rounded-lg border px-2" />
          <select name="role" className="h-10 w-full rounded-lg border px-2"><option value="manager">Manager</option><option value="staff">Staff</option></select>
          <button className="h-9 rounded-full border px-3 text-sm">Add team member</button>
        </form>
      ) : null}
      <Panel title="Audit log">
        {audit.map((event) => <p key={event.id} className="text-xs text-[#4b5563]">{event.at.slice(0, 16).replace("T", " ")} · {event.action} · {event.target}</p>)}
      </Panel>
    </div>
  );
}

export function BuilderHome() {
  return <FormsScreen />;
}

export function PreviewScreen({ formId }: { formId: string }) {
  const [form, setForm] = useState<PublicForm | null>(null);
  useEffect(() => {
    void Promise.all([fetch(`/api/builder/forms/${formId}`).then((response) => response.json()), fetch("/api/builder/properties").then((response) => response.json())]).then(([formBody, propertyBody]) => {
      if (!formBody.ok) return;
      const editor = formBody.form as EditorForm;
      const property = (propertyBody.properties as StayProperty[] | undefined)?.find((item) => item.id === editor.propertyId);
      setForm({ id: editor.id, slug: editor.slug, propertyName: property?.name || "Property", propertyAddress: property?.address || "", version: editor.publishedVersion || 1, title: editor.title, welcome: editor.welcome, sections: editor.sections, rules: editor.rules, theme: editor.theme, settings: editor.settings });
    });
  }, [formId]);
  if (!form) return <p className="p-6 text-sm">Loading preview…</p>;
  return (
    <div>
      <div className="flex items-center justify-between bg-[#111827] px-4 py-2 text-sm text-white"><span>Preview — submissions are not stored</span><a href={`/host/builder/${formId}`}>Back to builder</a></div>
      <GuestPortal initialForm={form} preview />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-[#e6e8ec] bg-white p-4"><p className="text-xs text-[#6b7280]">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>;
}
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-2xl border border-[#e6e8ec] bg-white p-4"><h2 className="mb-3 font-medium">{title}</h2>{children}</section>;
}
function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-[#d9dee7] p-6 text-sm text-[#6b7280]">{text}</p>;
}
