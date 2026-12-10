"use client";

/**
 * Visual, element-by-element editor for preview deployments.
 *
 * It never runs on the production domains (aaryastays.com / www.aaryastays.com).
 * Edits are applied to the page in the browser only and kept in localStorage.
 * "Copy changes" puts a JSON list of the edits on the clipboard so they can be
 * turned into real code changes.
 */

import { useCallback, useEffect, useRef, useState } from "react";

const PRODUCTION_HOSTS = ["aaryastays.com", "www.aaryastays.com"];
const STORAGE_KEY = "aarya-site-editor-v1";
const UI_ATTR = "data-site-editor-ui";

type StyleKey =
  | "fontSize"
  | "fontWeight"
  | "fontStyle"
  | "color"
  | "backgroundColor"
  | "textAlign"
  | "padding"
  | "margin"
  | "borderRadius"
  | "width"
  | "maxWidth"
  | "letterSpacing"
  | "lineHeight";

type Edit = {
  page: string;
  selector: string;
  tag: string;
  classes: string;
  originalText: string;
  text?: string;
  href?: string;
  src?: string;
  hidden?: boolean;
  styles: Partial<Record<StyleKey, string>>;
};

type Store = Record<string, Edit>; // key = page + "::" + selector

const STYLE_FIELDS: { key: StyleKey; label: string; type: "text" | "color" | "select"; options?: string[]; placeholder?: string }[] = [
  { key: "fontSize", label: "Font size", type: "text", placeholder: "e.g. 18px" },
  { key: "fontWeight", label: "Weight", type: "select", options: ["", "300", "400", "500", "600", "700", "800"] },
  { key: "fontStyle", label: "Style", type: "select", options: ["", "normal", "italic"] },
  { key: "color", label: "Text colour", type: "color" },
  { key: "backgroundColor", label: "Background", type: "color" },
  { key: "textAlign", label: "Align", type: "select", options: ["", "left", "center", "right"] },
  { key: "letterSpacing", label: "Letter spacing", type: "text", placeholder: "e.g. 0.1em" },
  { key: "lineHeight", label: "Line height", type: "text", placeholder: "e.g. 1.2" },
  { key: "padding", label: "Padding", type: "text", placeholder: "e.g. 12px 24px" },
  { key: "margin", label: "Margin", type: "text", placeholder: "e.g. 16px 0 0" },
  { key: "borderRadius", label: "Corner radius", type: "text", placeholder: "e.g. 999px" },
  { key: "width", label: "Width", type: "text", placeholder: "e.g. 240px" },
  { key: "maxWidth", label: "Max width", type: "text", placeholder: "e.g. 600px" },
];

function isEnabledHost() {
  if (typeof window === "undefined") return false;
  return !PRODUCTION_HOSTS.includes(window.location.hostname);
}

function isEditorUi(el: Element | null) {
  return !!el?.closest(`[${UI_ATTR}]`);
}

function cssPath(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node.nodeType === 1 && node !== document.body) {
    const parent: Element | null = node.parentElement;
    if (!parent) break;
    const tag = node.tagName.toLowerCase();
    const index = Array.from(parent.children).indexOf(node) + 1;
    parts.unshift(`${tag}:nth-child(${index})`);
    node = parent;
  }
  return `body > ${parts.join(" > ")}`;
}

function ownText(el: Element) {
  return (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200);
}

/** Text is editable as plain text only when the element has no element children (or only <br>). */
function isTextLeaf(el: Element) {
  return Array.from(el.children).every((c) => c.tagName === "BR") && ownText(el).length > 0;
}

function rgbToHex(value: string) {
  const m = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!m) return value.startsWith("#") ? value : "#000000";
  if (m[4] !== undefined && Number(m[4]) === 0) return "";
  return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

