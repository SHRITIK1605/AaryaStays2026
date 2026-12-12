export type NearbyGroup = {
  category: string;
  places: { name: string; distance: string }[];
};

export type Property = {
  slug: string;
  title: string;
  city: string;
  region: string;
  blurb: string;
  description: string;
  cardRating: number;
  rating: number;
  reviewCount: number;
  guestsLabel: string;
  bedroomsLabel: string;
  badge: string;
  bookedLabel: string;
  address: string;
  walkNote: string;
  lat: number;
  lng: number;
  cardImages: string[];
  gallery: string[];
  amenities: string[];
  nearby: NearbyGroup[];
  hostName: string;
  hostNote: string;
  hostImage: string;
  checkIn: string;
  checkOut: string;
  cancellation: string;
  maxGuests: string;
  pets: string;
  smoking: string;
  tagline?: string;
  highlights?: string[];
  /** Photos on the homepage card, in order; the first is the cover. Set from the admin. */
  homePhotos?: string[];
};

export const CARD_RATIO = { width: 400, height: 220, label: "20:11" };
export const GALLERY_RATIO = { width: 1240, height: 539, label: "1240:539" };
