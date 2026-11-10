"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AGE_GROUPS, GENDERS, NATIONALITIES, PURPOSES } from "@/lib/check-in/options";
import { EMPTY_FILTERS, PAGE_SIZE, type CheckInFilters, type CheckInView, type FileView } from "@/lib/webcheckin/types";
import { filtersFromSearchParams } from "@/lib/webcheckin/query";

type ListResponse = {
  ok: boolean;
  error?: string;
  page: number;
  pageSize: number;
  total: number;
  records: CheckInView[];
};

export function AdminConsole({ initialAuthed }: { initialAuthed: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(() => filtersFromSearchParams(new URLSearchParams(searchParams.toString())), [searchParams]);
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const [authed, setAuthed] = useState(initialAuthed);
  const [draft, setDraft] = useState<CheckInFilters>(filters);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(initialAuthed);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [selected, setSelected] = useState<CheckInView | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filtersOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!filterMenuRef.current?.contains(event.target as Node)) setFiltersOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [filtersOpen]);

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const load = useCallback(async () => {
    if (!authed) return;
    setLoading(true);
    setError("");
    const params = new URLSearchParams(searchParams.toString());
    const response = await fetch(`/api/webcheckin/records?${params.toString()}`);
    const body = (await response.json()) as ListResponse;
    if (response.status === 401) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    if (!response.ok || !body.ok) {
      setError(body.error || "Could not load records.");
      setData(null);
    } else {
      setData(body);
    }
    setLoading(false);
  }, [authed, searchParams]);

  useEffect(() => {
    void load();
  }, [load]);

  function apply() {
    const params = new URLSearchParams();
    (Object.keys(EMPTY_FILTERS) as (keyof CheckInFilters)[]).forEach((key) => {
      const value = draft[key].trim();
      if (value) params.set(key, value);
    });
    setSelected(null);
    setFiltersOpen(false);
    router.replace(params.size ? `/webcheckin/admin?${params.toString()}` : "/webcheckin/admin");
  }

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage > 1) params.set("page", String(nextPage));
    else params.delete("page");
    setSelected(null);
    router.replace(params.size ? `/webcheckin/admin?${params.toString()}` : "/webcheckin/admin");
  }

  function clearFilters() {
    setDraft(EMPTY_FILTERS);
    setSelected(null);
    router.replace("/webcheckin/admin");
  }

  async function exportSheet() {
    setExporting(true);
    setError("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    const response = await fetch(`/api/webcheckin/export?${params.toString()}`);
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(body.error || "Could not export.");
      setExporting(false);
      return;
    }
    const blob = await response.blob();
    const count = response.headers.get("X-Export-Count") || "";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const disposition = response.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="([^"]+)"/);
    link.href = url;
    link.download = match?.[1] || "aarya-webcheckin.xlsx";
    link.click();
    URL.revokeObjectURL(url);
    if (count === "0") setError("Export downloaded with the column headers. No rows matched these filters.");
    setExporting(false);
  }

  async function signOut() {
    await fetch("/api/webcheckin/session", { method: "DELETE" });
    setAuthed(false);
    setData(null);
    setSelected(null);
  }

  if (!authed) {
    return <SignIn onSuccess={() => setAuthed(true)} />;
  }

  const total = data?.total || 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="min-h-screen bg-[#F7F5F1] text-[#1C2B33]">
      <header className="border-b border-[#E6E0D6] bg-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <p className="font-display text-[26px] leading-none text-[#A8452B]">Web check-in</p>
          <button type="button" onClick={() => void signOut()} className="h-9 rounded-full border border-[#E4DDD2] px-4 text-[13px] text-[#5E7480]">
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
        <div className="flex justify-end">
          <div ref={filterMenuRef} className="relative flex items-center gap-2">
            <button
              type="button"
              aria-label="Filters"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
              className={`relative grid size-9 place-items-center rounded-full border ${filtersOpen ? "border-[#2E6A5F] text-[#2E6A5F]" : "border-[#E4DDD2] text-[#5E7480]"}`}
            >
              <FilterIcon />
              {Object.values(filters).some(Boolean) ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#2E6A5F]" /> : null}
            </button>
            <button type="button" disabled={exporting} onClick={() => void exportSheet()} className="h-9 rounded-full border border-[#2E6A5F] px-4 text-[13px] text-[#2E6A5F] disabled:opacity-60">
              {exporting ? "Preparing…" : "Export Excel"}
            </button>
            {filtersOpen ? (
              <div className="absolute right-0 top-12 z-10 w-[min(92vw,640px)] rounded-2xl border border-[#E6E0D6] bg-white p-4 shadow-lg">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextFilter label="Search" value={draft.search} onChange={(search) => setDraft({ ...draft, search })} />
                  </div>
                  <SelectFilter label="Gender" value={draft.gender} options={GENDERS} onChange={(gender) => setDraft({ ...draft, gender })} />
                  <SelectFilter label="Purpose of stay" value={draft.purposeOfStay} options={PURPOSES} onChange={(purposeOfStay) => setDraft({ ...draft, purposeOfStay })} />
                  <SelectFilter label="Age group" value={draft.ageGroup} options={AGE_GROUPS} onChange={(ageGroup) => setDraft({ ...draft, ageGroup })} />
                  <SelectFilter label="Nationality" value={draft.nationality} options={NATIONALITIES} onChange={(nationality) => setDraft({ ...draft, nationality })} />
                  <DateFilter label="Arrival from" value={draft.arrivalFrom} onChange={(arrivalFrom) => setDraft({ ...draft, arrivalFrom })} />
                  <DateFilter label="Departure to" value={draft.departureTo} onChange={(departureTo) => setDraft({ ...draft, departureTo })} />
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button type="button" onClick={clearFilters} className="h-9 rounded-full border border-[#E4DDD2] px-4 text-[13px]">
                    Clear
                  </button>
                  <button type="button" onClick={apply} className="h-9 rounded-full bg-[#2E6A5F] px-4 text-[13px] text-white">
                    Apply
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {error ? <p className="mt-4 rounded-xl bg-[#FDEEEC] px-4 py-3 text-[13px] text-[#8C3A2A]">{error}</p> : null}

        <section className="mt-4 overflow-hidden rounded-2xl border border-[#E6E0D6] bg-white">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] px-4 py-3 text-[13px] text-[#667784]">
            <p>{loading ? "Loading records…" : total === 0 ? "No records match these filters." : `Showing ${from}–${to} of ${total}`}</p>
            <p>{PAGE_SIZE} per page</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-[13px]">
              <thead className="bg-[#FBFAF7] text-[12px] uppercase tracking-wide text-[#7A8794]">
                <tr>
                  {["Submitted", "Name", "Gender", "Purpose", "Nationality", "Arrival", "Departure", "Contact", ""].map((heading) => (
                    <th key={heading || "action"} className="px-4 py-3 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.records || []).map((record) => (
                  <tr key={record.id} className="border-t border-[#F1ECE4]">
                    <td className="whitespace-nowrap px-4 py-3 text-[#5E7480]">{record.submittedDate}</td>
                    <td className="px-4 py-3 font-medium">
                      {record.firstName} {record.lastName}
                    </td>
                    <td className="px-4 py-3">{record.gender}</td>
                    <td className="px-4 py-3">{record.purposeOfStay}</td>
                    <td className="px-4 py-3">{record.nationality}</td>
                    <td className="whitespace-nowrap px-4 py-3">{record.arrivalDate}</td>
                    <td className="whitespace-nowrap px-4 py-3">{record.departureDate}</td>
                    <td className="whitespace-nowrap px-4 py-3">{record.contactDisplay}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => setSelected(record)} className="text-[#2E6A5F] underline-offset-2 hover:underline">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[#EFEAE2] px-4 py-3">
            <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)} className="h-9 rounded-full border border-[#E4DDD2] px-4 text-[13px] disabled:opacity-40">
              Previous
            </button>
            <p className="text-[13px] text-[#667784]">
              Page {Math.min(page, pageCount)} of {pageCount}
            </p>
            <button type="button" disabled={page >= pageCount} onClick={() => goToPage(page + 1)} className="h-9 rounded-full border border-[#E4DDD2] px-4 text-[13px] disabled:opacity-40">
              Next
            </button>
          </div>
        </section>
        <p className="mt-3 text-[12px] leading-relaxed text-[#8A8178]">
          The spreadsheet includes the filtered guest details and file names. Identity photos stay in this dashboard. The written flow lives in webcheckin/admin/FLOW.txt.
        </p>
      </main>

      {selected ? <RecordDrawer record={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}

function SignIn({ onSuccess }: { onSuccess: () => void }) {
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
    const body = (await response.json()) as { ok?: boolean; error?: string };
    setBusy(false);
    if (!response.ok || !body.ok) {
      setError(body.error || "Could not sign in.");
      return;
    }
    onSuccess();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F5F1] px-4">
      <form onSubmit={(event) => void submit(event)} className="w-full max-w-sm rounded-2xl border border-[#E6E0D6] bg-white p-6">
        <p className="font-display text-[28px] text-[#A8452B]">Web check-in</p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#667784]">Sign in to review guest submissions. Photos and identity details are not public.</p>
        <label className="mt-5 block text-[12px] text-[#5E7480]" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 h-10 w-full rounded-xl border border-[#E4DDD2] px-3 text-[14px] outline-none focus:border-[#2E6A5F]"
        />
        {error ? <p className="mt-3 text-[13px] text-[#8C3A2A]">{error}</p> : null}
        <button type="submit" disabled={busy || !password} className="mt-5 h-10 w-full rounded-full bg-[#2E6A5F] text-[14px] text-white disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
    </svg>
  );
}

function TextFilter({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-[12px] text-[#5E7480]">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-[#E4DDD2] bg-white px-3 text-[14px] text-[#1C2B33] outline-none focus:border-[#2E6A5F]" />
    </label>
  );
}

function DateFilter({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-[12px] text-[#5E7480]">
      {label}
      <input type="date" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-[#E4DDD2] bg-white px-3 text-[14px] text-[#1C2B33] outline-none focus:border-[#2E6A5F]" />
    </label>
  );
}

function SelectFilter({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <label className="block text-[12px] text-[#5E7480]">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-[#E4DDD2] bg-white px-3 text-[14px] text-[#1C2B33] outline-none focus:border-[#2E6A5F]">
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "yes" ? "Yes" : option === "no" ? "No" : option}
          </option>
        ))}
      </select>
    </label>
  );
}

function RecordDrawer({ record, onClose }: { record: CheckInView; onClose: () => void }) {
  const facts = [
    ["Submitted", record.submittedDate],
    ["Gender", record.gender],
    ["Purpose of stay", record.purposeOfStay],
    ["Age group", record.ageGroup],
    ["Nationality", record.nationality],
    ["Arrival", record.arrivalDate],
    ["Departure", record.departureDate],
    ["Contact", record.contactDisplay],
    ["WhatsApp same as contact", record.whatsappSameAsContact ? "Yes" : "No"],
    ["WhatsApp", record.whatsappDisplay],
    ["House rules accepted", record.houseRulesAccepted ? "Yes" : "No"],
  ];

  return (
    <div className="fixed inset-0 z-20 flex justify-end bg-[#1C2B33]/30" onClick={onClose}>
      <aside className="h-full w-full overflow-y-auto bg-[#F7F5F1] p-5 shadow-xl sm:max-w-xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] text-[#667784]">Guest record</p>
            <h2 className="font-display text-[28px] leading-tight text-[#1C2B33]">
              {record.firstName} {record.lastName}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="h-9 rounded-full border border-[#E4DDD2] bg-white px-4 text-[13px]">
            Close
          </button>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white px-3 py-2">
              <dt className="text-[11px] uppercase tracking-wide text-[#8A8178]">{label}</dt>
              <dd className="mt-1 text-[14px]">{value}</dd>
            </div>
          ))}
        </dl>
        <ImageGroup title="Aadhaar front" files={record.aadhaarFront} />
        <ImageGroup title="Aadhaar back" files={record.aadhaarBack} />
        <ImageGroup title="Live photo" files={record.livePhoto ? [record.livePhoto] : []} />
        <ImageGroup title="Signature" files={record.signature ? [record.signature] : []} />
        <ImageGroup title="Couple pictures" files={[record.couplePics?.pic1, record.couplePics?.pic2, record.couplePics?.pic3].filter((file): file is FileView => Boolean(file))} />
      </aside>
    </div>
  );
}

function ImageGroup({ title, files }: { title: string; files: FileView[] }) {
  if (!files.length) return null;
  return (
    <section className="mt-5">
      <h3 className="text-[13px] font-medium">{title}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {files.map((file) => (
          <a key={file.url} href={file.url} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl border border-[#E6E0D6] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={file.url} alt={file.name} className="h-36 w-full object-contain bg-[#FBFAF7]" />
            <p className="truncate px-2 py-1 text-[11px] text-[#667784]">{file.name}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
