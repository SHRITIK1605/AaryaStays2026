"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { CATEGORIES, CATALOG, catalogItem } from "@/lib/builder/catalog";
import { cloneField, cloneSection, createField, createSection, findField, insertField, removeField, uniqueName } from "@/lib/builder/factory";
import type { EditorForm, FieldType, FormSection, PublicForm, StayProperty } from "@/lib/builder/types";
import { GuestPortal } from "./GuestPortal";
import { Icon } from "./icons";
import { Inspector } from "./Inspector";
import { LogicEditor } from "./LogicEditor";

type Selection = { kind: "field" | "section"; id: string } | null;

export function FormBuilder({ formId, canEdit }: { formId: string; canEdit: boolean }) {
  const [form, setForm] = useState<EditorForm | null>(null);
  const [properties, setProperties] = useState<StayProperty[]>([]);
  const [selected, setSelected] = useState<Selection>(null);
  const [tab, setTab] = useState<"build" | "logic" | "design" | "settings">("build");
  const [past, setPast] = useState<EditorForm[]>([]);
  const [future, setFuture] = useState<EditorForm[]>([]);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("Loading");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [share, setShare] = useState<{ url: string; qr: string; whatsapp: string } | null>(null);
  const [booking, setBooking] = useState("");
  const [testAnswers, setTestAnswers] = useState<Record<string, unknown>>({});
  const [activeLabel, setActiveLabel] = useState("");
  const snapshot = useRef<EditorForm | null>(null);
  const formRef = useRef<EditorForm | null>(null);
  const draggedLibrary = useRef(false);
  formRef.current = form;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    void Promise.all([fetch(`/api/builder/forms/${formId}`).then((response) => response.json()), fetch("/api/builder/properties").then((response) => response.json())]).then(([formBody, propertyBody]) => {
      if (formBody.ok) setForm(formBody.form);
      if (propertyBody.ok) setProperties(propertyBody.properties);
      setStatus(formBody.ok ? "Saved" : formBody.error || "Could not load");
    });
  }, [formId]);

  useEffect(() => {
    if (!form || !dirty || !canEdit) return;
    const timer = setTimeout(() => {
      void fetch(`/api/builder/forms/${form.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).then(async (response) => {
        const body = await response.json();
        setStatus(body.ok ? "Saved" : body.error || "Save failed");
        if (body.ok) setDirty(false);
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [form, dirty, canEdit]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function commit(next: EditorForm) {
    if (!formRef.current || !canEdit) return;
    setPast((items) => [...items, formRef.current as EditorForm].slice(-40));
    setFuture([]);
    setForm(next);
    setDirty(true);
  }

  function undo() {
    setPast((items) => {
      const previous = items[items.length - 1];
      if (!previous || !formRef.current) return items;
      setFuture((queue) => [formRef.current as EditorForm, ...queue]);
      setForm(previous);
      setDirty(true);
      return items.slice(0, -1);
    });
  }

  function redo() {
    setFuture((items) => {
      const next = items[0];
      if (!next || !formRef.current) return items;
      setPast((queue) => [...queue, formRef.current as EditorForm].slice(-40));
      setForm(next);
      setDirty(true);
      return items.slice(1);
    });
  }

  function addField(type: FieldType, sectionId?: string, index?: number) {
    if (!form) return;
    const section = form.sections.find((item) => item.id === sectionId) || form.sections[form.sections.length - 1];
    if (!section) return;
    const field = createField(type);
    field.name = uniqueName(form.sections, field.label);
    const at = index ?? section.fields.length;
    commit({ ...form, sections: insertField(form.sections, section.id, at, field) });
    setSelected({ kind: "field", id: field.id });
  }

  function onDragStart(event: DragStartEvent) {
    snapshot.current = formRef.current;
    if (event.active.data.current?.source === "library") draggedLibrary.current = true;
    const data = event.active.data.current;
    if (data?.source === "library") setActiveLabel(catalogItem(data.type)?.name || "Field");
    else if (data?.source === "field") setActiveLabel(findField(formRef.current?.sections || [], String(event.active.id))?.label || "Field");
    else setActiveLabel("Section");
  }

  function onDragOver(event: DragOverEvent) {
    const current = formRef.current;
    const over = event.over;
    const data = event.active.data.current;
    if (!current || !over || data?.source === "library" || !canEdit) return;
    if (data?.source === "section") {
      const from = current.sections.findIndex((section) => section.id === event.active.id);
      const to = current.sections.findIndex((section) => section.id === over.id || section.fields.some((field) => field.id === over.id));
      if (from < 0 || to < 0 || from === to) return;
      const next = { ...current, sections: arrayMove(current.sections, from, to) };
      formRef.current = next;
      setForm(next);
      return;
    }
    if (data?.source !== "field") return;
    const fromSection = current.sections.find((section) => section.fields.some((field) => field.id === event.active.id));
    const toSection = current.sections.find((section) => section.id === over.id || section.fields.some((field) => field.id === over.id) || over.id === `end:${section.id}`);
    if (!fromSection || !toSection) return;
    const fromIndex = fromSection.fields.findIndex((field) => field.id === event.active.id);
    let toIndex = toSection.fields.findIndex((field) => field.id === over.id);
    if (String(over.id).startsWith("end:") || toIndex < 0) toIndex = toSection.fields.length;
    if (fromSection.id === toSection.id) {
      const target = Math.min(toIndex, fromSection.fields.length - 1);
      if (fromIndex === target || target < 0) return;
      const next = { ...current, sections: current.sections.map((section) => section.id === fromSection.id ? { ...section, fields: arrayMove(section.fields, fromIndex, target) } : section) };
      formRef.current = next;
      setForm(next);
      return;
    }
    const moving = fromSection.fields[fromIndex];
    const stripped = current.sections.map((section) => section.id === fromSection.id ? { ...section, fields: section.fields.filter((field) => field.id !== moving.id) } : section);
    const next = { ...current, sections: stripped.map((section) => {
      if (section.id !== toSection.id) return section;
      const fields = [...section.fields];
      fields.splice(Math.min(toIndex, fields.length), 0, moving);
      return { ...section, fields };
    }) };
    formRef.current = next;
    setForm(next);
  }

  function onDragEnd(event: DragEndEvent) {
    const current = formRef.current;
    const data = event.active.data.current;
    if (current && data?.source === "library" && event.over && canEdit) {
      const section = current.sections.find((item) => item.id === event.over?.id || item.fields.some((field) => field.id === event.over?.id) || event.over?.id === `end:${item.id}`);
      if (section) {
        const field = createField(data.type as FieldType);
        field.name = uniqueName(current.sections, field.label);
        let index = section.fields.findIndex((item) => item.id === event.over?.id);
        if (index < 0) index = section.fields.length;
        const next = { ...current, sections: insertField(current.sections, section.id, index, field) };
        if (snapshot.current) setPast((items) => [...items, snapshot.current as EditorForm].slice(-40));
        setFuture([]);
        setForm(next);
        setDirty(true);
        setSelected({ kind: "field", id: field.id });
      }
    } else if (snapshot.current && current && JSON.stringify(snapshot.current.sections) !== JSON.stringify(current.sections)) {
      setPast((items) => [...items, snapshot.current as EditorForm].slice(-40));
      setFuture([]);
      setDirty(true);
    }
    snapshot.current = null;
    setActiveLabel("");
    setTimeout(() => {
      draggedLibrary.current = false;
    }, 0);
  }

  async function publish(action: "publish" | "unpublish" | "duplicate") {
    if (!form) return;
    if (dirty) {
      await fetch(`/api/builder/forms/${form.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    }
    const response = await fetch(`/api/builder/forms/${form.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const body = await response.json();
    if (!body.ok) {
      setStatus(body.error || "Could not update publishing.");
      return;
    }
    if (action === "duplicate") {
      window.location.href = `/host/builder/${body.form.id}`;
      return;
    }
    setForm(body.form);
    setDirty(false);
    setStatus(action === "publish" ? "Published" : "Unpublished");
  }

  async function openShare() {
    if (!form) return;
    const response = await fetch(`/api/builder/forms/${form.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "share", bookingId: booking }) });
    const body = await response.json();
    if (!body.ok) {
      setStatus(body.error || "Publish the form before sharing.");
      return;
    }
    setShare({ url: body.url, qr: body.qr, whatsapp: body.whatsapp });
  }

  const preview = useMemo<PublicForm | null>(() => {
    if (!form) return null;
    const property = properties.find((item) => item.id === form.propertyId);
    return { id: form.id, slug: form.slug, propertyName: property?.name || "Property", propertyAddress: property?.address || "", version: form.publishedVersion || 1, title: form.title, welcome: form.welcome, sections: form.sections, rules: form.rules, theme: form.theme, settings: form.settings };
  }, [form, properties]);

  if (!form || !preview) return <div className="grid h-full place-items-center text-sm text-[#6b7280]">{status}</div>;

  return (
    <div className="flex h-screen min-h-0 flex-col bg-[#f6f7f9] text-[#121417]">
      <header className="flex flex-wrap items-center gap-2 border-b border-[#e6e8ec] bg-white px-4 py-3">
        <a href="/host/forms" className="text-sm text-[#6b7280]">Forms</a>
        <input className="min-w-40 flex-1 bg-transparent text-lg font-semibold outline-none" value={form.title} disabled={!canEdit} onChange={(event) => commit({ ...form, title: event.target.value })} />
        <span className="text-xs text-[#6b7280]">{status} · {form.status === "published" ? `Live v${form.publishedVersion}` : "Draft"}</span>
        <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={undo} disabled={!past.length}>Undo</button>
        <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={redo} disabled={!future.length}>Redo</button>
        <a className="h-9 rounded-full border px-3 text-sm leading-9" href={`/host/preview/${form.id}`}>Preview</a>
        {form.status === "published" ? <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={() => void publish("unpublish")}>Unpublish</button> : null}
        <button type="button" className="h-9 rounded-full bg-[#111827] px-4 text-sm text-white" onClick={() => void publish("publish")}>Publish</button>
        <button type="button" className="h-9 rounded-full border px-3 text-sm" onClick={() => void openShare()}>Share</button>
      </header>
      <div className="flex gap-2 border-b border-[#e6e8ec] bg-white px-4">
        {(["build", "logic", "design", "settings"] as const).map((item) => (
          <button key={item} type="button" className={`h-10 border-b-2 px-2 text-sm capitalize ${tab === item ? "border-[#111827]" : "border-transparent text-[#6b7280]"}`} onClick={() => setTab(item)}>{item}</button>
        ))}
      </div>
      {tab === "build" ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_320px]">
            <div className="overflow-auto border-r border-[#e6e8ec] bg-white p-3">
              {CATEGORIES.map((category) => (
                <section key={category} className="mb-4">
                  <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">{category}</p>
                  <div className="space-y-1">
                    {CATALOG.filter((item) => item.category === category).map((item) => <LibraryCard key={item.type} type={item.type} name={item.name} description={item.description} icon={item.icon} dragged={draggedLibrary} onAdd={() => addField(item.type, selected?.kind === "section" ? selected.id : undefined)} />)}
                  </div>
                </section>
              ))}
            </div>
            <div className="overflow-auto p-4 lg:p-8">
              <div className="mx-auto max-w-2xl space-y-3">
                <SortableContext items={form.sections.map((section) => section.id)} strategy={verticalListSortingStrategy}>
                  {form.sections.map((section) => (
                    <SectionCard
                      key={section.id}
                      section={section}
                      collapsed={collapsed[section.id]}
                      selected={selected}
                      onSelect={setSelected}
                      onToggle={() => setCollapsed((items) => ({ ...items, [section.id]: !items[section.id] }))}
                      onDuplicate={() => commit({ ...form, sections: form.sections.flatMap((item) => item.id === section.id ? [item, cloneSection(item)] : [item]) })}
                      onDelete={() => form.sections.length > 1 && commit({ ...form, sections: form.sections.filter((item) => item.id !== section.id) })}
                      onDuplicateField={(fieldId) => {
                        const field = section.fields.find((item) => item.id === fieldId);
                        if (!field) return;
                        const copy = cloneField(field);
                        copy.name = uniqueName(form.sections, copy.label);
                        const index = section.fields.findIndex((item) => item.id === fieldId);
                        commit({ ...form, sections: insertField(form.sections, section.id, index + 1, copy) });
                      }}
                      onDeleteField={(fieldId) => commit({ ...form, sections: removeField(form.sections, fieldId) })}
                      onWidth={(fieldId) => {
                        const field = findField(form.sections, fieldId);
                        if (!field) return;
                        commit({ ...form, sections: form.sections.map((item) => ({ ...item, fields: item.fields.map((entry) => entry.id === fieldId ? { ...entry, width: entry.width === "full" ? "half" : "full" } : entry) })) });
                      }}
                    />
                  ))}
                </SortableContext>
                <button type="button" className="h-11 w-full rounded-2xl border border-dashed text-sm" onClick={() => commit({ ...form, sections: [...form.sections, createSection(`Section ${form.sections.length + 1}`)] })}>Add section</button>
              </div>
            </div>
            <div className="overflow-auto border-l border-[#e6e8ec] bg-white">
              <Inspector form={form} selected={selected} onChange={commit} onSelect={setSelected} />
            </div>
          </div>
          <DragOverlay>{activeLabel ? <div className="rounded-xl border bg-white px-3 py-2 text-sm shadow">{activeLabel}</div> : null}</DragOverlay>
        </DndContext>
      ) : null}
      {tab === "logic" ? <div className="overflow-auto p-6"><div className="mx-auto max-w-3xl"><LogicEditor form={form} answers={testAnswers} onChange={commit} /><TestAnswers form={form} answers={testAnswers} onChange={setTestAnswers} /></div></div> : null}
      {tab === "design" ? <Design form={form} preview={preview} device={device} setDevice={setDevice} onChange={commit} canEdit={canEdit} /> : null}
      {tab === "settings" ? <Settings form={form} properties={properties} onChange={commit} onDuplicate={() => void publish("duplicate")} /> : null}
      {share ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" onClick={() => setShare(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-5" onClick={(event) => event.stopPropagation()}>
            <h2 className="text-lg font-semibold">Share check-in</h2>
            <label className="mt-3 block text-xs text-[#6b7280]">Booking ID for a secure link<input className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" value={booking} onChange={(event) => setBooking(event.target.value)} /></label>
            <button type="button" className="mt-2 text-sm underline" onClick={() => void openShare()}>Refresh link</button>
            <img src={share.qr} alt="QR code" className="mx-auto mt-3 size-48" />
            <input className="mt-3 h-10 w-full rounded-lg border px-2 text-xs" readOnly value={share.url} />
            <div className="mt-3 flex gap-2">
              <button type="button" className="h-9 rounded-full bg-[#111827] px-3 text-sm text-white" onClick={() => void navigator.clipboard.writeText(share.url)}>Copy URL</button>
              <a className="h-9 rounded-full border px-3 text-sm leading-9" href={share.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function LibraryCard({ type, name, description, icon, onAdd, dragged }: { type: FieldType; name: string; description: string; icon: string; onAdd: () => void; dragged: MutableRefObject<boolean> }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `lib:${type}`, data: { source: "library", type } });
  return (
    <button ref={setNodeRef} type="button" className={`flex w-full items-start gap-2 rounded-xl border border-transparent px-2 py-2 text-left hover:border-[#e6e8ec] hover:bg-[#f8f9fb] ${isDragging ? "opacity-40" : ""}`} onClick={() => { if (dragged.current) return; onAdd(); }} {...listeners} {...attributes}>
      <span className="mt-0.5 text-[#374151]"><Icon name={icon} /></span>
      <span><span className="block text-sm font-medium">{name}</span><span className="block text-xs text-[#6b7280]">{description}</span></span>
    </button>
  );
}

function SectionCard({ section, collapsed, selected, onSelect, onToggle, onDuplicate, onDelete, onDuplicateField, onDeleteField, onWidth }: { section: FormSection; collapsed?: boolean; selected: Selection; onSelect: (selection: Selection) => void; onToggle: () => void; onDuplicate: () => void; onDelete: () => void; onDuplicateField: (id: string) => void; onDeleteField: (id: string) => void; onWidth: (id: string) => void }) {
  const sortable = useSortable({ id: section.id, data: { source: "section", sectionId: section.id } });
  return (
    <section ref={sortable.setNodeRef} style={{ transform: CSS.Transform.toString(sortable.transform), transition: sortable.transition }} className={`rounded-2xl border bg-white ${selected?.id === section.id ? "border-[#111827]" : "border-[#e6e8ec]"}`}>
      <header className="flex items-center gap-2 px-3 py-3">
        <button type="button" className="cursor-grab text-[#9ca3af]" {...sortable.attributes} {...sortable.listeners} aria-label="Reorder section">⋮⋮</button>
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onSelect({ kind: "section", id: section.id })}>
          <span className="block font-medium">{section.title}</span>
          {section.description ? <span className="block text-xs text-[#6b7280]">{section.description}</span> : null}
        </button>
        <button type="button" className="text-xs" onClick={onToggle}>{collapsed ? "Expand" : "Collapse"}</button>
        <button type="button" className="text-xs" onClick={onDuplicate}>Duplicate</button>
        <button type="button" className="text-xs text-[#b42318]" onClick={onDelete}>Delete</button>
      </header>
      {collapsed ? null : (
        <div className="grid grid-cols-1 gap-2 px-3 pb-3 sm:grid-cols-2">
          <SortableContext items={section.fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
            {section.fields.map((field) => <FieldCard key={field.id} fieldId={field.id} sectionId={section.id} label={field.label} type={field.type} required={field.required} width={field.width} selected={selected?.id === field.id} onSelect={() => onSelect({ kind: "field", id: field.id })} onDuplicate={() => onDuplicateField(field.id)} onDelete={() => onDeleteField(field.id)} onWidth={() => onWidth(field.id)} />)}
          </SortableContext>
          <EndZone sectionId={section.id} />
        </div>
      )}
    </section>
  );
}

function FieldCard({ fieldId, sectionId, label, type, required, width, selected, onSelect, onDuplicate, onDelete, onWidth }: { fieldId: string; sectionId: string; label: string; type: string; required: boolean; width: string; selected: boolean; onSelect: () => void; onDuplicate: () => void; onDelete: () => void; onWidth: () => void }) {
  const sortable = useSortable({ id: fieldId, data: { source: "field", sectionId } });
  return (
    <div ref={sortable.setNodeRef} style={{ transform: CSS.Transform.toString(sortable.transform), transition: sortable.transition }} className={`${width === "half" ? "sm:col-span-1" : "sm:col-span-2"} rounded-xl border px-3 py-2 ${selected ? "border-[#111827] ring-2 ring-[#111827]/10" : "border-[#e6e8ec]"} ${sortable.isOver ? "border-[#111827]" : ""}`}>
      <div className="flex items-center gap-2">
        <button type="button" className="cursor-grab text-[#9ca3af]" {...sortable.attributes} {...sortable.listeners} aria-label="Reorder field">⋮⋮</button>
        <button type="button" className="min-w-0 flex-1 text-left" onClick={onSelect}>
          <span className="block text-sm font-medium">{label}{required ? " *" : ""}</span>
          <span className="block text-xs text-[#6b7280]">{type.replaceAll("_", " ")} · {width}</span>
        </button>
        <button type="button" className="text-xs" onClick={onWidth}>{width === "full" ? "Half" : "Full"}</button>
        <button type="button" className="text-xs" onClick={onDuplicate}>Copy</button>
        <button type="button" className="text-xs text-[#b42318]" onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

function EndZone({ sectionId }: { sectionId: string }) {
  const droppable = useDroppable({ id: `end:${sectionId}`, data: { source: "end", sectionId } });
  return <div ref={droppable.setNodeRef} className={`sm:col-span-2 min-h-10 rounded-xl border border-dashed text-center text-xs leading-10 text-[#9ca3af] ${droppable.isOver ? "border-[#111827] bg-[#f8f9fb]" : "border-transparent"}`}>Drop here</div>;
}

function TestAnswers({ form, answers, onChange }: { form: EditorForm; answers: Record<string, unknown>; onChange: (answers: Record<string, unknown>) => void }) {
  const fields = form.sections.flatMap((section) => section.fields).filter((field) => ["short_text", "number", "dropdown", "multiple_choice", "nationality", "room"].includes(field.type)).slice(0, 8);
  return (
    <div className="mt-6 rounded-2xl border border-[#e6e8ec] bg-white p-4">
      <p className="mb-3 text-sm font-medium">Test answers</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.id} className="text-xs text-[#6b7280]">{field.label}
            {field.options.length ? (
              <select className="mt-1 h-10 w-full rounded-lg border px-2 text-sm text-[#121417]" value={String(answers[field.id] || "")} onChange={(event) => onChange({ ...answers, [field.id]: event.target.value })}>
                <option value="">Empty</option>
                {field.options.map((item) => <option key={item.id} value={item.value}>{item.label}</option>)}
              </select>
            ) : <input className="mt-1 h-10 w-full rounded-lg border px-2 text-sm text-[#121417]" value={String(answers[field.id] || "")} onChange={(event) => onChange({ ...answers, [field.id]: event.target.value })} />}
          </label>
        ))}
      </div>
    </div>
  );
}

