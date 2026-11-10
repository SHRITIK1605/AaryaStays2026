"use client";

import { useEffect, useId, useRef, useState } from "react";
import { COUNTRY_CODES, type CountryCode } from "@/lib/check-in/options";

export type ImageValue = { id: string; name: string; dataUrl: string };

const fieldClass =
  "flex h-11 w-full items-center rounded-full border border-[#C9D8E2] bg-white px-4 text-[14px] text-[#1C2B33] outline-none transition focus-within:border-[#2F6F8F] focus-within:ring-2 focus-within:ring-[#2F6F8F]/15";

export function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <p className="mb-1.5 text-[13px] font-medium text-[#24566A]">
      {children}
      {required && <span className="text-[#C4483A]"> *</span>}
    </p>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12px] text-[#C4483A]">{message}</p>;
}

export function TextInput({
  value,
  onChange,
  placeholder,
  invalid,
  autoComplete,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  invalid?: boolean;
  autoComplete?: string;
}) {
  return (
    <input
      value={value}
      autoComplete={autoComplete}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className={`${fieldClass} placeholder:text-[#9AA8B2] ${invalid ? "border-[#C4483A]" : ""}`}
    />
  );
}

export function SelectField({
  value,
  onChange,
  options,
  placeholder = "Select",
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className={`${fieldClass} justify-between text-left ${invalid ? "border-[#C4483A]" : ""} ${value ? "" : "text-[#9AA8B2]"}`}
      >
        <span className="truncate">{value || placeholder}</span>
        <Chevron />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-[#E4EEF2] bg-white py-1.5 shadow-[0_12px_40px_rgba(36,78,94,0.14)]"
        >
          {options.map((option) => {
            const selected = option === value;
            return (
              <li key={option} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`flex w-full px-4 py-2.5 text-left text-[14px] hover:bg-[#F6F1E8] ${selected ? "font-medium text-[#A8452B]" : "text-[#1C2B33]"}`}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  {option}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function DateField({
  value,
  onChange,
  invalid,
  min,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  min?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = value ? parseIso(value) : null;
  const [cursor, setCursor] = useState(() => selected ?? new Date());

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [...Array(first).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setCursor(selected ?? new Date());
          setOpen((current) => !current);
        }}
        className={`${fieldClass} gap-2 text-left ${invalid ? "border-[#C4483A]" : ""} ${value ? "" : "text-[#9AA8B2]"}`}
      >
        <CalendarIcon />
        <span>{value ? formatDisplay(value) : "Select date"}</span>
      </button>
      {open && (
        <div className="absolute z-30 mt-2 w-[300px] rounded-2xl border border-[#E4EEF2] bg-white p-3 shadow-[0_12px_40px_rgba(36,78,94,0.14)]">
          <div className="mb-2 flex items-center justify-between px-1">
            <button type="button" className="grid size-8 place-items-center rounded-full text-[#24566A] hover:bg-[#F6F1E8]" onClick={() => setCursor(new Date(year, month - 1, 1))} aria-label="Previous month">
              ‹
            </button>
            <p className="font-display text-[16px] text-[#A8452B]">
              {cursor.toLocaleString("en-IN", { month: "long", year: "numeric" })}
            </p>
            <button type="button" className="grid size-8 place-items-center rounded-full text-[#24566A] hover:bg-[#F6F1E8]" onClick={() => setCursor(new Date(year, month + 1, 1))} aria-label="Next month">
              ›
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wide text-[#8A9AA3]">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (!day) return <span key={`empty-${index}`} />;
              const iso = toIso(new Date(year, month, day));
              const disabled = Boolean(min && iso < min);
              const active = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`h-9 rounded-full text-[13px] ${active ? "bg-[#A8452B] text-white" : "text-[#1C2B33] hover:bg-[#F6F1E8]"} ${disabled ? "cursor-not-allowed text-[#C5CED4] hover:bg-transparent" : ""}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function PhoneField({
  iso,
  number,
  onIso,
  onNumber,
  disabled,
  invalid,
}: {
  iso: string;
  number: string;
  onIso: (iso: string) => void;
  onNumber: (number: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const country = COUNTRY_CODES.find((item) => item.iso === iso) ?? COUNTRY_CODES[0];

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <div className={`${fieldClass} gap-0 px-0 ${invalid ? "border-[#C4483A]" : ""} ${disabled ? "bg-[#F7F4EF] text-[#8A9AA3]" : ""}`}>
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="flex h-full shrink-0 items-center gap-1 rounded-l-full pl-3 pr-2 text-[14px]"
        >
          <span aria-hidden>{country.flag}</span>
          <span>{country.dial}</span>
          <Chevron />
        </button>
        <input
          value={number}
          disabled={disabled}
          inputMode="tel"
          placeholder="Phone number"
          onChange={(event) => onNumber(event.target.value.replace(/[^\d\s-]/g, ""))}
          className="h-full min-w-0 flex-1 bg-transparent pr-4 outline-none placeholder:text-[#9AA8B2] disabled:cursor-not-allowed"
        />
      </div>
      {open && (
        <ul role="listbox" className="absolute z-30 mt-2 max-h-64 w-full min-w-[240px] overflow-auto rounded-2xl border border-[#E4EEF2] bg-white py-1.5 shadow-[0_12px_40px_rgba(36,78,94,0.14)]">
          {COUNTRY_CODES.map((item) => (
            <li key={item.iso} role="option" aria-selected={item.iso === iso}>
              <button
                type="button"
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[14px] hover:bg-[#F6F1E8] ${item.iso === iso ? "text-[#A8452B]" : "text-[#1C2B33]"}`}
                onClick={() => {
                  onIso(item.iso);
                  setOpen(false);
                }}
              >
                <span aria-hidden>{item.flag}</span>
                <span className="flex-1 truncate">{item.name}</span>
                <span className="text-[#5E7480]">{item.dial}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ImageField({
  images,
  onChange,
  max = 1,
  allowUpload,
  cameraFacing = "environment",
  invalid,
}: {
  images: ImageValue[];
  onChange: (images: ImageValue[]) => void;
  max?: number;
  allowUpload: boolean;
  cameraFacing?: "user" | "environment";
  invalid?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [localError, setLocalError] = useState("");

  async function addFiles(files: FileList | File[]) {
    const next = [...images];
    for (const file of Array.from(files)) {
      if (next.length >= max) break;
      if (!file.type.startsWith("image/")) {
        setLocalError("Only image files are accepted.");
        continue;
      }
      const dataUrl = await readFile(file);
      next.push({ id: crypto.randomUUID(), name: file.name || "photo.jpg", dataUrl });
    }
    if (next.length >= max) setLocalError("");
    onChange(next.slice(0, max));
  }

  return (
    <div>
      <div className={`rounded-2xl border border-dashed px-3 py-3 ${invalid ? "border-[#C4483A]" : "border-[#C9D5DE]"}`}>
        <div className="flex flex-col gap-2">
          {allowUpload && (
            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[#C9D8E2] bg-white px-3 py-2 text-center text-[13px] leading-tight text-[#2F6F8F] hover:bg-[#F7FBFD]">
              <UploadIcon />
              Upload file
            </button>
          )}
          <button type="button" onClick={() => setCameraOpen(true)} className="flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[#C9D8E2] bg-white px-3 py-2 text-center text-[13px] leading-tight text-[#2F6F8F] hover:bg-[#F7FBFD]">
            <CameraIcon />
            Capture image using webcam
          </button>
        </div>
        {allowUpload && (
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple={max > 1}
            className="hidden"
            onChange={(event) => {
              if (event.target.files) void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        )}
      </div>
      {images.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {images.map((image) => (
            <li key={image.id} className="relative">
              <img src={image.dataUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <button
                type="button"
                aria-label={`Remove ${image.name}`}
                onClick={() => onChange(images.filter((item) => item.id !== image.id))}
                className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#1C2B33] text-[11px] text-white"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {localError && <p className="mt-1.5 text-[12px] text-[#C4483A]">{localError}</p>}
      {cameraOpen && (
        <CameraDialog
          facing={cameraFacing}
          onClose={() => setCameraOpen(false)}
          onCapture={(dataUrl) => {
            const shot: ImageValue = { id: crypto.randomUUID(), name: "camera.jpg", dataUrl };
            onChange(max === 1 ? [shot] : [...images, shot].slice(0, max));
            setCameraOpen(false);
          }}
        />
      )}
    </div>
  );
}

function CameraDialog({
  facing,
  onClose,
  onCapture,
}: {
  facing: "user" | "environment";
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [message, setMessage] = useState("Opening camera…");

  useEffect(() => {
    let cancelled = false;
    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMessage("This browser does not support camera capture.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setMessage("");
      } catch {
        setMessage("Camera permission was denied. Allow camera access in the browser and try again.");
      }
    }
    void start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [facing]);

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0);
    onCapture(canvas.toDataURL("image/jpeg", 0.92));
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#1C2B33]/45 p-4" role="dialog" aria-modal="true" aria-label="Camera">
      <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-[0_20px_60px_rgba(28,43,51,0.25)]">
        <p className="font-display text-[22px] text-[#A8452B]">Camera</p>
        <div className="mt-3 overflow-hidden rounded-2xl bg-[#1C2B33]">
          <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
        </div>
        {message && <p className="mt-3 text-[14px] text-[#C4483A]">{message}</p>}
        <div className="mt-4 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="h-10 rounded-full border border-[#C9D8E2] px-5 text-[14px] text-[#24566A]">
            Cancel
          </button>
          <button type="button" onClick={capture} disabled={Boolean(message)} className="h-10 rounded-full bg-[#A8452B] px-5 text-[14px] text-white disabled:opacity-50">
            Capture
          </button>
        </div>
      </div>
    </div>
  );
}

export function SignaturePad({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (dataUrl: string) => void;
  invalid?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    context.scale(ratio, ratio);
    context.lineWidth = 2;
    context.lineCap = "round";
    context.strokeStyle = "#1C2B33";
    if (value) {
      const image = new Image();
      image.onload = () => context.drawImage(image, 0, 0, rect.width, rect.height);
      image.src = value;
    }
  }, [value]);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function start(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    context.fillStyle = "#1C2B33";
    context.beginPath();
    context.arc(x, y, Math.max(context.lineWidth, 2) / 2, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x, y);
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (canvas) onChange(canvas.toDataURL("image/png"));
  }

  function clear() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  }

  return (
    <div>
      <div className={`relative h-36 overflow-hidden rounded-xl border bg-white ${invalid ? "border-[#C4483A]" : "border-[#E3E8EE]"}`}>
        {!value && <span className="pointer-events-none absolute inset-0 grid place-items-center text-[13px] text-[#9AA8B2]">E-Signature Pad</span>}
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
        />
      </div>
      <div className="mt-2 flex justify-end">
        <button type="button" onClick={clear} className="text-[13px] font-medium text-[#2F6F8F]">
          Clear
        </button>
      </div>
    </div>
  );
}

export function countryByIso(iso: string): CountryCode {
  return COUNTRY_CODES.find((item) => item.iso === iso) ?? COUNTRY_CODES[0];
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-[#5E7480]">
      <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0 text-[#5E7480]">
      <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2 6.5h12M5 2v2.5M11 2v2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8 11V3.5M5.5 6 8 3.5 10.5 6M3 12.5h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2.5 5.5h2l1-1.5h5l1 1.5h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="9" r="2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDisplay(value: string) {
  return parseIso(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
