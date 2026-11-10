export function Icon({ name, className = "size-4" }: { name: string; className?: string }) {
  const common = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (name) {
    case "align":
      return <svg {...common}><path d="M4 6h16M4 12h16M4 18h10" /></svg>;
    case "mail":
      return <svg {...common}><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>;
    case "phone":
      return <svg {...common}><path d="M8 3h3l1 4-2 1a12 12 0 0 0 6 6l1-2 4 1v3c0 1-1 2-2 2A16 16 0 0 1 4 5c0-1 1-2 2-2z" /></svg>;
    case "hash":
      return <svg {...common}><path d="m9 4-2 16M17 4l-2 16M4 9h16M3 15h16" /></svg>;
    case "chevron":
      return <svg {...common}><path d="m6 9 6 6 6-6" /></svg>;
    case "circle":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></svg>;
    case "check":
      return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8 12 3 3 5-6" /></svg>;
    case "calendar":
      return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>;
    case "clock":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>;
    case "link":
      return <svg {...common}><path d="M10 14a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" /></svg>;
    case "file":
      return <svg {...common}><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v6h6" /></svg>;
    case "camera":
      return <svg {...common}><path d="M4 8h4l2-2h4l2 2h4v11H4z" /><circle cx="12" cy="13" r="3" /></svg>;
    case "pen":
      return <svg {...common}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13 7 4 4" /></svg>;
    case "scroll":
      return <svg {...common}><path d="M7 4h11v16H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /><path d="M9 8h7M9 12h7" /></svg>;
    case "shield":
      return <svg {...common}><path d="M12 3 5 6v6c0 4 3 6 7 8 4-2 7-4 7-8V6z" /></svg>;
    case "users":
      return <svg {...common}><path d="M8 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 19c.5-2 2.4-3 5-3s4.5 1 5 3M14 16c2 0 3.6.8 4 3" /></svg>;
    case "map":
      return <svg {...common}><path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3z" /><path d="M9 3v15M15 6v15" /></svg>;
    case "globe":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2 2.2 2 13.8 0 16M12 4c-2 2.2-2 13.8 0 16" /></svg>;
    case "bed":
      return <svg {...common}><path d="M3 18V8m0 6h18v4M7 10h6a4 4 0 0 1 4 4" /></svg>;
    case "eye-off":
      return <svg {...common}><path d="M4 4l16 16M9 9a3 3 0 0 0 4 4M6 6C4 7.5 3 10 3 12c2 4 5 6 9 6 1.5 0 2.8-.4 4-1M10 5.2A9 9 0 0 1 12 5c4 0 7 2 9 7-.4 1.1-1 2.1-1.7 3" /></svg>;
    case "sigma":
      return <svg {...common}><path d="M17 5H7l6 7-6 7h10" /></svg>;
    case "heading":
      return <svg {...common}><path d="M6 5v14M18 5v14M6 12h12" /></svg>;
    case "text":
      return <svg {...common}><path d="M5 6h14M12 6v12" /></svg>;
    case "info":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 11v5M12 8h.01" /></svg>;
    case "image":
      return <svg {...common}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="m8 15 3-3 2 2 2-2 3 3" /></svg>;
    case "video":
      return <svg {...common}><rect x="3" y="6" width="12" height="12" rx="2" /><path d="m15 10 6-3v10l-6-3z" /></svg>;
    case "minus":
      return <svg {...common}><path d="M5 12h14" /></svg>;
    default:
      return <svg {...common}><path d="M5 7h14M5 12h14M5 17h8" /></svg>;
  }
}
