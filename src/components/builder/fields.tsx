"use client";

import { useMemo, useRef, useState } from "react";
import { fieldRequired, fieldVisibility } from "@/lib/builder/logic";
import type { AddressAnswer, FileAnswer, FormField, FormTheme, GuestAnswer, LogicRule } from "@/lib/builder/types";
import type { Issue } from "@/lib/builder/validate";
import { SignaturePad } from "./SignaturePad";

export function safeMediaUrl(value: string) {
  if (!value) return "";
  if (value.startsWith("/api/builder/files/")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return "";
  }
  return "";
}

function videoEmbed(value: string) {
  const url = safeMediaUrl(value);
  if (!url) return "";
  const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([\w-]{6,})/);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return "";
}

export function FieldBlock({
  field,
  value,
  answers,
  rules,
  onChange,
  upload,
  issues,
  theme,
  disabled,
}: {
  field: FormField;
  value: unknown;
  answers: Record<string, unknown>;
  rules: LogicRule[];
  onChange: (value: unknown) => void;
  upload?: (file: File) => Promise<FileAnswer>;
  issues: Issue[];
  theme: FormTheme;
  disabled?: boolean;
}) {
  if (!fieldVisibility(field, rules, answers)) return null;
  const required = fieldRequired(field, rules, answers);
  const problem = issues.find((issue) => issue.path === field.id || issue.path.startsWith(`${field.id}.`));
  const radius = theme.radius;
  const inputClass = theme.inputStyle === "filled" ? "border-transparent bg-black/5" : "border-[#d9dee7] bg-white";

  if (field.type === "heading") return <h3 className="text-xl font-semibold">{field.label}</h3>;
  if (field.type === "description") return <p className="text-sm leading-6 text-[#4b5563]">{field.content || field.label}</p>;
  if (field.type === "info") return <div className="rounded-xl border border-[#e6e8ec] bg-white/70 px-4 py-3 text-sm leading-6">{field.content || field.description}</div>;
  if (field.type === "divider") return <hr className="border-[#e6e8ec]" />;
  if (field.type === "image") {
    const src = safeMediaUrl(field.imageUrl);
    return src ? <img src={src} alt={field.label} className="max-h-64 w-full rounded-xl object-cover" /> : <div className="rounded-xl border border-dashed border-[#d9dee7] px-4 py-8 text-center text-sm text-[#6b7280]">Image</div>;
  }
  if (field.type === "video") {
    const src = videoEmbed(field.videoUrl);
    return src ? <iframe title={field.label} src={src} className="aspect-video w-full rounded-xl" allow="encrypted-media; picture-in-picture" /> : <p className="text-sm text-[#6b7280]">Add a YouTube or Vimeo link.</p>;
  }
  if (field.type === "calculated") return <p className="text-sm"><span className="font-medium">{field.label}: </span>{String(value || "—")}</p>;
  if (field.type === "hidden") return null;

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {field.label}
        {required ? <span className="text-[#b42318]"> *</span> : null}
      </label>
      {field.description ? <p className="mb-2 text-sm text-[#6b7280]">{field.description}</p> : null}
      {field.type === "long_text" || field.type === "terms" ? (
        field.type === "terms" ? <Terms field={field} value={value === true} onChange={onChange} disabled={disabled} /> : <textarea value={typeof value === "string" ? value : ""} placeholder={field.placeholder} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={`min-h-28 w-full border px-3 py-2 outline-none ${inputClass}`} style={{ borderRadius: radius }} />
      ) : null}
      {field.type === "consent" ? <Terms field={field} value={value === true} onChange={onChange} disabled={disabled} /> : null}
      {["short_text", "email", "phone", "url", "number", "hidden"].includes(field.type) ? (
        <input
          type={field.type === "number" ? "number" : field.type === "email" ? "email" : field.type === "phone" ? "tel" : field.type === "url" ? "url" : "text"}
          value={value == null ? "" : String(value)}
          placeholder={field.placeholder}
          disabled={disabled}
          min={field.type === "number" ? field.minLength ?? undefined : undefined}
          max={field.type === "number" ? field.maxLength ?? undefined : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 w-full border px-3 outline-none ${inputClass}`}
          style={{ borderRadius: radius }}
        />
      ) : null}
      {field.type === "date" || field.type === "time" || field.type === "datetime" ? (
        <input type={field.type === "datetime" ? "datetime-local" : field.type} value={typeof value === "string" ? value : ""} min={field.minDate || undefined} max={field.maxDate || undefined} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={`h-11 w-full border px-3 outline-none ${inputClass}`} style={{ borderRadius: radius }} />
      ) : null}
      {field.type === "dropdown" || field.type === "nationality" || field.type === "room" ? (
        <SelectField field={field} value={typeof value === "string" ? value : ""} onChange={onChange} disabled={disabled} className={inputClass} radius={radius} />
      ) : null}
      {field.type === "multiple_choice" ? (
        <div className="space-y-2">
          {field.options.map((option) => (
            <label key={option.id} className="flex items-center gap-2 text-sm">
              <input type="radio" name={field.id} checked={value === option.value} disabled={disabled} onChange={() => onChange(option.value)} />
              {option.label}
            </label>
          ))}
        </div>
      ) : null}
      {field.type === "checkboxes" ? (
        <div className="space-y-2">
          {field.options.map((option) => {
            const selected = Array.isArray(value) ? value.map(String) : [];
            return (
              <label key={option.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  disabled={disabled}
                  onChange={(event) => {
                    const next = event.target.checked ? [...selected, option.value] : selected.filter((item) => item !== option.value);
                    if (field.maxSelections != null && next.length > field.maxSelections) return;
                    onChange(next);
                  }}
                />
                {option.label}
              </label>
            );
          })}
        </div>
      ) : null}
      {field.type === "address" ? <AddressField value={value} onChange={onChange} disabled={disabled} className={inputClass} radius={radius} /> : null}
      {field.type === "document" || field.type === "camera" ? (
        <FileField field={field} value={Array.isArray(value) ? (value as FileAnswer[]) : []} onChange={onChange} upload={upload} disabled={disabled} />
      ) : null}
      {field.type === "signature" ? (
        <div>
          <SignaturePad
            radius={radius}
            disabled={disabled || !field.clearable}
            onChange={(blob) => {
              if (!blob) {
                onChange(null);
                return;
              }
              if (!upload) return;
              const file = new File([blob], "signature.png", { type: "image/png" });
              void upload(file).then(onChange);
            }}
          />
          {value && typeof value === "object" && value && "name" in (value as FileAnswer) ? <p className="mt-1 text-xs text-[#067647]">Signature saved</p> : null}
        </div>
      ) : null}
      {field.type === "guests" ? (
        <GuestRepeater field={field} value={value} rules={rules} onChange={onChange} upload={upload} issues={issues} theme={theme} disabled={disabled} />
      ) : null}
      {field.instructions ? <p className="mt-1 text-xs text-[#6b7280]">{field.instructions}</p> : null}
      {problem ? <p className="mt-1 text-sm text-[#b42318]">{problem.message}</p> : null}
    </div>
  );
}

function Terms({ field, value, onChange, disabled }: { field: FormField; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex items-start gap-3 rounded-xl border border-[#e6e8ec] bg-white px-3 py-3 text-sm leading-6">
      <input type="checkbox" className="mt-1" checked={value} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span>{field.content || field.label}</span>
    </label>
  );
}

function SelectField({ field, value, onChange, disabled, className, radius }: { field: FormField; value: string; onChange: (value: string) => void; disabled?: boolean; className: string; radius: number }) {
  const [query, setQuery] = useState("");
  const options = field.searchable ? field.options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase())) : field.options;
  return (
    <div className="space-y-2">
      {field.searchable ? <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search options" className={`h-10 w-full border px-3 text-sm outline-none ${className}`} style={{ borderRadius: radius }} /> : null}
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={`h-11 w-full border px-3 outline-none ${className}`} style={{ borderRadius: radius }}>
        <option value="">{field.placeholder || "Select"}</option>
        {options.map((option) => (
          <option key={option.id} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

function AddressField({ value, onChange, disabled, className, radius }: { value: unknown; onChange: (value: AddressAnswer) => void; disabled?: boolean; className: string; radius: number }) {
  const address = (value || {}) as Partial<AddressAnswer>;
  const set = (key: keyof AddressAnswer, next: string) => onChange({ line1: address.line1 || "", line2: address.line2 || "", city: address.city || "", region: address.region || "", postal: address.postal || "", country: address.country || "", [key]: next });
  const fieldClass = `h-11 w-full border px-3 outline-none ${className}`;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input className={`${fieldClass} sm:col-span-2`} style={{ borderRadius: radius }} placeholder="Address line 1" disabled={disabled} value={address.line1 || ""} onChange={(event) => set("line1", event.target.value)} />
      <input className={`${fieldClass} sm:col-span-2`} style={{ borderRadius: radius }} placeholder="Address line 2" disabled={disabled} value={address.line2 || ""} onChange={(event) => set("line2", event.target.value)} />
      <input className={fieldClass} style={{ borderRadius: radius }} placeholder="City" disabled={disabled} value={address.city || ""} onChange={(event) => set("city", event.target.value)} />
      <input className={fieldClass} style={{ borderRadius: radius }} placeholder="State" disabled={disabled} value={address.region || ""} onChange={(event) => set("region", event.target.value)} />
      <input className={fieldClass} style={{ borderRadius: radius }} placeholder="Postal code" disabled={disabled} value={address.postal || ""} onChange={(event) => set("postal", event.target.value)} />
      <input className={fieldClass} style={{ borderRadius: radius }} placeholder="Country" disabled={disabled} value={address.country || ""} onChange={(event) => set("country", event.target.value)} />
    </div>
  );
}

function FileField({ field, value, onChange, upload, disabled }: { field: FormField; value: FileAnswer[]; onChange: (value: FileAnswer[]) => void; upload?: (file: File) => Promise<FileAnswer>; disabled?: boolean }) {
  const [error, setError] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const accept = field.accept.join(",");

  async function take(files: File[]) {
    if (!files.length || !upload) return;
    setError("");
    const next = [...value];
    for (const file of files) {
      if (next.length >= (field.maxFiles || 1)) break;
      if (file.size > field.maxFileSizeMb * 1024 * 1024) {
        setError(`${file.name} is larger than ${field.maxFileSizeMb} MB.`);
        continue;
      }
      try {
        next.push(await upload(file));
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Upload failed.");
      }
    }
    onChange(next);
  }

  async function openCamera(facing: "user" | "environment") {
    setError("");
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }).catch(() => null);
    if (!stream) {
      setError("Camera is unavailable. You can upload a photo instead.");
      return;
    }
    streamRef.current = stream;
    setCameraOn(true);
    requestAnimationFrame(() => {
      if (videoRef.current) videoRef.current.srcObject = stream;
    });
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  async function capture() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const context = canvas.getContext("2d");
    context?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", field.imageQuality || 0.82));
    closeCamera();
    if (!blob) return;
    await take([new File([blob], "photo.jpg", { type: "image/jpeg" })]);
  }

  return (
    <div className="space-y-2">
      <input type="file" accept={accept} multiple={field.multiple && field.type === "document"} disabled={disabled} capture={field.type === "camera" && !field.allowGallery ? field.cameraFacing === "user" ? "user" : "environment" : undefined} onChange={(event) => void take(Array.from(event.target.files || []))} className="block w-full text-sm" />
      {field.type === "camera" ? (
        <div className="flex flex-wrap gap-2">
          {field.cameraFacing !== "user" ? <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={() => void openCamera("environment")}>Back camera</button> : null}
          {field.cameraFacing !== "environment" ? <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={() => void openCamera("user")}>Front camera</button> : null}
        </div>
      ) : null}
      {cameraOn ? (
        <div className="space-y-2">
          <video ref={videoRef} autoPlay playsInline className="max-h-64 w-full rounded-xl bg-black" />
          <div className="flex gap-2">
            <button type="button" className="h-9 rounded-full bg-[#111827] px-4 text-sm text-white" onClick={() => void capture()}>Capture</button>
            <button type="button" className="h-9 rounded-full border px-4 text-sm" onClick={closeCamera}>Cancel</button>
          </div>
        </div>
      ) : null}
      {value.map((file) => (
        <div key={file.id} className="flex items-center justify-between rounded-lg border border-[#e6e8ec] px-3 py-2 text-sm">
          <span className="truncate">{file.name}</span>
          <button type="button" className="text-[#b42318]" onClick={() => onChange(value.filter((item) => item.id !== file.id))}>Remove</button>
        </div>
      ))}
      {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
    </div>
  );
}

function GuestRepeater({ field, value, rules, onChange, upload, issues, theme, disabled }: { field: FormField; value: unknown; rules: LogicRule[]; onChange: (value: GuestAnswer) => void; upload?: (file: File) => Promise<FileAnswer>; issues: Issue[]; theme: FormTheme; disabled?: boolean }) {
  const guest = useMemo<GuestAnswer>(() => {
    const record = (value || {}) as Partial<GuestAnswer>;
    return { primary: record.primary || {}, additional: Array.isArray(record.additional) ? record.additional : [] };
  }, [value]);
  const total = 1 + guest.additional.length;
  const patch = (next: GuestAnswer) => onChange(next);
  return (
    <div className="space-y-4">
      <GuestCard title="Primary guest" fields={field.primaryFields} answers={guest.primary} rules={rules} issues={issues} theme={theme} disabled={disabled} upload={upload} onChange={(primary) => patch({ ...guest, primary })} />
      {guest.additional.map((item, index) => (
        <GuestCard
          key={index}
          title={`Guest ${index + 2}`}
          fields={field.additionalFields}
          answers={item}
          rules={rules}
          issues={issues.filter((issue) => issue.path.includes(`.additional.${index}`))}
          theme={theme}
          disabled={disabled}
          upload={upload}
          onChange={(answers) => patch({ ...guest, additional: guest.additional.map((entry, entryIndex) => (entryIndex === index ? answers : entry)) })}
          onRemove={total > field.minItems ? () => patch({ ...guest, additional: guest.additional.filter((_entry, entryIndex) => entryIndex !== index) }) : undefined}
        />
      ))}
      {total < field.maxItems ? (
        <button type="button" className="h-10 rounded-full border border-dashed px-4 text-sm" onClick={() => patch({ ...guest, additional: [...guest.additional, {}] })} disabled={disabled}>
          + Add another guest
        </button>
      ) : null}
    </div>
  );
}

function GuestCard({ title, fields, answers, onChange, onRemove, rules, issues, theme, upload, disabled }: { title: string; fields: FormField[]; answers: Record<string, unknown>; onChange: (value: Record<string, unknown>) => void; onRemove?: () => void; rules: LogicRule[]; issues: Issue[]; theme: FormTheme; upload?: (file: File) => Promise<FileAnswer>; disabled?: boolean }) {
  return (
    <div className="space-y-3 rounded-2xl border border-[#e6e8ec] bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium">{title}</p>
        {onRemove ? <button type="button" className="text-sm text-[#b42318]" onClick={onRemove}>Remove</button> : null}
      </div>
      {fields.map((field) => (
        <FieldBlock key={field.id} field={field} value={answers[field.id]} answers={answers} rules={rules} issues={issues} theme={theme} disabled={disabled} upload={upload} onChange={(next) => onChange({ ...answers, [field.id]: next })} />
      ))}
    </div>
  );
}
