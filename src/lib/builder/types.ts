export type Role = "owner" | "manager" | "staff";

export type FieldWidth = "full" | "half";

export type FieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "multiple_choice"
  | "checkboxes"
  | "date"
  | "time"
  | "datetime"
  | "url"
  | "document"
  | "camera"
  | "signature"
  | "terms"
  | "consent"
  | "guests"
  | "address"
  | "nationality"
  | "room"
  | "hidden"
  | "calculated"
  | "heading"
  | "description"
  | "info"
  | "image"
  | "video"
  | "divider";

export type FieldRole = "" | "guest_name" | "booking_id" | "check_in" | "check_out" | "guest_count" | "email" | "nationality";

export type FieldOption = { id: string; label: string; value: string };

export type FormField = {
  id: string;
  type: FieldType;
  label: string;
  name: string;
  placeholder: string;
  description: string;
  instructions: string;
  required: boolean;
  defaultValue: string;
  hidden: boolean;
  width: FieldWidth;
  minLength: number | null;
  maxLength: number | null;
  pattern: string;
  errorMessage: string;
  options: FieldOption[];
  searchable: boolean;
  minSelections: number | null;
  maxSelections: number | null;
  accept: string[];
  maxFileSizeMb: number;
  maxFiles: number;
  multiple: boolean;
  cameraFacing: "user" | "environment" | "both";
  allowGallery: boolean;
  imageQuality: number;
  dateFormat: string;
  minDate: string;
  maxDate: string;
  disablePast: boolean;
  disableFuture: boolean;
  clearable: boolean;
  content: string;
  imageUrl: string;
  videoUrl: string;
  formula: string;
  minItems: number;
  maxItems: number;
  primaryFields: FormField[];
  additionalFields: FormField[];
  role: FieldRole;
};

export type FormSection = {
  id: string;
  title: string;
  description: string;
  hidden: boolean;
  fields: FormField[];
};

export type ConditionOp = "eq" | "neq" | "contains" | "not_contains" | "gt" | "lt" | "empty" | "not_empty";

export type LogicJoin = "and" | "or";

export type LogicCondition = {
  id: string;
  fieldId: string;
  op: ConditionOp;
  value: string;
};

export type LogicGroup = {
  id: string;
  join: LogicJoin;
  conditions: LogicCondition[];
  groups: LogicGroup[];
};

export type LogicAction = "show" | "hide" | "show_section" | "hide_section" | "require" | "optional";

export type LogicRule = {
  id: string;
  when: LogicGroup;
  action: LogicAction;
  targetId: string;
};

export type FormTheme = {
  logoUrl: string;
  backgroundColor: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: number;
  buttonStyle: "solid" | "outline" | "pill";
  radius: number;
  inputStyle: "outline" | "filled";
  headerImage: string;
  backgroundImage: string;
  footer: string;
};

export type FormSettings = {
  multiStep: boolean;
  preventDuplicate: boolean;
  allowSave: boolean;
  secureLinks: boolean;
};

export type FormSnapshot = {
  version: number;
  title: string;
  welcome: string;
  sections: FormSection[];
  rules: LogicRule[];
  theme: FormTheme;
  settings: FormSettings;
  publishedAt: string;
};

export type FormRecord = {
  id: string;
  orgId: string;
  propertyId: string;
  title: string;
  slug: string;
  welcome: string;
  status: "draft" | "published";
  sections: FormSection[];
  rules: LogicRule[];
  theme: FormTheme;
  settings: FormSettings;
  published: FormSnapshot | null;
  versions: FormSnapshot[];
  updatedAt: string;
  createdAt: string;
};

export type User = {
  id: string;
  orgId: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
};

export type Organization = {
  id: string;
  name: string;
  retentionDays: number;
  createdAt: string;
};

export type StayProperty = {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  logoUrl: string;
  createdAt: string;
};

export type UploadMeta = {
  id: string;
  orgId: string;
  formId: string;
  name: string;
  contentType: string;
  size: number;
  public: boolean;
  ownerToken: string;
  createdAt: string;
};

export type Submission = {
  id: string;
  orgId: string;
  formId: string;
  propertyId: string;
  status: "completed" | "pending" | "incomplete";
  verification: "unverified" | "verified" | "info_requested";
  answers: Record<string, unknown>;
  guestName: string;
  bookingId: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  email: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  termsAcceptedAt: string | null;
  termsVersion: string;
  note: string;
};

export type GuestDraft = {
  token: string;
  formId: string;
  orgId: string;
  version: number;
  answers: Record<string, unknown>;
  step: number;
  bookingId: string;
  updatedAt: string;
};

export type AuditEvent = {
  id: string;
  orgId: string;
  actorId: string;
  action: string;
  target: string;
  at: string;
};

export type AppNotification = {
  id: string;
  orgId: string;
  title: string;
  body: string;
  href: string;
  read: boolean;
  at: string;
};

export type Database = {
  users: User[];
  organizations: Organization[];
  properties: StayProperty[];
  forms: FormRecord[];
  submissions: Submission[];
  drafts: GuestDraft[];
  uploads: UploadMeta[];
  audit: AuditEvent[];
  notifications: AppNotification[];
};

export type EditorForm = {
  id: string;
  propertyId: string;
  title: string;
  slug: string;
  welcome: string;
  status: "draft" | "published";
  sections: FormSection[];
  rules: LogicRule[];
  theme: FormTheme;
  settings: FormSettings;
  publishedAt: string | null;
  publishedVersion: number;
};

export type PublicForm = {
  id: string;
  slug: string;
  propertyName: string;
  propertyAddress: string;
  version: number;
  title: string;
  welcome: string;
  sections: FormSection[];
  rules: LogicRule[];
  theme: FormTheme;
  settings: FormSettings;
};

export type FileAnswer = { id: string; name: string; contentType: string; size: number };

export type GuestAnswer = { primary: Record<string, unknown>; additional: Record<string, unknown>[] };

export type AddressAnswer = {
  line1: string;
  line2: string;
  city: string;
  region: string;
  postal: string;
  country: string;
};
