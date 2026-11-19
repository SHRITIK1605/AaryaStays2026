import type { Property } from "./types";

const sharedRules = {
  checkIn: "12:00 PM",
  checkOut: "10:00 AM",
  cancellation: "Free untill 7 days prior",
  pets: "Not permitted",
  smoking: "Outdoors only",
  hostName: "Rohit Arya",
  hostNote: "Typically responds in a few hours",
  hostImage: "/images/host-rohit.webp",
};

const nearby: Property["nearby"] = [
  {
    category: "Nature",
    places: [
      { name: "Upvan Lake", distance: "3.2 km" },
      { name: "Yeoor Hills", distance: "7.4 km" },
    ],
  },
  {
    category: "Dining",
    places: [
      { name: "Kunj Vihar Restaurant", distance: "0.5 km" },
      { name: "Mamledar Misal", distance: "1.4 km" },
    ],
  },
  {
    category: "Shopping",
    places: [
      { name: "Navarang Shopping Complex", distance: "0.2 km" },
      { name: "Korum Mall", distance: "1.8 km" },
    ],
  },
  {
    category: "Transport",
    places: [
      { name: "Thane Railway Station", distance: "0.7 km" },
      { name: "Auto Rickshaw Stand", distance: "0.2 km" },
    ],
  },
];

export const seedProperties: Property[] = [
  {
    slug: "central-located-3bhk",
    title: "Central Located 3BHK",
    city: "Thane",
    region: "THANE, MAHARASHTRA",
    blurb: "Stay near Thane’s shopping, entertainment and healthcare hubs",
    description:
      "Enjoy the best of city living with Ram Maruti Road and Gokhale Road nearby, while the apartment itself offers a quiet space to unwind.",
    cardRating: 4.1,
    rating: 4.9,
    reviewCount: 12,
    guestsLabel: "6-8 Guest",
    bedroomsLabel: "Bedrooms",
    badge: "Prime Location",
    bookedLabel: "Booked 34 times last month",
    address: "Ram Maruti Road, Gokhale Road, Thane, Maharashtra",
    walkNote: "4 min walk to Thane Station",
    lat: 19.1863,
    lng: 72.975,
    cardImages: ["/images/stay-1.webp"],
    gallery: [
      "/images/stay-3.webp",
      "/images/gallery-2.webp",
      "/images/gallery-3.webp",
      "/images/gallery-4.webp",
      "/images/gallery-5.webp",
    ],
    amenities: [
      "Safe & Secure",
      "Female-Friendly",
      "Kitchen Space",
      "City-Centred",
      "Private Parking",
      "Comfortable Living",
      "Wi-Fi",
      "Air Conditioning",
      "Washing Machine",
    ],
    nearby,
    maxGuests: "Up to 6 guests",
    ...sharedRules,
  },
  {
    slug: "boho-2-bhk",
    title: "Boho 2 BHK",
    city: "Thane",
    region: "THANE, MAHARASHTRA",
    blurb: "Stay near Thane’s shopping, entertainment and healthcare hubs",
    description:
      "A warm, lived-in apartment with soft seating, filtered light, and an easy walk to Thane station, cafes, and the market streets.",
    cardRating: 4.4,
    rating: 4.4,
    reviewCount: 12,
    guestsLabel: "4 Guest",
    bedroomsLabel: "2 Bedrooms",
    badge: "Guest's Favourite",
    bookedLabel: "Booked 14 times last month",
    address: "Ram Maruti Road, Gokhale Road, Thane, Maharashtra",
    walkNote: "4 min walk to Thane Station",
    lat: 19.1924,
    lng: 72.9782,
    cardImages: ["/images/stay-2.webp"],
    gallery: ["/images/stay-2.webp", "/images/gallery-3.webp", "/images/gallery-4.webp"],
    amenities: [
      "Safe & Secure",
      "Female-Friendly",
      "Kitchen Space",
      "Wi-Fi",
      "Air Conditioning",
      "Comfortable Living",
    ],
    nearby,
    maxGuests: "Up to 4 guests",
    ...sharedRules,
  },
  {
    slug: "1-bhk-apartment",
    title: "1 BHK Apartment",
    city: "Thane",
    region: "THANE, MAHARASHTRA",
    blurb: "Stay near Thane’s shopping, entertainment and healthcare hubs",
    description:
      "A compact city apartment for one or two guests, with a quiet living room, a working kitchen, and Thane station a short walk away.",
    cardRating: 4.1,
    rating: 4.1,
    reviewCount: 8,
    guestsLabel: "2 Guest",
    bedroomsLabel: "1 Bedroom",
    badge: "Our last few rooms",
    bookedLabel: "Booked 29 times last month",
    address: "Ram Maruti Road, Gokhale Road, Thane, Maharashtra",
    walkNote: "4 min walk to Thane Station",
    lat: 19.1811,
    lng: 72.9688,
    cardImages: ["/images/stay-3.webp"],
    gallery: ["/images/stay-3.webp", "/images/gallery-2.webp", "/images/gallery-5.webp"],
    amenities: ["Safe & Secure", "Female-Friendly", "Kitchen Space", "Wi-Fi", "Air Conditioning"],
    nearby,
    maxGuests: "Up to 2 guests",
    ...sharedRules,
  },
];

export function cloneSeed(): Property[] {
  return JSON.parse(JSON.stringify(seedProperties)) as Property[];
}
