export type StoredFile = {
  key: string;
  name: string;
  contentType: string;
};

export type StoredCheckIn = {
  id: string;
  submittedAt: string;
  firstName: string;
  lastName: string;
  gender: string;
  purposeOfStay: string;
  ageGroup: string;
  nationality: string;
  arrivalDate: string;
  departureDate: string;
  contactIso: string;
  contactDialCode: string;
  contactNumber: string;
  whatsappSameAsContact: boolean;
  whatsappIso: string;
  whatsappDialCode: string;
  whatsappNumber: string;
  houseRulesAccepted: boolean;
  aadhaarFront: StoredFile[];
  aadhaarBack: StoredFile[];
  livePhoto: StoredFile | null;
  signature: StoredFile | null;
  couplePics: {
    pic1: StoredFile | null;
    pic2: StoredFile | null;
    pic3: StoredFile | null;
  } | null;
};

export type CheckInFilters = {
  search: string;
  gender: string;
  purposeOfStay: string;
  ageGroup: string;
  nationality: string;
  arrivalFrom: string;
  departureTo: string;
};

export const EMPTY_FILTERS: CheckInFilters = {
  search: "",
  gender: "",
  purposeOfStay: "",
  ageGroup: "",
  nationality: "",
  arrivalFrom: "",
  departureTo: "",
};

export const PAGE_SIZE = 50;

export type FileView = {
  name: string;
  url: string;
};

export type CheckInView = Omit<StoredCheckIn, "aadhaarFront" | "aadhaarBack" | "livePhoto" | "signature" | "couplePics"> & {
  contactDisplay: string;
  whatsappDisplay: string;
  submittedDate: string;
  aadhaarFront: FileView[];
  aadhaarBack: FileView[];
  livePhoto: FileView | null;
  signature: FileView | null;
  couplePics: {
    pic1: FileView | null;
    pic2: FileView | null;
    pic3: FileView | null;
  } | null;
};