function Design({ form, preview, device, setDevice, onChange, canEdit }: { form: EditorForm; preview: PublicForm; device: "desktop" | "mobile"; setDevice: (device: "desktop" | "mobile") => void; onChange: (form: EditorForm) => void; canEdit: boolean }) {
  const theme = form.theme;
  const setTheme = (partial: Partial<EditorForm["theme"]>) => onChange({ ...form, theme: { ...theme, ...partial } });
  async function upload(kind: "logoUrl" | "headerImage" | "backgroundImage", file: File) {
    const data = new FormData();
    data.set("file", file);
    data.set("formId", form.id);
    data.set("public", "true");
    const response = await fetch("/api/builder/upload", { method: "POST", body: data });
    const body = await response.json();
    if (body.ok) setTheme({ [kind]: `/api/builder/files/${body.file.id}` });
  }
  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-3 overflow-auto border-r border-[#e6e8ec] bg-white p-4">
        <label className="block text-xs">Logo<input type="file" accept="image/*" disabled={!canEdit} onChange={(event) => event.target.files?.[0] && void upload("logoUrl", event.target.files[0])} /></label>
        <label className="block text-xs">Header image<input type="file" accept="image/*" disabled={!canEdit} onChange={(event) => event.target.files?.[0] && void upload("headerImage", event.target.files[0])} /></label>
        <label className="block text-xs">Background image<input type="file" accept="image/*" disabled={!canEdit} onChange={(event) => event.target.files?.[0] && void upload("backgroundImage", event.target.files[0])} /></label>
        <label className="block text-xs">Welcome<textarea className="mt-1 min-h-20 w-full rounded-lg border px-2 py-1 text-sm" value={form.welcome} onChange={(event) => onChange({ ...form, welcome: event.target.value })} /></label>
        <label className="block text-xs">Footer<input className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" value={theme.footer} onChange={(event) => setTheme({ footer: event.target.value })} /></label>
        {(["backgroundColor", "primaryColor", "secondaryColor"] as const).map((key) => (
          <label key={key} className="flex items-center justify-between text-xs capitalize">{key}<input type="color" value={theme[key]} onChange={(event) => setTheme({ [key]: event.target.value })} /></label>
        ))}
        <label className="block text-xs">Font
          <select className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" value={theme.fontFamily} onChange={(event) => setTheme({ fontFamily: event.target.value })}>
            <option>Inter</option><option>Fraunces</option><option>Georgia</option>
          </select>
        </label>
        <label className="block text-xs">Font size<input className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" type="number" min={14} max={20} value={theme.fontSize} onChange={(event) => setTheme({ fontSize: Number(event.target.value) })} /></label>
        <label className="block text-xs">Button
          <select className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" value={theme.buttonStyle} onChange={(event) => setTheme({ buttonStyle: event.target.value as EditorForm["theme"]["buttonStyle"] })}>
            <option value="solid">Solid</option><option value="outline">Outline</option><option value="pill">Pill</option>
          </select>
        </label>
        <label className="block text-xs">Corner radius<input className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" type="number" min={0} max={28} value={theme.radius} onChange={(event) => setTheme({ radius: Number(event.target.value) })} /></label>
        <label className="block text-xs">Inputs
          <select className="mt-1 h-10 w-full rounded-lg border px-2 text-sm" value={theme.inputStyle} onChange={(event) => setTheme({ inputStyle: event.target.value as EditorForm["theme"]["inputStyle"] })}>
            <option value="outline">Outline</option><option value="filled">Filled</option>
          </select>
        </label>
      </div>
      <div className="overflow-auto bg-[#eef0f3] p-4">
        <div className="mb-3 flex justify-center gap-2">
          <button type="button" className={`h-8 rounded-full px-3 text-xs ${device === "desktop" ? "bg-[#111827] text-white" : "bg-white"}`} onClick={() => setDevice("desktop")}>Desktop</button>
          <button type="button" className={`h-8 rounded-full px-3 text-xs ${device === "mobile" ? "bg-[#111827] text-white" : "bg-white"}`} onClick={() => setDevice("mobile")}>Mobile</button>
        </div>
        <div className={device === "mobile" ? "mx-auto max-w-[390px] overflow-hidden rounded-[28px] border bg-white" : ""}>
          <GuestPortal initialForm={preview} preview embedded />
        </div>
      </div>
    </div>
  );
}

