import { CATALOG, DISPLAY_TYPES } from "./catalog";
import type {
  FieldOption,
  FieldType,
  FormField,
  FormSection,
  FormSettings,
  FormTheme,
  LogicCondition,
  LogicGroup,
  LogicRule,
} from "./types";

export function uid(prefix: string) {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(8));
  const body = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${body}`;
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

export function option(label: string, value = slugify(label).replace(/-/g, "_")): FieldOption {
  return { id: uid("opt"), label, value };
}

const NATIONALITIES = ["India", "United States", "United Kingdom", "United Arab Emirates", "Singapore", "Australia", "Canada", "Germany", "France", "Nepal", "Other"];

export function emptyTheme(): FormTheme {
  return {
    logoUrl: "",
    backgroundColor: "#f6f7f9",
    primaryColor: "#111827",
    secondaryColor: "#4b5563",
    fontFamily: "Inter",
    fontSize: 16,
    buttonStyle: "solid",
    radius: 12,
    inputStyle: "outline",
    headerImage: "",
    backgroundImage: "",
    footer: "Your details are used only for this stay.",
  };
}

export function emptySettings(): FormSettings {
  return { multiStep: true, preventDuplicate: true, allowSave: true, secureLinks: false };
}

export function createField(type: FieldType, label?: string): FormField {
  const meta = CATALOG.find((item) => item.type === type);
  const name = slugify(label || meta?.name || type).replace(/-/g, "_");
  const field: FormField = {
    id: uid("fld"),
    type,
    label: label || meta?.name || "Field",
    name,
    placeholder: "",
    description: "",
    instructions: "",
    required: !DISPLAY_TYPES.has(type) && type !== "hidden" && type !== "calculated" && type !== "divider",
    defaultValue: "",
    hidden: type === "hidden",
    width: "full",
    minLength: null,
    maxLength: type === "short_text" ? 120 : type === "long_text" ? 2000 : null,
    pattern: "",
    errorMessage: "",
    options: [],
    searchable: type === "dropdown" || type === "nationality",
    minSelections: null,
    maxSelections: null,
    accept: type === "camera" ? ["image/jpeg", "image/png", "image/webp"] : ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    maxFileSizeMb: 8,
    maxFiles: type === "camera" || type === "signature" ? 1 : 3,
    multiple: type === "document",
    cameraFacing: "environment",
    allowGallery: true,
    imageQuality: 0.82,
    dateFormat: "YYYY-MM-DD",
    minDate: "",
    maxDate: "",
    disablePast: false,
    disableFuture: false,
    clearable: true,
    content: "",
    imageUrl: "",
    videoUrl: "",
    formula: "",
    minItems: 1,
    maxItems: 6,
    primaryFields: [],
    additionalFields: [],
    role: "",
  };

  if (type === "dropdown" || type === "multiple_choice" || type === "checkboxes" || type === "room") {
    field.options = [option("Option 1", "option_1"), option("Option 2", "option_2")];
  }
  if (type === "nationality") field.options = NATIONALITIES.map((country) => option(country, slugify(country).replace(/-/g, "_")));
  if (type === "terms") {
    field.content = "I have read the house rules and agree to follow them during my stay.";
    field.label = "House rules";
  }
  if (type === "consent") {
    field.content = "I consent to the property storing my check-in details for this reservation.";
    field.label = "Privacy consent";
  }
  if (type === "heading") field.content = "Heading";
  if (type === "description") field.content = "Add a short note for the guest.";
  if (type === "info") field.content = "Useful information appears here.";
  if (type === "calculated") {
    field.required = false;
    field.formula = "";
    field.placeholder = "Computed from other answers";
  }
  if (type === "guests") {
    field.required = true;
    field.minItems = 1;
    field.maxItems = 8;
    field.primaryFields = guestFields(true);
    field.additionalFields = guestFields(false);
    field.role = "guest_count";
  }
  if (type === "phone") field.placeholder = "98765 43210";
  if (type === "email") field.placeholder = "name@email.com";
  if (type === "hidden") field.required = false;
  return field;
}

function guestFields(primary: boolean): FormField[] {
  const name = createField("short_text", "Full name");
  name.required = true;
  name.role = primary ? "guest_name" : "";
  const age = createField("number", "Age");
  age.required = true;
  age.minLength = 0;
  age.maxLength = 120;
  const gender = createField("dropdown", "Gender");
  gender.options = [option("Female", "female"), option("Male", "male"), option("Other", "other"), option("Prefer not to say", "unspecified")];
  const nationality = createField("nationality", "Nationality");
  const phone = createField("phone", "Phone");
  phone.required = primary;
  const idType = createField("dropdown", "ID type");
  idType.required = false;
  idType.options = [option("Passport", "passport"), option("Driving licence", "licence"), option("Other government ID", "other")];
  const idNumber = createField("short_text", "ID number");
  idNumber.required = false;
  const upload = createField("document", "ID document");
  upload.required = false;
  upload.maxFiles = 2;
  return [name, age, gender, nationality, phone, idType, idNumber, upload];
}

export function createSection(title = "New section"): FormSection {
  return { id: uid("sec"), title, description: "", hidden: false, fields: [] };
}

export function cloneField(field: FormField): FormField {
  return {
    ...field,
    id: uid("fld"),
    name: `${field.name}_copy`,
    options: field.options.map((item) => ({ ...item, id: uid("opt") })),
    primaryFields: field.primaryFields.map(cloneField),
    additionalFields: field.additionalFields.map(cloneField),
  };
}

export function cloneSection(section: FormSection): FormSection {
  return {
    ...section,
    id: uid("sec"),
    title: `${section.title} copy`,
    fields: section.fields.map(cloneField),
  };
}

export function allFields(sections: FormSection[]): FormField[] {
  const list: FormField[] = [];
  const walk = (fields: FormField[]) => {
    fields.forEach((field) => {
      list.push(field);
      walk(field.primaryFields);
      walk(field.additionalFields);
    });
  };
  sections.forEach((section) => walk(section.fields));
  return list;
}

export function uniqueName(sections: FormSection[], base: string, exceptId?: string) {
  const taken = new Set(allFields(sections).filter((field) => field.id !== exceptId).map((field) => field.name));
  const root = slugify(base).replace(/-/g, "_") || "field";
  let name = root;
  let index = 2;
  while (taken.has(name)) {
    name = `${root}_${index}`;
    index += 1;
  }
  return name;
}

export function findField(sections: FormSection[], id: string): FormField | null {
  return allFields(sections).find((field) => field.id === id) || null;
}

export function findSection(sections: FormSection[], id: string) {
  return sections.find((section) => section.id === id) || sections.find((section) => section.fields.some((field) => field.id === id)) || null;
}

function mapFieldList(fields: FormField[], id: string, updater: (field: FormField) => FormField): FormField[] {
  return fields.map((field) => {
    if (field.id === id) return updater(field);
    if (!field.primaryFields.length && !field.additionalFields.length) return field;
    return {
      ...field,
      primaryFields: mapFieldList(field.primaryFields, id, updater),
      additionalFields: mapFieldList(field.additionalFields, id, updater),
    };
  });
}

export function updateField(sections: FormSection[], id: string, updater: (field: FormField) => FormField) {
  return sections.map((section) => ({ ...section, fields: mapFieldList(section.fields, id, updater) }));
}

export function removeField(sections: FormSection[], id: string) {
  const strip = (fields: FormField[]): FormField[] =>
    fields.filter((field) => field.id !== id).map((field) => ({ ...field, primaryFields: strip(field.primaryFields), additionalFields: strip(field.additionalFields) }));
  return sections.map((section) => ({ ...section, fields: strip(section.fields) }));
}

export function insertField(sections: FormSection[], sectionId: string, index: number, field: FormField) {
  return sections.map((section) => {
    if (section.id !== sectionId) return section;
    const fields = [...section.fields];
    fields.splice(Math.max(0, Math.min(index, fields.length)), 0, field);
    return { ...section, fields };
  });
}

export function moveField(sections: FormSection[], fieldId: string, toSectionId: string, toIndex: number) {
  let moving: FormField | null = null;
  const stripped = sections.map((section) => ({
    ...section,
    fields: section.fields.filter((field) => {
      if (field.id === fieldId) {
        moving = field;
        return false;
      }
      return true;
    }),
  }));
  if (!moving) return sections;
  return insertField(stripped, toSectionId, toIndex, moving);
}

export function condition(fieldId = "", op: LogicCondition["op"] = "eq", value = ""): LogicCondition {
  return { id: uid("cond"), fieldId, op, value };
}

export function group(partial?: Partial<LogicGroup>): LogicGroup {
  return { id: uid("grp"), join: partial?.join || "and", conditions: partial?.conditions || [condition()], groups: partial?.groups || [] };
}

export function rule(targetId: string, action: LogicRule["action"], when?: LogicGroup): LogicRule {
  return { id: uid("rule"), when: when || group(), action, targetId };
}

export function guestCheckInTemplate() {
  const booking = createField("short_text", "Booking ID");
  booking.role = "booking_id";
  booking.placeholder = "Reservation reference";
  booking.required = true;

  const arrival = createField("date", "Check-in date");
  arrival.role = "check_in";
  arrival.disablePast = true;
  const departure = createField("date", "Check-out date");
  departure.role = "check_out";
  const room = createField("room", "Room");
  room.required = false;
  room.options = [option("Entire place", "entire"), option("Room 1", "room_1"), option("Room 2", "room_2")];

  const guestName = createField("short_text", "Full name");
  guestName.role = "guest_name";
  guestName.placeholder = "Name as on the booking";
  const email = createField("email", "Email");
  email.role = "email";
  const phone = createField("phone", "Phone");
  const nationality = createField("nationality", "Nationality");
  nationality.role = "nationality";
  const party = createField("number", "Number of guests");
  party.role = "guest_count";
  party.minLength = 1;
  party.maxLength = 20;
  party.defaultValue = "1";
  party.description = "Include the primary guest.";

  const passportNo = createField("short_text", "Passport number");
  passportNo.hidden = true;
  const passportFile = createField("document", "Passport upload");
  passportFile.hidden = true;
  const visa = createField("long_text", "Visa details");
  visa.required = false;
  visa.hidden = true;

  const guests = createField("guests", "Guest records");
  guests.role = "";
  guests.description = "Add every guest staying at the property.";

  const vehicle = createField("multiple_choice", "Travelling with a vehicle");
  vehicle.options = [option("Yes", "yes"), option("No", "no")];
  vehicle.defaultValue = "no";
  const registration = createField("short_text", "Vehicle registration number");
  registration.hidden = true;
  const arrivalTime = createField("time", "Expected arrival time");
  arrivalTime.required = false;

  const idDoc = createField("document", "Identity document");
  idDoc.description = "Passport, licence, or another government ID. Aadhaar is not required.";
  idDoc.required = false;
  const photo = createField("camera", "Guest photograph");
  photo.required = false;

  const terms = createField("terms", "House rules");
  const consent = createField("consent", "Privacy consent");
  const signature = createField("signature", "Signature");

  const sections: FormSection[] = [
    { id: uid("sec"), title: "Booking details", description: "Tell us which stay this check-in is for.", hidden: false, fields: [booking, arrival, departure, room] },
    { id: uid("sec"), title: "Primary guest", description: "The person responsible for the booking.", hidden: false, fields: [guestName, email, phone, nationality, party] },
    { id: uid("sec"), title: "Identity verification", description: "Only collect what you need for this stay.", hidden: false, fields: [passportNo, passportFile, visa, idDoc, photo] },
    { id: uid("sec"), title: "Additional guests", description: "Add a record for each person travelling with the primary guest.", hidden: true, fields: [guests] },
    { id: uid("sec"), title: "Arrival details", description: "", hidden: false, fields: [arrivalTime, vehicle, registration] },
    { id: uid("sec"), title: "Declaration", description: "Confirm the details and sign.", hidden: false, fields: [terms, consent, signature] },
  ];

  const foreign = group({
    join: "and",
    conditions: [condition(nationality.id, "neq", "india"), condition(nationality.id, "not_empty", "")],
  });
  const rules: LogicRule[] = [
    rule(passportNo.id, "show", foreign),
    rule(passportFile.id, "show", { ...group({ join: "and", conditions: [condition(nationality.id, "neq", "india"), condition(nationality.id, "not_empty", "")] }) }),
    rule(visa.id, "show", { ...group({ join: "and", conditions: [condition(nationality.id, "neq", "india"), condition(nationality.id, "not_empty", "")] }) }),
    rule(sections[3].id, "show_section", group({ conditions: [condition(party.id, "gt", "1")] })),
    rule(registration.id, "show", group({ conditions: [condition(vehicle.id, "eq", "yes")] })),
  ];

  return { sections, rules, welcome: "Complete this short check-in before you arrive. It usually takes a few minutes." };
}

export function blankFormParts() {
  return {
    sections: [createSection("Booking details"), createSection("Guest information"), createSection("Declaration")],
    rules: [] as LogicRule[],
    welcome: "Welcome. Please complete this check-in form.",
  };
}
