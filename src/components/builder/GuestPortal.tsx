"use client";

import { useEffect, useMemo, useState } from "react";
import { applyCalculated, visibleSections } from "@/lib/builder/logic";
import type { FileAnswer, FormSection, PublicForm } from "@/lib/builder/types";
import { validateForm, type Issue } from "@/lib/builder/validate";
import { FieldBlock, safeMediaUrl } from "./fields";

function guestToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return `gst_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function defaults(sections: FormSection[]) {
  const answers: Record<string, unknown> = {};
  sections.forEach((section) => {
    section.fields.forEach((field) => {
      if (!field.defaultValue) return;
      answers[field.id] = field.type === "checkboxes" ? [field.defaultValue] : field.defaultValue;
    });
  });
  return answers;
}

export function GuestPortal({
  slug,
  booking = "",
  accessKey = "",
  resume = "",
  initialForm,
  preview = false,
  embedded = false,
}: {
  slug?: string;
  booking?: string;
  accessKey?: string;
  resume?: string;
  initialForm?: PublicForm;
  preview?: boolean;
  embedded?: boolean;
}) {
  const [form, setForm] = useState<PublicForm | null>(initialForm || null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [token, setToken] = useState("");
  const [step, setStep] = useState(0);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initialForm);
  const [done, setDone] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (initialForm) return;
    if (!slug) return;
    const storageKey = `aarya-checkin:${slug}:${booking}`;
    const existing = resume || localStorage.getItem(storageKey) || guestToken();
    localStorage.setItem(storageKey, existing);
    setToken(existing);
    const params = new URLSearchParams();
    if (booking) params.set("b", booking);
    if (accessKey) params.set("k", accessKey);
    if (resume || existing) params.set("resume", resume || existing);
    void fetch(`/api/builder/public/${slug}?${params.toString()}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok || !body.ok) {
          setError(body.error || "This check-in form is unavailable.");
          setLoading(false);
          return;
        }
        const loaded = body.form as PublicForm;
        const starting = { ...defaults(loaded.sections), ...(body.draft?.answers || {}) };
        const bookingField = loaded.sections.flatMap((section) => section.fields).find((field) => field.role === "booking_id");
        if (booking && bookingField && !starting[bookingField.id]) starting[bookingField.id] = booking;
        setForm(loaded);
        setAnswers(starting);
        setStep(body.draft?.step || 0);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load this check-in form.");
        setLoading(false);
      });
  }, [slug, booking, accessKey, resume, initialForm]);

  useEffect(() => {
    if (!initialForm) return;
    setForm(initialForm);
    setLoading(false);
  }, [initialForm]);

  useEffect(() => {
    if (!initialForm) return;
    setAnswers(defaults(initialForm.sections));
    setToken(guestToken());
  }, [initialForm?.id]);

  const liveAnswers = useMemo(() => (form ? applyCalculated(form.sections, answers) : answers), [form, answers]);
  const sections = form ? visibleSections(form.sections, form.rules, liveAnswers) : [];
  const current = form?.settings.multiStep ? sections[Math.min(step, Math.max(sections.length - 1, 0))] : null;

  useEffect(() => {
    if (!form || !token || preview || !slug || !form.settings.allowSave) return;
    const timer = setTimeout(() => {
      void fetch(`/api/builder/public/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "draft", token, answers: liveAnswers, step, version: form.version, bookingId: booking, accessKey }),
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [liveAnswers, step, form, token, preview, slug, booking, accessKey]);

  async function upload(file: File): Promise<FileAnswer> {
    if (!form) throw new Error("Form is still loading.");
    const data = new FormData();
    data.set("file", file);
    data.set("formId", form.id);
    data.set("token", token);
    const response = await fetch("/api/builder/upload", { method: "POST", body: data });
    const body = await response.json();
    if (!response.ok || !body.ok) throw new Error(body.error || "Upload failed.");
    return body.file as FileAnswer;
  }

  function setField(id: string, value: unknown) {
    setAnswers((currentAnswers) => ({ ...currentAnswers, [id]: value }));
  }

  function validateCurrent() {
    if (!form) return false;
    const next = validateForm(form.sections, form.rules, liveAnswers, current ? [current.id] : undefined);
    setIssues(next);
    return next.length === 0;
  }

  async function submit() {
    if (!form) return;
    const next = validateForm(form.sections, form.rules, liveAnswers);
    setIssues(next);
    if (next.length) {
      setError("Please complete the required fields.");
      return;
    }
    if (preview || !slug) {
      setDone("preview");
      return;
    }
    setError("");
    const response = await fetch(`/api/builder/public/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit", token, answers: liveAnswers, version: form.version, bookingId: booking, accessKey }),
    });
    const body = await response.json();
    if (response.status === 422) {
      setIssues(body.issues || []);
      setError(body.error || "Please correct the form.");
      return;
    }
    if (!response.ok || !body.ok) {
      setError(body.error || "Could not submit.");
      return;
    }
    localStorage.removeItem(`aarya-checkin:${slug}:${booking}`);
    setDone(body.id);
  }

  if (loading) return <main className="grid min-h-screen place-items-center bg-[#f6f7f9] text-sm text-[#6b7280]">Loading check-in…</main>;
  if (error && !form) return <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-6 text-center"><p className="max-w-md text-sm leading-6">{error}</p></main>;
  if (!form) return null;
  if (done) {
    return (
      <main className="grid min-h-screen place-items-center px-6" style={{ background: form.theme.backgroundColor, fontFamily: fontStack(form.theme.fontFamily) }}>
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <p className="text-2xl font-semibold">You are checked in</p>
          <p className="mt-3 text-sm leading-6 text-[#4b5563]">{done === "preview" ? "This was a preview. Nothing was sent to the host." : `Reference ${done}. The property has your details.`}</p>
        </div>
      </main>
    );
  }

  const shown = current ? [current] : sections;
  const progress = sections.length ? Math.round(((Math.min(step, sections.length - 1) + 1) / sections.length) * 100) : 0;
  const buttonClass = form.theme.buttonStyle === "outline" ? "border bg-transparent" : "text-white";
  const buttonRadius = form.theme.buttonStyle === "pill" ? 999 : form.theme.radius;

  return (
    <main className={`${embedded ? "" : "min-h-screen"} px-4 py-8`} style={{ background: form.theme.backgroundImage ? `url(${safeMediaUrl(form.theme.backgroundImage)}) center/cover` : form.theme.backgroundColor, color: "#17202a", fontFamily: fontStack(form.theme.fontFamily), fontSize: form.theme.fontSize }}>
      <div className="mx-auto w-full max-w-xl overflow-hidden bg-white shadow-sm" style={{ borderRadius: form.theme.radius + 8 }}>
        {safeMediaUrl(form.theme.headerImage) ? <img src={safeMediaUrl(form.theme.headerImage)} alt="" className="h-36 w-full object-cover" /> : null}
        <div className="space-y-6 px-5 py-6 sm:px-8">
          <header>
            {safeMediaUrl(form.theme.logoUrl) ? <img src={safeMediaUrl(form.theme.logoUrl)} alt="" className="mb-4 h-10 w-auto" /> : null}
            <p className="text-xs uppercase tracking-[0.16em]" style={{ color: form.theme.secondaryColor }}>{form.propertyName}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{form.title}</h1>
            <p className="mt-2 text-sm leading-6 text-[#4b5563]">{form.welcome}</p>
            {form.propertyAddress ? <p className="mt-1 text-sm text-[#6b7280]">{form.propertyAddress}</p> : null}
          </header>
          {form.settings.multiStep ? (
            <div>
              <div className="mb-2 flex justify-between text-xs text-[#6b7280]"><span>Step {Math.min(step, sections.length - 1) + 1} of {sections.length}</span><span>{progress}%</span></div>
              <div className="h-1.5 rounded-full bg-[#eef0f3]"><div className="h-1.5 rounded-full" style={{ width: `${progress}%`, background: form.theme.primaryColor }} /></div>
            </div>
          ) : null}
          {shown.map((section) => (
            <section key={section.id} className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">{section.title}</h2>
                {section.description ? <p className="text-sm text-[#6b7280]">{section.description}</p> : null}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <div key={field.id} className={field.width === "half" ? "sm:col-span-1" : "sm:col-span-2"}>
                    <FieldBlock field={field} value={liveAnswers[field.id]} answers={liveAnswers} rules={form.rules} issues={issues} theme={form.theme} upload={upload} onChange={(value) => setField(field.id, value)} />
                  </div>
                ))}
              </div>
            </section>
          ))}
          {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
          {saved ? <p className="text-sm text-[#067647]">{saved}</p> : null}
          <div className="flex flex-wrap gap-2">
            {form.settings.multiStep && step > 0 ? <button type="button" className="h-11 rounded-full border px-5 text-sm" onClick={() => setStep((value) => Math.max(0, value - 1))}>Previous</button> : null}
            {form.settings.multiStep && step < sections.length - 1 ? (
              <button type="button" className={`h-11 px-5 text-sm ${buttonClass}`} style={{ background: form.theme.buttonStyle === "outline" ? "transparent" : form.theme.primaryColor, color: form.theme.buttonStyle === "outline" ? form.theme.primaryColor : "#fff", borderColor: form.theme.primaryColor, borderRadius: buttonRadius }} onClick={() => { if (validateCurrent()) setStep((value) => value + 1); }}>Next</button>
            ) : (
              <button type="button" className={`h-11 px-5 text-sm ${buttonClass}`} style={{ background: form.theme.buttonStyle === "outline" ? "transparent" : form.theme.primaryColor, color: form.theme.buttonStyle === "outline" ? form.theme.primaryColor : "#fff", borderColor: form.theme.primaryColor, borderRadius: buttonRadius }} onClick={() => void submit()}>Submit check-in</button>
            )}
            {form.settings.allowSave && !preview ? (
              <button
                type="button"
                className="h-11 px-4 text-sm text-[#4b5563]"
                onClick={() => {
                  const link = `${window.location.origin}/checkin/${form.slug}?resume=${token}${booking ? `&b=${encodeURIComponent(booking)}` : ""}${accessKey ? `&k=${accessKey}` : ""}`;
                  void navigator.clipboard.writeText(link);
                  setSaved("Progress is saved on this phone. The resume link is copied.");
                }}
              >
                Save and continue later
              </button>
            ) : null}
          </div>
          {form.theme.footer ? <p className="text-xs leading-5 text-[#6b7280]">{form.theme.footer}</p> : null}
        </div>
      </div>
    </main>
  );
}

function fontStack(font: string) {
  if (font === "Fraunces") return "var(--font-fraunces), Georgia, serif";
  if (font === "Georgia") return "Georgia, serif";
  return "var(--font-inter), system-ui, sans-serif";
}