function Settings({ form, properties, onChange, onDuplicate }: { form: EditorForm; properties: StayProperty[]; onChange: (form: EditorForm) => void; onDuplicate: () => void }) {
  const settings = form.settings;
  return (
    <div className="mx-auto max-w-xl space-y-4 overflow-auto p-6">
      <label className="block text-sm">Property
        <select className="mt-1 h-11 w-full rounded-xl border px-3" value={form.propertyId} onChange={(event) => onChange({ ...form, propertyId: event.target.value })}>
          {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
        </select>
      </label>
      <label className="block text-sm">Public URL
        <div className="mt-1 flex items-center rounded-xl border px-3"><span className="text-sm text-[#6b7280]">/checkin/</span><input className="h-11 flex-1 outline-none" value={form.slug} onChange={(event) => onChange({ ...form, slug: event.target.value })} /></div>
      </label>
      {([
        ["multiStep", "Multi-step navigation"],
        ["preventDuplicate", "Prevent duplicate booking submissions"],
        ["allowSave", "Let guests save and continue"],
        ["secureLinks", "Require a booking-specific link"],
      ] as const).map(([key, label]) => (
        <label key={key} className="flex items-center justify-between text-sm"><span>{label}</span><input type="checkbox" checked={settings[key]} onChange={(event) => onChange({ ...form, settings: { ...settings, [key]: event.target.checked } })} /></label>
      ))}
      <button type="button" className="h-10 rounded-full border px-4 text-sm" onClick={onDuplicate}>Duplicate form</button>
    </div>
  );
}
