export const GENDERS = ["Male", "Female", "Other/Prefer not to say"] as const;

export const AGE_GROUPS = ["Below 18", "18-65", "Above 65"] as const;

export const PURPOSES = [
  "Family",
  "Friends",
  "Corporate",
  "Medical",
  "Event's Guest- Wedding, House Warming Etc",
  "Couple",
] as const;

export const NATIONALITIES = [
  "India",
  "Dubai",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Singapore",
  "Japan",
  "Saudi Arabia",
  "Italy",
  "Spain",
  "Switzerland",
  "Netherlands",
  "New Zealand",
  "South Africa",
  "Brazil",
  "Other",
] as const;

export const HOUSE_RULES = [
  "No uninformed visitors",
  "No loud music. Adherence to silent hours from 10pm - 8am",
  "No events",
  "No consumption of illegal substances",
  "No interaction/disturbance to neighbours, will maintain low profile in building",
] as const;

export const HOUSE_RULES_ACCEPTANCE =
  "I accept the house rules. I also understand that violation of house rules will attract immediate vacation of the house and deposit will be forfeited";

export const COUPLE_INSTRUCTION =
  "As a mandate by the management, an unmarried needs to upload 3 pics of theirs from the past of different occasions. This will help establish authenticity of their association.";

export type CountryCode = {
  iso: string;
  name: string;
  dial: string;
  flag: string;
};

export const COUNTRY_CODES: CountryCode[] = [
  { iso: "IN", name: "India", dial: "+91", flag: "🇮🇳" },
  { iso: "US", name: "United States", dial: "+1", flag: "🇺🇸" },
  { iso: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧" },
  { iso: "AE", name: "United Arab Emirates", dial: "+971", flag: "🇦🇪" },
  { iso: "CA", name: "Canada", dial: "+1", flag: "🇨🇦" },
  { iso: "AU", name: "Australia", dial: "+61", flag: "🇦🇺" },
  { iso: "DE", name: "Germany", dial: "+49", flag: "🇩🇪" },
  { iso: "FR", name: "France", dial: "+33", flag: "🇫🇷" },
  { iso: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬" },
  { iso: "JP", name: "Japan", dial: "+81", flag: "🇯🇵" },
  { iso: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦" },
  { iso: "IT", name: "Italy", dial: "+39", flag: "🇮🇹" },
  { iso: "ES", name: "Spain", dial: "+34", flag: "🇪🇸" },
  { iso: "CH", name: "Switzerland", dial: "+41", flag: "🇨🇭" },
  { iso: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱" },
  { iso: "NZ", name: "New Zealand", dial: "+64", flag: "🇳🇿" },
  { iso: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦" },
  { iso: "BR", name: "Brazil", dial: "+55", flag: "🇧🇷" },
  { iso: "IE", name: "Ireland", dial: "+353", flag: "🇮🇪" },
  { iso: "PT", name: "Portugal", dial: "+351", flag: "🇵🇹" },
  { iso: "SE", name: "Sweden", dial: "+46", flag: "🇸🇪" },
  { iso: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦" },
  { iso: "TH", name: "Thailand", dial: "+66", flag: "🇹🇭" },
  { iso: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾" },
  { iso: "LK", name: "Sri Lanka", dial: "+94", flag: "🇱🇰" },
  { iso: "NP", name: "Nepal", dial: "+977", flag: "🇳🇵" },
];

export const DEFAULT_COUNTRY = COUNTRY_CODES[0];
