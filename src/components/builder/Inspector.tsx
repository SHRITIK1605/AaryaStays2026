"use client";

import type { ReactNode } from "react";
import { DISPLAY_TYPES, OPTION_TYPES } from "@/lib/builder/catalog";
import { createField, findField, option, uniqueName } from "@/lib/builder/factory";
import type { EditorForm, FieldOption, FormField, FormSection } from "@/lib/builder/types";

const ROLES = [
  ["", "Not mapped"],
  ["guest_name", "Guest name"],
  ["booking_id", "Booking ID"],
  ["check_in", "Check-in date"],
  ["check_out", "Check-out date"],
  ["guest_count", "Guest count"],
  ["email", "Email"],
  ["nationality", "Nationality"],
] as const;

export function Inspector({
  form,
  selected,
  onChange,
  onSelect,
}: {
  form: EditorForm;
  selected: { kind: "field" | "section"; id: string } | null;
  onChange: (form: EditorForm) => void;
  onSelect: (selection: { kind: "field" | "section"; id: string } | null) => void;
}) {
  if (!selected) return <aside className="p-4 text-sm text-[#6b7280]">Select a field or section to edit it.</aside>;
  if (selected.kind === "section") {
    const section = form.sections.find((item) => item.id === selected.id);
    if (!section) return <aside className="p-4 text-sm">Section not found.</aside>;
    return (
      <aside className="space-y-4 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-[#6b7280]">Section</p>
        <Field label="Title"><input className={input} value={section.title} onChange={(event) => patchSection(form, section.id, { title: event.target.value }, onChange)} /></Field>
        <Field label="Description"><textarea className={`${input} min-h-20`} value={section.description} onChange={(event) => patchSection(form, section.id, { description: event.target.value }, onChange)} /></Field>
        <Toggle label="Hidden until a rule shows it" checked={section.hidden} onChange={(hidden) => patchSection(form, section.id, { hidden }, onChange)} />
      </aside>
    );
  }
  const field = findField(form.sections, selected.id);
  if (!field) return <aside className="p-4 text-sm">Field not found.</aside>;
  const patch = (partial: Partial<FormField>) => {
    const next = { ...field, ...partial };
    if (partial.label && partial.name === undefined) next.name = uniqueName(form.sections, partial.label, field.id);
    onChange({ ...form, sections: replaceField(form.sections, field.id, next) });
  };
  const display = DISPLAY_TYPES.has(field.type);
  return (
    <aside className="space-y-4 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[#6b7280]">{field.type.replaceAll("_", " ")}</p>
      <Field label="Label"><input className={input} value={field.label} onChange={(event) => patch({ label: event.target.value })} /></Field>
      {!display ? <Field label="Internal name"><input className={input} value={field.name} onChange={(event) => patch({ name: uniqueName(form.sections, event.target.value, field.id) })} /></Field> : null}
      {!display && field.type !== "guests" && field.type !== "signature" && field.type !== "terms" && field.type !== "consent" ? <Field label="Placeholder"><input className={input} value={field.placeholder} onChange={(event) => patch({ placeholder: event.target.value })} /></Field> : null}
      <Field label="Description"><textarea className={`${input} min-h-16`} value={field.description} onChange={(event) => patch({ description: event.target.value })} /></Field>
      <Field label="Instructions"><input className={input} value={field.instructions} onChange={(event) => patch({ instructions: event.target.value })} /></Field>
      {!display && field.type !== "calculated" ? <Toggle label="Required" checked={field.required} onChange={(required) => patch({ required })} /> : null}
      {!display && !["document", "camera", "signature", "guests", "address", "checkboxes", "terms", "consent"].includes(field.type) ? <Field label="Default value"><input className={input} value={field.defaultValue} onChange={(event) => patch({ defaultValue: event.target.value })} /></Field> : null}
      <Toggle label="Hidden until a rule shows it" checked={field.hidden} onChange={(hidden) => patch({ hidden })} />
      <Field label="Width">
        <select className={input} value={field.width} onChange={(event) => patch({ width: event.target.value as FormField["width"] })}>
          <option value="full">Full width</option>
          <option value="half">Half width</option>
        </select>
      </Field>
      {["short_text", "long_text", "email", "phone", "url"].includes(field.type) ? (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Min characters"><input className={input} type="number" value={field.minLength ?? ""} onChange={(event) => patch({ minLength: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
          <Field label="Max characters"><input className={input} type="number" value={field.maxLength ?? ""} onChange={(event) => patch({ maxLength: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
        </div>
      ) : null}
      {field.type === "number" ? (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Minimum"><input className={input} type="number" value={field.minLength ?? ""} onChange={(event) => patch({ minLength: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
          <Field label="Maximum"><input className={input} type="number" value={field.maxLength ?? ""} onChange={(event) => patch({ maxLength: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
        </div>
      ) : null}
      {["short_text", "phone", "url"].includes(field.type) ? <Field label="Custom validation pattern"><input className={input} value={field.pattern} placeholder="Regular expression" onChange={(event) => patch({ pattern: event.target.value })} /></Field> : null}
      {!display ? <Field label="Custom error message"><input className={input} value={field.errorMessage} onChange={(event) => patch({ errorMessage: event.target.value })} /></Field> : null}
      {OPTION_TYPES.has(field.type) ? <OptionsEditor field={field} onChange={(options) => patch({ options })} onDefault={(defaultValue) => patch({ defaultValue })} /> : null}
      {field.type === "checkboxes" ? (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Min selections"><input className={input} type="number" value={field.minSelections ?? ""} onChange={(event) => patch({ minSelections: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
          <Field label="Max selections"><input className={input} type="number" value={field.maxSelections ?? ""} onChange={(event) => patch({ maxSelections: event.target.value === "" ? null : Number(event.target.value) })} /></Field>
        </div>
      ) : null}
      {(field.type === "dropdown" || field.type === "nationality" || field.type === "room") ? <Toggle label="Enable search" checked={field.searchable} onChange={(searchable) => patch({ searchable })} /> : null}
      {field.type === "document" || field.type === "camera" ? <FileSettings field={field} patch={patch} /> : null}
      {field.type === "camera" ? (
        <>
          <Field label="Camera">
            <select className={input} value={field.cameraFacing} onChange={(event) => patch({ cameraFacing: event.target.value as FormField["cameraFacing"] })}>
              <option value="environment">Back camera</option>
              <option value="user">Front camera</option>
              <option value="both">Front and back</option>
            </select>
          </Field>
          <Toggle label="Allow gallery upload" checked={field.allowGallery} onChange={(allowGallery) => patch({ allowGallery })} />
          <Field label="Image quality"><input className={input} type="number" min={0.4} max={1} step={0.05} value={field.imageQuality} onChange={(event) => patch({ imageQuality: Number(event.target.value) })} /></Field>
        </>
      ) : null}
      {field.type === "signature" ? <Toggle label="Allow clear and redraw" checked={field.clearable} onChange={(clearable) => patch({ clearable })} /> : null}
      {field.type === "date" || field.type === "datetime" ? (
        <>
          <Field label="Minimum date"><input className={input} type="date" value={field.minDate} onChange={(event) => patch({ minDate: event.target.value })} /></Field>
          <Field label="Maximum date"><input className={input} type="date" value={field.maxDate} onChange={(event) => patch({ maxDate: event.target.value })} /></Field>
          <Toggle label="Disable past dates" checked={field.disablePast} onChange={(disablePast) => patch({ disablePast })} />
          <Toggle label="Disable future dates" checked={field.disableFuture} onChange={(disableFuture) => patch({ disableFuture })} />
        </>
      ) : null}
      {field.type === "terms" || field.type === "consent" || field.type === "info" || field.type === "description" || field.type === "heading" ? <Field label="Content"><textarea className={`${input} min-h-24`} value={field.content} onChange={(event) => patch({ content: event.target.value })} /></Field> : null}
      {field.type === "image" ? <Field label="Image URL"><input className={input} value={field.imageUrl} onChange={(event) => patch({ imageUrl: event.target.value })} /></Field> : null}
      {field.type === "video" ? <Field label="Video URL"><input className={input} value={field.videoUrl} onChange={(event) => patch({ videoUrl: event.target.value })} /></Field> : null}
      {field.type === "calculated" ? <Field label="Formula"><input className={input} value={field.formula} placeholder="{nights} * {rate}" onChange={(event) => patch({ formula: event.target.value })} /></Field> : null}
      {field.type === "guests" ? <GuestSettings form={form} field={field} patch={patch} onSelect={onSelect} /> : null}
      {!display ? (
        <Field label="Maps to column">
          <select className={input} value={field.role} onChange={(event) => patch({ role: event.target.value as FormField["role"] })}>
            {ROLES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
      ) : null}
    </aside>
  );
}

function FileSettings({ field, patch }: { field: FormField; patch: (partial: Partial<FormField>) => void }) {
  const choices = [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WEBP"], ["application/pdf", "PDF"], ["image/heic", "HEIC"]];
  return (
    <>
      <Field label="Allowed formats">
        <div className="space-y-1">
          {choices.map(([mime, label]) => (
            <label key={mime} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={field.accept.includes(mime)} onChange={(event) => patch({ accept: event.target.checked ? [...field.accept, mime] : field.accept.filter((item) => item !== mime) })} />
              {label}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Maximum file size (MB)"><input className={input} type="number" min={1} max={10} value={field.maxFileSizeMb} onChange={(event) => patch({ maxFileSizeMb: Number(event.target.value) })} /></Field>
      <Field label="Maximum files"><input className={input} type="number" min={1} max={10} value={field.maxFiles} onChange={(event) => patch({ maxFiles: Number(event.target.value) })} /></Field>
      {field.type === "document" ? <Toggle label="Multiple files" checked={field.multiple} onChange={(multiple) => patch({ multiple })} /> : null}
    </>
  );
}

function OptionsEditor({ field, onChange, onDefault }: { field: FormField; onChange: (options: FieldOption[]) => void; onDefault: (value: string) => void }) {
  return (
    <Field label="Options">
      <div className="space-y-2">
        {field.options.map((item, index) => (
          <div key={item.id} className="flex items-center gap-1">
            <input type="radio" checked={field.defaultValue === item.value} onChange={() => onDefault(item.value)} title="Default option" />
            <input className={input} value={item.label} onChange={(event) => onChange(field.options.map((optionItem) => optionItem.id === item.id ? { ...optionItem, label: event.target.value, value: event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || optionItem.value } : optionItem))} />
            <button type="button" className="px-1 text-xs" onClick={() => index > 0 && onChange(move(field.options, index, index - 1))}>↑</button>
            <button type="button" className="px-1 text-xs" onClick={() => index < field.options.length - 1 && onChange(move(field.options, index, index + 1))}>↓</button>
            <button type="button" className="px-1 text-xs text-[#b42318]" onClick={() => onChange(field.options.filter((optionItem) => optionItem.id !== item.id))}>✕</button>
          </div>
        ))}
        <button type="button" className="text-sm" onClick={() => onChange([...field.options, option(`Option ${field.options.length + 1}`)])}>Add option</button>
      </div>
    </Field>
  );
}

function GuestSettings({ form, field, patch, onSelect }: { form: EditorForm; field: FormField; patch: (partial: Partial<FormField>) => void; onSelect: (selection: { kind: "field"; id: string }) => void }) {
  const add = (bucket: "primaryFields" | "additionalFields", type: FormField["type"]) => {
    const created = createField(type);
    created.name = uniqueName(form.sections, created.label);
    patch({ [bucket]: [...field[bucket], created] });
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Minimum guests"><input className={input} type="number" min={1} value={field.minItems} onChange={(event) => patch({ minItems: Number(event.target.value) })} /></Field>
        <Field label="Maximum guests"><input className={input} type="number" min={1} value={field.maxItems} onChange={(event) => patch({ maxItems: Number(event.target.value) })} /></Field>
      </div>
      <NestedList title="Primary guest fields" fields={field.primaryFields} onSelect={onSelect} onAdd={(type) => add("primaryFields", type)} />
      <NestedList title="Additional guest fields" fields={field.additionalFields} onSelect={onSelect} onAdd={(type) => add("additionalFields", type)} />
    </>
  );
}

function NestedList({ title, fields, onSelect, onAdd }: { title: string; fields: FormField[]; onSelect: (selection: { kind: "field"; id: string }) => void; onAdd: (type: FormField["type"]) => void }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#6b7280]">{title}</p>
      <div className="space-y-1">
        {fields.map((item) => <button type="button" key={item.id} className="block w-full rounded-lg border border-[#e6e8ec] px-2 py-1.5 text-left text-sm" onClick={() => onSelect({ kind: "field", id: item.id })}>{item.label}</button>)}
      </div>
      <select className={`${input} mt-2`} value="" onChange={(event) => { if (event.target.value) onAdd(event.target.value as FormField["type"]); }}>
        <option value="">Add field</option>
        <option value="short_text">Short text</option>
        <option value="number">Number</option>
        <option value="dropdown">Dropdown</option>
        <option value="phone">Phone</option>
        <option value="nationality">Nationality</option>
        <option value="document">Document</option>
      </select>
    </div>
  );
}

function patchSection(form: EditorForm, id: string, partial: Partial<FormSection>, onChange: (form: EditorForm) => void) {
  onChange({ ...form, sections: form.sections.map((section) => section.id === id ? { ...section, ...partial } : section) });
}

function replaceField(sections: FormSection[], id: string, next: FormField): FormSection[] {
  const walk = (fields: FormField[]): FormField[] => fields.map((field) => field.id === id ? next : { ...field, primaryFields: walk(field.primaryFields), additionalFields: walk(field.additionalFields) });
  return sections.map((section) => ({ ...section, fields: walk(section.fields) }));
}

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-xs font-medium text-[#374151]">{label}<div className="mt-1">{children}</div></label>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>;
}

const input = "h-10 w-full rounded-lg border border-[#e6e8ec] bg-white px-2 text-sm outline-none";

export type { EditorForm };
