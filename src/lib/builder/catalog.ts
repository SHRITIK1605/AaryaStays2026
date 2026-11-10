import type { FieldType } from "./types";

export type CatalogItem = {
  type: FieldType;
  category: "Basic Fields" | "Document & Media" | "Advanced Fields" | "Content Elements";
  name: string;
  description: string;
  icon: string;
};

export const CATEGORIES = ["Basic Fields", "Document & Media", "Advanced Fields", "Content Elements"] as const;

export const CATALOG: CatalogItem[] = [
  { type: "short_text", category: "Basic Fields", name: "Short Text", description: "Single-line answer", icon: "type" },
  { type: "long_text", category: "Basic Fields", name: "Long Text", description: "Multi-line answer", icon: "align" },
  { type: "email", category: "Basic Fields", name: "Email", description: "Email address", icon: "mail" },
  { type: "phone", category: "Basic Fields", name: "Phone Number", description: "Phone with validation", icon: "phone" },
  { type: "number", category: "Basic Fields", name: "Number", description: "Numeric value", icon: "hash" },
  { type: "dropdown", category: "Basic Fields", name: "Dropdown", description: "Select one option", icon: "chevron" },
  { type: "multiple_choice", category: "Basic Fields", name: "Multiple Choice", description: "Pick one choice", icon: "circle" },
  { type: "checkboxes", category: "Basic Fields", name: "Checkboxes", description: "Select several options", icon: "check" },
  { type: "date", category: "Basic Fields", name: "Date Picker", description: "Calendar date", icon: "calendar" },
  { type: "time", category: "Basic Fields", name: "Time Picker", description: "Time of day", icon: "clock" },
  { type: "datetime", category: "Basic Fields", name: "Date & Time", description: "Date and time together", icon: "calendar" },
  { type: "url", category: "Basic Fields", name: "URL", description: "Website link", icon: "link" },
  { type: "document", category: "Document & Media", name: "Document Upload", description: "Files from the guest", icon: "file" },
  { type: "camera", category: "Document & Media", name: "Camera Capture", description: "Photo from the camera", icon: "camera" },
  { type: "signature", category: "Advanced Fields", name: "Signature Pad", description: "Drawn signature image", icon: "pen" },
  { type: "terms", category: "Advanced Fields", name: "Terms & Conditions", description: "Rules the guest accepts", icon: "scroll" },
  { type: "consent", category: "Advanced Fields", name: "Consent Checkbox", description: "Explicit consent", icon: "shield" },
  { type: "guests", category: "Advanced Fields", name: "Repeatable Guest Section", description: "Primary and extra guests", icon: "users" },
  { type: "address", category: "Advanced Fields", name: "Address", description: "Structured postal address", icon: "map" },
  { type: "nationality", category: "Advanced Fields", name: "Nationality", description: "Country of nationality", icon: "globe" },
  { type: "room", category: "Advanced Fields", name: "Room Selector", description: "Choose a room or unit", icon: "bed" },
  { type: "hidden", category: "Advanced Fields", name: "Hidden Field", description: "Stored value, not shown", icon: "eye-off" },
  { type: "calculated", category: "Advanced Fields", name: "Calculated Field", description: "Value from other answers", icon: "sigma" },
  { type: "heading", category: "Content Elements", name: "Heading", description: "Section heading", icon: "heading" },
  { type: "description", category: "Content Elements", name: "Description Text", description: "Supporting copy", icon: "text" },
  { type: "info", category: "Content Elements", name: "Information Block", description: "Callout for guests", icon: "info" },
  { type: "image", category: "Content Elements", name: "Image", description: "Illustration or logo", icon: "image" },
  { type: "video", category: "Content Elements", name: "Video", description: "Embedded video link", icon: "video" },
  { type: "divider", category: "Content Elements", name: "Divider", description: "Visual separator", icon: "minus" },
];

export const DISPLAY_TYPES = new Set<FieldType>(["heading", "description", "info", "image", "video", "divider"]);

export const OPTION_TYPES = new Set<FieldType>(["dropdown", "multiple_choice", "checkboxes", "nationality", "room"]);

export const FILE_TYPES = new Set<FieldType>(["document", "camera", "signature"]);

export function catalogItem(type: FieldType) {
  return CATALOG.find((item) => item.type === type);
}
