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

// bookedLabel is a fallback only: the site shows a monthly count from src/lib/bookings.ts.
// lat/lng are the listing pins from Airbnb, which are approximate until a guest books.
export const seedProperties: Property[] = [
  {
    slug: "central-located-3bhk",
    title: "Central Located 3BHK",
    city: "Thane",
    region: "THANE WEST, MAHARASHTRA",
    blurb: "A spacious 3BHK with parking, a short walk from Lakeshore (Viviana) Mall",
    description:
      "Big-group getaways, family visits and long work trips all fit comfortably in this centrally located 3BHK. Three bedrooms with a king bed and cosy singles, two bathrooms, a stylish living room with a TV, and a kitchen and washing machine make it feel like home from day one. Stroll 300 m to Lakeshore Mall (formerly Viviana) for shopping, dining and movies, or unwind at Irish House, just a short walk away. Jupiter Hospital is right beside the building, the Eastern Express Highway is minutes away, and there's free parking for one car on the premises.",
    cardRating: 4.7,
    rating: 4.7,
    reviewCount: 7,
    guestsLabel: "Up to 10 Guests",
    bedroomsLabel: "3 Bedrooms",
    badge: "Prime Location",
    bookedLabel: "Booked 25 times last month",
    address: "Near Lakeshore Mall & Jupiter Hospital, Thane West, Maharashtra",
    walkNote: "3 min walk to Lakeshore Mall",
    lat: 19.21081,
    lng: 72.97383,
    cardImages: [
      "/images/stay-2.webp",
    ],
    gallery: [
      "/images/stay-2.webp",
      "/images/stays/central-3bhk/living-room.webp",
      "/images/stays/central-3bhk/living-room-sofa.webp",
      "/images/stays/central-3bhk/living-room-ceiling.webp",
      "/images/stays/central-3bhk/hallway.webp",
      "/images/stays/central-3bhk/bedroom-1.webp",
      "/images/stays/central-3bhk/bedroom-1-wardrobe.webp",
      "/images/stays/central-3bhk/bedroom-2.webp",
      "/images/stays/central-3bhk/bedroom-2-bed.webp",
      "/images/stays/central-3bhk/bedroom-2-beds.webp",
      "/images/stays/central-3bhk/bedroom-3.webp",
      "/images/stays/central-3bhk/bedroom-3-bed.webp",
      "/images/stays/central-3bhk/kitchen-hob.webp",
      "/images/stays/central-3bhk/kitchen-sink.webp",
      "/images/stays/central-3bhk/microwave.webp",
      "/images/stays/central-3bhk/bathroom-1.webp",
      "/images/stays/central-3bhk/bathroom-2.webp",
      "/images/stays/central-3bhk/bathroom-2-wc.webp",
      "/images/stays/central-3bhk/geyser.webp",
    ],
    amenities: [
      "Safe & Secure",
      "Female-Friendly",
      "City-Centred",
      "Kitchen Space",
      "Wi-Fi",
      "TV",
      "Air Conditioning",
      "Washing Machine",
      "Private Parking",
      "Comfortable Living",
    ],
    nearby: [
      {
        category: "Shopping",
        places: [
          { name: "Lakeshore Mall (Viviana)", distance: "300 m" },
        ],
      },
      {
        category: "Dining",
        places: [
          { name: "Irish House", distance: "300 m" },
        ],
      },
      {
        category: "Healthcare",
        places: [
          { name: "Jupiter Hospital", distance: "Next door" },
        ],
      },
      {
        category: "Attractions",
        places: [
          { name: "Our Lady of Mercy Church", distance: "1.5 km" },
          { name: "St John the Baptist Church", distance: "1.8 km" },
        ],
      },
    ],
    maxGuests: "Up to 10 guests",
    ...sharedRules,
  },
  {
    slug: "boho-2-bhk",
    title: "Boho 2 BHK",
    city: "Thane",
    region: "THANE WEST, MAHARASHTRA",
    blurb: "A colourful boho 2BHK steps from Thane Station and the city's best shopping streets",
    description:
      "Step off the train and into a calm, colour-filled home. This boho 2BHK sits right by Thane Station, between Ram Maruti Road and Gokhale Road, the two best shopping streets in Thane, yet the flat itself stays quiet and serene. Two king-bed bedrooms with roomy wardrobes, two bathrooms with hot water, a bright living room with a 43-inch HDTV and a fully equipped kitchen with a fridge, microwave and water purifier make it easy to settle in. Travelling as a big group? Extra floor mattresses let the whole gang stay together. Masunda Lake and some of Thane's favourite cafes are a short stroll away, and there's pay-and-park right across the road.",
    cardRating: 4.4,
    rating: 4.4,
    reviewCount: 12,
    guestsLabel: "Up to 15 Guests",
    bedroomsLabel: "2 Bedrooms",
    badge: "Guest's Favourite",
    bookedLabel: "Booked 25 times last month",
    address: "Ram Maruti Road & Gokhale Road, near Thane Station, Thane West, Maharashtra",
    walkNote: "5 min walk to Thane Station",
    lat: 19.18794,
    lng: 72.97286,
    cardImages: [
      "/images/stay-3.webp",
    ],
    gallery: [
      "/images/stay-3.webp",
      "/images/gallery-3.webp",
      "/images/gallery-2.webp",
      "/images/gallery-4.webp",
      "/images/gallery-5.webp",
      "/images/stays/boho-2-bhk/living-room.webp",
      "/images/stays/boho-2-bhk/wall-planters.webp",
      "/images/stays/boho-2-bhk/bedroom-1.webp",
      "/images/stays/boho-2-bhk/bedroom-1-wardrobe.webp",
      "/images/stays/boho-2-bhk/bedroom-1-bed.webp",
      "/images/stays/boho-2-bhk/bedroom-2.webp",
      "/images/stays/boho-2-bhk/bedroom-2-wardrobe.webp",
      "/images/stays/boho-2-bhk/bedroom-2-bed.webp",
      "/images/stays/boho-2-bhk/ottoman.webp",
      "/images/stays/boho-2-bhk/kitchen-hob.webp",
      "/images/stays/boho-2-bhk/kitchen-purifier.webp",
      "/images/stays/boho-2-bhk/fridge.webp",
      "/images/stays/boho-2-bhk/microwave.webp",
      "/images/stays/boho-2-bhk/kitchen-plates.webp",
      "/images/stays/boho-2-bhk/kitchen-bowls.webp",
      "/images/stays/boho-2-bhk/fridge-open.webp",
      "/images/stays/boho-2-bhk/washing-machine.webp",
      "/images/stays/boho-2-bhk/bathroom-1.webp",
      "/images/stays/boho-2-bhk/bathroom-2.webp",
      "/images/stays/boho-2-bhk/balcony-view.webp",
    ],
    amenities: [
      "Safe & Secure",
      "Female-Friendly",
      "City-Centred",
      "Kitchen Space",
      "Wi-Fi",
      "Air Conditioning",
      "43-inch HDTV",
      "Washing Machine",
      "Water Purifier",
      "Hot Water",
      "Pay & Park Nearby",
      "Comfortable Living",
    ],
    nearby: [
      {
        category: "Transport",
        places: [
          { name: "Thane Railway Station", distance: "5 min walk" },
        ],
      },
      {
        category: "Shopping",
        places: [
          { name: "Ram Maruti Road", distance: "Next door" },
          { name: "Gokhale Road", distance: "Next door" },
        ],
      },
      {
        category: "Dining",
        places: [
          { name: "Commander", distance: "100 m" },
          { name: "Puzzle", distance: "100 m" },
        ],
      },
      {
        category: "Nature",
        places: [
          { name: "Masunda Lake", distance: "700 m" },
          { name: "Lokmanya Tilak Udyan", distance: "Short walk" },
        ],
      },
      {
        category: "Landmarks",
        places: [
          { name: "Chhatrapati Shivaji Maharaj Statue", distance: "600 m" },
        ],
      },
    ],
    maxGuests: "Up to 15 guests (8 on floor mattresses)",
    ...sharedRules,
  },
  {
    slug: "moviemax-1bhk-majiwada",
    title: "MovieMax 1BHK",
    city: "Thane",
    region: "MAJIWADA, THANE, MAHARASHTRA",
    blurb: "Your own private cinema: a stylish 1BHK with a big-screen projector in Majiwada",
    description:
      "Turn any evening into a movie night. This stylish 1BHK comes with its own big-screen projector, plush recliner seating and warm, designer lighting, so the best seat in the house is always yours. Sleep well in the air-conditioned bedroom, then whip up snacks in a kitchen stocked with a microwave, fridge, induction cooktop and all the utensils you need for a get-together. You're on the service road towards Lodha in Majiwada, a minute from McDonald's and moments from Lake City Mall and The Boulevard, with every food delivery app at your door and free parking on the premises. Please note: the flat is on the third floor with no lift.",
    cardRating: 5,
    rating: 5,
    reviewCount: 1,
    guestsLabel: "Up to 4 Guests",
    bedroomsLabel: "1 Bedroom",
    badge: "New",
    bookedLabel: "Booked 25 times last month",
    address: "Service Road towards Lodha, Majiwada, Thane, Maharashtra",
    walkNote: "1 min walk to McDonald's",
    lat: 19.2122,
    lng: 72.9797,
    cardImages: [
      "/images/stays/moviemax-1bhk/projector.webp",
    ],
    gallery: [
      "/images/stays/moviemax-1bhk/projector.webp",
      "/images/stays/moviemax-1bhk/living-room.webp",
      "/images/stays/moviemax-1bhk/bedroom.webp",
      "/images/stays/moviemax-1bhk/bedroom-2.webp",
      "/images/stays/moviemax-1bhk/display-shelf.webp",
      "/images/stays/moviemax-1bhk/display-shelf-2.webp",
      "/images/stays/moviemax-1bhk/kitchen.webp",
      "/images/stays/moviemax-1bhk/kitchen-drawer.webp",
      "/images/stays/moviemax-1bhk/washbasin.webp",
      "/images/stays/moviemax-1bhk/bathroom.webp",
      "/images/stays/moviemax-1bhk/utility.webp",
    ],
    amenities: [
      "Movie Projector",
      "Air Conditioning",
      "Kitchen Space",
      "Wi-Fi",
      "TV",
      "Washing Machine",
      "Private Parking",
      "Comfortable Living",
    ],
    nearby: [
      {
        category: "Dining",
        places: [
          { name: "McDonald's", distance: "1 min walk" },
          { name: "The Boulevard", distance: "400 m" },
        ],
      },
      {
        category: "Shopping",
        places: [
          { name: "Lake City Mall", distance: "500 m" },
        ],
      },
      {
        category: "Attractions",
        places: [
          { name: "Jari Mari Mata Temple", distance: "1.9 km" },
          { name: "St John the Baptist Church", distance: "2.0 km" },
        ],
      },
    ],
    maxGuests: "Up to 4 guests",
    ...sharedRules,
    smoking: "Allowed",
  },
];

export function cloneSeed(): Property[] {
  return JSON.parse(JSON.stringify(seedProperties)) as Property[];
}