function loadStore(): Store {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function applyEdit(el: HTMLElement, edit: Edit) {
  if (edit.text !== undefined && isTextLeaf(el)) el.innerText = edit.text;
  if (edit.href !== undefined && el instanceof HTMLAnchorElement) el.setAttribute("href", edit.href);
  if (edit.src !== undefined && el instanceof HTMLImageElement) {
    el.removeAttribute("srcset");
    el.src = edit.src;
  }
  el.style.display = edit.hidden ? "none" : el.style.display === "none" ? "" : el.style.display;
  for (const [k, v] of Object.entries(edit.styles)) {
    (el.style as unknown as Record<string, string>)[k] = v || "";
  }
}

export function SiteEditor() {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<HTMLElement | null>(null);
  const [store, setStore] = useState<Store>({});
  const [toast, setToast] = useState("");
  const [, force] = useState(0);
  const hoverBox = useRef<HTMLDivElement>(null);
  const selectBox = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState("");

  useEffect(() => {
    if (!isEnabledHost()) return;
    setEnabled(true);
    setStore(loadStore());
    setPage(window.location.pathname);
  }, []);

  // Track client-side navigation.
  useEffect(() => {
    if (!enabled) return;
    const t = setInterval(() => {
      if (window.location.pathname !== page) {
        setPage(window.location.pathname);
        setSelected(null);
      }
    }, 500);
    return () => clearInterval(t);
  }, [enabled, page]);

  // Re-apply saved edits for this page (React may re-render, so repeat a few times).
  useEffect(() => {
    if (!enabled || !page) return;
    const run = () => {
      for (const edit of Object.values(store)) {
        if (edit.page !== page) continue;
        const el = document.querySelector(edit.selector) as HTMLElement | null;
        if (el) applyEdit(el, edit);
      }
    };
    run();
    const timers = [300, 1000, 2500].map((ms) => setTimeout(run, ms));
    return () => timers.forEach(clearTimeout);
  }, [enabled, page, store]);

  const persist = useCallback((next: Store) => {
    setStore(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const positionBox = (box: HTMLDivElement | null, el: Element | null) => {
    if (!box) return;
    if (!el) {
      box.style.display = "none";
      return;
    }
    const r = el.getBoundingClientRect();
    Object.assign(box.style, {
      display: "block",
      top: `${r.top}px`,
      left: `${r.left}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
  };

  // Hover + click selection in edit mode.
  useEffect(() => {
    if (!active) {
      positionBox(hoverBox.current, null);
      return;
    }
    const onMove = (e: MouseEvent) => {
      const el = e.target as Element;
      positionBox(hoverBox.current, isEditorUi(el) ? null : el);
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (isEditorUi(el)) return;
      e.preventDefault();
      e.stopPropagation();
      setSelected(el);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [active]);

  // Keep the selection outline in place while scrolling/resizing.
  useEffect(() => {
    const update = () => positionBox(selectBox.current, active ? selected : null);
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    const t = setInterval(update, 400);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      clearInterval(t);
    };
  }, [selected, active]);

  if (!enabled) return null;

  const pageEdits = Object.values(store).filter((e) => e.page === page);

  function editFor(el: HTMLElement): Edit {
    const selector = cssPath(el);
    const key = `${page}::${selector}`;
    return (
      store[key] || {
        page,
        selector,
        tag: el.tagName.toLowerCase(),
        classes: typeof el.className === "string" ? el.className : "",
        originalText: ownText(el),
        styles: {},
      }
    );
  }

  function update(patch: Partial<Edit> & { styles?: Partial<Record<StyleKey, string>> }) {
    if (!selected) return;
    const current = editFor(selected);
    const next: Edit = {
      ...current,
      ...patch,
      styles: { ...current.styles, ...(patch.styles || {}) },
    };
    for (const k of Object.keys(next.styles) as StyleKey[]) if (!next.styles[k]) delete next.styles[k];
    applyEdit(selected, next);
    persist({ ...store, [`${page}::${next.selector}`]: next });
    force((n) => n + 1);
  }

  function resetSelected() {
    if (!selected) return;
    const key = `${page}::${cssPath(selected)}`;
    const next = { ...store };
    delete next[key];
    persist(next);
    window.location.reload();
  }

  function resetAll() {
    if (!window.confirm("Remove all edits on every page?")) return;
    persist({});
    window.location.reload();
  }

  async function copyChanges() {
    const all = Object.values(store);
    const payload = JSON.stringify({ site: window.location.origin, changes: all }, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      flash(`Copied ${all.length} change${all.length === 1 ? "" : "s"}. Paste them to Claude.`);
    } catch {
      window.prompt("Copy these changes and paste them to Claude:", payload);
    }
  }

  const sel = selected;
  const edit = sel ? editFor(sel) : null;
  const computed = sel ? getComputedStyle(sel) : null;
  const textEditable = sel ? isTextLeaf(sel) : false;

  const panel: React.CSSProperties = {
    position: "fixed",
    zIndex: 2147483646,
    right: 12,
    top: 12,
    width: 300,
    maxHeight: "calc(100vh - 24px)",
    overflowY: "auto",
    background: "#fff",
    color: "#1c1c1c",
    border: "1px solid #ddd",
    borderRadius: 14,
    boxShadow: "0 12px 40px rgba(0,0,0,.18)",
    font: "13px/1.4 system-ui, -apple-system, sans-serif",
    padding: 14,
  };
  const input: React.CSSProperties = {
    width: "100%",
    border: "1px solid #ccc",
    borderRadius: 8,
    padding: "6px 8px",
    font: "13px system-ui, sans-serif",
    color: "#1c1c1c",
    background: "#fff",
  };
  const btn = (primary = false): React.CSSProperties => ({
    border: primary ? "none" : "1px solid #ccc",
    background: primary ? "#2F6B5E" : "#fff",
    color: primary ? "#fff" : "#1c1c1c",
    borderRadius: 999,
    padding: "7px 12px",
    font: "600 12px system-ui, sans-serif",
    cursor: "pointer",
  });

  return (
    <div {...{ [UI_ATTR]: "" }}>
      {/* Outlines */}
      <div
        ref={hoverBox}
        style={{ position: "fixed", pointerEvents: "none", zIndex: 2147483644, outline: "2px dashed #3b82f6", display: "none" }}
      />
      <div
        ref={selectBox}
        style={{ position: "fixed", pointerEvents: "none", zIndex: 2147483645, outline: "2px solid #f97316", display: "none" }}
      />

      {/* Toolbar */}
      <div
        style={{
          position: "fixed",
          zIndex: 2147483647,
          left: 12,
          bottom: 96,
          display: "flex",
          gap: 6,
          alignItems: "center",
          background: "#1c1c1c",
          color: "#fff",
          padding: 6,
          borderRadius: 999,
          boxShadow: "0 8px 24px rgba(0,0,0,.25)",
          font: "600 12px system-ui, sans-serif",
        }}
      >
        <button
          style={{ ...btn(active), border: "none", background: active ? "#f97316" : "#2F6B5E", color: "#fff" }}
          onClick={() => {
            setActive((a) => !a);
            setSelected(null);
          }}
        >
          {active ? "✎ Editing (click to stop)" : "✎ Edit page"}
        </button>
        <span style={{ padding: "0 6px", opacity: 0.8 }}>{Object.keys(store).length} changes</span>
        <button style={btn()} onClick={copyChanges}>
          Copy changes
        </button>
        <button style={btn()} onClick={resetAll} title="Remove every edit">
          Reset
        </button>
      </div>

      {toast && (
        <div
          style={{
            position: "fixed",
            zIndex: 2147483647,
            left: "50%",
            bottom: 156,
            transform: "translateX(-50%)",
            background: "#1c1c1c",
            color: "#fff",
            padding: "10px 16px",
            borderRadius: 999,
            font: "600 13px system-ui, sans-serif",
          }}
        >
          {toast}
        </div>
      )}

      {active && !sel && (
        <div style={{ ...panel, width: 260 }}>
          <b>Click anything on the page</b> to edit it.
          <p style={{ margin: "8px 0 0", color: "#555" }}>
            Links and buttons won&apos;t navigate while editing. Press Esc to deselect. Edits on this page: {pageEdits.length}.
          </p>
        </div>
      )}

      {active && sel && edit && computed && (
        <div style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <b style={{ fontSize: 14 }}>
              &lt;{edit.tag}&gt;{" "}
              <span style={{ fontWeight: 400, color: "#777" }}>{edit.originalText.slice(0, 28)}</span>
            </b>
            <button style={{ ...btn(), padding: "2px 8px" }} onClick={() => setSelected(null)}>
              ✕
            </button>
          </div>

          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {sel.parentElement && sel.parentElement !== document.body && (
              <button style={btn()} onClick={() => setSelected(sel.parentElement as HTMLElement)}>
                ↑ Select parent
              </button>
            )}
            {sel.firstElementChild && (
              <button style={btn()} onClick={() => setSelected(sel.firstElementChild as HTMLElement)}>
                ↓ First child
              </button>
            )}
          </div>

          {textEditable && (
            <label style={{ display: "block", marginTop: 12 }}>
              <span style={{ fontWeight: 600 }}>Text</span>
              <textarea
                style={{ ...input, minHeight: 70, marginTop: 4 }}
                value={edit.text ?? sel.innerText}
                onChange={(e) => update({ text: e.target.value })}
              />
            </label>
          )}

          {sel instanceof HTMLAnchorElement && (
            <label style={{ display: "block", marginTop: 10 }}>
              <span style={{ fontWeight: 600 }}>Link goes to</span>
              <input
                style={{ ...input, marginTop: 4 }}
                value={edit.href ?? sel.getAttribute("href") ?? ""}
                onChange={(e) => update({ href: e.target.value })}
              />
            </label>
          )}

          {sel instanceof HTMLImageElement && (
            <label style={{ display: "block", marginTop: 10 }}>
              <span style={{ fontWeight: 600 }}>Image URL</span>
              <input
                style={{ ...input, marginTop: 4 }}
                value={edit.src ?? sel.getAttribute("src") ?? ""}
                onChange={(e) => update({ src: e.target.value })}
              />
            </label>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
            {STYLE_FIELDS.map((f) => {
              const currentValue =
                edit.styles[f.key] ??
                (f.type === "color" ? rgbToHex(computed[f.key] as string) : (computed[f.key] as string)) ??
                "";
              return (
                <label key={f.key} style={{ display: "block" }}>
                  <span style={{ color: "#555", fontSize: 11 }}>{f.label}</span>
                  {f.type === "select" ? (
                    <select
                      style={{ ...input, marginTop: 2 }}
                      value={edit.styles[f.key] ?? ""}
                      onChange={(e) => update({ styles: { [f.key]: e.target.value } })}
                    >
                      {f.options!.map((o) => (
                        <option key={o} value={o}>
                          {o || `(${computed[f.key]})`}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "color" ? (
                    <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
                      <input
                        type="color"
                        style={{ width: 34, height: 30, padding: 0, border: "1px solid #ccc", borderRadius: 6 }}
                        value={currentValue || "#ffffff"}
                        onChange={(e) => update({ styles: { [f.key]: e.target.value } })}
                      />
                      <input
                        style={input}
                        value={edit.styles[f.key] ?? ""}
                        placeholder={currentValue || "none"}
                        onChange={(e) => update({ styles: { [f.key]: e.target.value } })}
                      />
                    </div>
                  ) : (
                    <input
                      style={{ ...input, marginTop: 2 }}
                      value={edit.styles[f.key] ?? ""}
                      placeholder={currentValue || f.placeholder}
                      onChange={(e) => update({ styles: { [f.key]: e.target.value } })}
                    />
                  )}
                </label>
              );
            })}
          </div>

          <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
            <input type="checkbox" checked={!!edit.hidden} onChange={(e) => update({ hidden: e.target.checked })} />
            Hide this element
          </label>

          <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
            <button style={btn()} onClick={resetSelected}>
              Undo edits on this element
            </button>
          </div>
          <p style={{ margin: "10px 0 0", color: "#777", fontSize: 11 }}>
            Edits are saved in this browser only. Use &quot;Copy changes&quot; and paste them to Claude to make them real.
          </p>
        </div>
      )}
    </div>
  );
}
