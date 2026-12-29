// Public guide content for Aarya Stays. Each guide is rendered as an HTML page
// (/guides/<slug>, /homestay-in-thane) and as a Markdown mirror (<url>.md) from
// these same blocks, so the two never drift apart.

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "stays"; slugs?: string[] }
  | { type: "faq"; items: { q: string; a: string }[] }
  | { type: "links"; items: { href: string; label: string }[] }
  | { type: "table"; caption: string; head: string[]; rows: string[][] }
  | { type: "places"; items: Place[] }
  /** One-line link to a stay at the end of a section, e.g. "Stay 5 minutes from Masunda Lake: see the Boho 2BHK". */
  | { type: "staylink"; slug: string; text: string };

export type Place = { name: string; image?: string; tag?: string; text: string };

export type Guide = {
  slug: string;
  path: string;
  title: string;
  metaTitle: string;
  description: string;
  eyebrow: string;
  /** Footer / index grouping: "stay" = finding a place to stay, "explore" = tourist guides. */
  group?: "stay" | "explore";
  updated: string;
  keywords: string[];
  /** Stay shown in the "Where to stay near here" card half way down the guide. */
  nearStay?: string;
  blocks: Block[];
};

import { EXPLORE_GUIDES, STAY_GUIDES } from "./guides-more";
import type { Property } from "./types";

const UPDATED = "2026-12-10";

export const HUB: Guide = {
  slug: "homestay-in-thane",
  path: "/homestay-in-thane",
  title: "Homestays in Thane",
  metaTitle: "Homestay in Thane: Private 1, 2 & 3 BHK Flats · Aarya Stays",
  description:
    "Looking for a homestay in Thane? Book a whole private 1, 2 or 3 BHK flat in Thane West with AC, Wi-Fi, a full kitchen and a Superhost who replies in an hour.",
  eyebrow: "HOMESTAY IN THANE",
  updated: UPDATED,
  keywords: ["homestay in Thane", "homestays in Thane", "serviced apartment Thane", "Thane West homestay", "private flat on rent for a few days in Thane"],
  blocks: [
    {
      type: "p",
      text: "Aarya Stays is a small, host-run collection of private homestays in Thane, Maharashtra. Instead of a hotel room you get a whole furnished flat to yourself: bedrooms, a living room, a working kitchen and a washing machine, in neighbourhoods close to Thane Station, Lakeshore (Viviana) Mall and Majiwada.",
    },
    {
      type: "p",
      text: "Families visiting relatives, groups travelling for weddings, patients and their families near Jupiter Hospital, and professionals on longer work trips all choose a homestay because it gives them space, privacy and a kitchen at a price that works out lower per person than booking several hotel rooms.",
    },
    { type: "h2", text: "Our homestays in Thane" },
    { type: "stays" },
    { type: "h2", text: "Why book a homestay instead of a hotel in Thane?" },
    {
      type: "ul",
      items: [
        "A whole flat, not a room: separate bedrooms and a living room, so groups and families can stay together.",
        "A full kitchen with fridge and microwave, handy for long stays, kids, elders and special diets.",
        "Better value per person: one 2 or 3 BHK often costs less than two or three hotel rooms.",
        "Local locations: walk to Thane Station, Lakeshore Mall, Ram Maruti Road, Masunda Lake or Majiwada.",
        "A real host: Rohit, a Superhost who typically responds within an hour, helps with check-in and local tips.",
      ],
    },
    { type: "h2", text: "Which Thane neighbourhood suits you?" },
    {
      type: "ul",
      items: [
        "Near Thane Station (Thane West): best if you are arriving by train, shopping on Ram Maruti Road and Gokhale Road, or visiting Masunda Lake. Stay: Boho 2 BHK.",
        "Near Lakeshore (Viviana) Mall and Jupiter Hospital: best for families, hospital visits and quick access to the Eastern Express Highway. Stay: Central Located 3BHK.",
        "Majiwada: best for couples and small groups who want a movie-night flat close to Lake City Mall and Ghodbunder Road. Stay: MovieMax 1BHK.",
      ],
    },
    {
      type: "links",
      items: [
        { href: "/best-homestays-in-thane", label: "Best homestays in Thane, compared" },
        { href: "/guides/best-areas-to-stay-in-thane", label: "Best areas to stay in Thane" },
        { href: "/guides/homestay-vs-hotel-in-thane", label: "Homestay vs hotel in Thane" },
        { href: "/guides/stay-near-thane-station", label: "Staying near Thane Station" },
        { href: "/guides/stay-near-lakeshore-viviana-mall", label: "Staying near Lakeshore (Viviana) Mall" },
        { href: "/guides/group-stay-in-thane", label: "Group and family stays in Thane" },
        { href: "/guides/things-to-do-in-thane", label: "Things to do in Thane" },
        { href: "/guides/serviced-apartment-in-thane", label: "Serviced apartments in Thane" },
        { href: "/guides/stay-in-thane-for-mumbai-trip", label: "Staying in Thane for a Mumbai trip" },
        { href: "/guides/couple-friendly-stay-in-thane", label: "Couple-friendly stay in Thane" },
        { href: "/guides/pet-friendly-stay-in-thane", label: "Pet-friendly stay in Thane" },
        { href: "/guides/staycation-in-thane", label: "Staycation in Thane" },
        { href: "/guides/mumbai-sightseeing-from-thane", label: "Mumbai sightseeing from Thane" },
        { href: "/guides/day-trips-from-thane", label: "Day trips from Thane" },
      ],
    },
    {
      type: "faq",
      items: [
        {
          q: "What is the best homestay in Thane for a family?",
          a: "For families of up to 10 guests, the Central Located 3BHK near Lakeshore Mall has three bedrooms, four beds, two bathrooms and free parking for one car. For bigger groups of up to 15, the Boho 2 BHK near Thane Station adds floor mattresses.",
        },
        {
          q: "Are Aarya Stays homestays private?",
          a: "Yes. You book the entire flat. Nobody else stays in the apartment during your booking.",
        },
        {
          q: "Do your Thane homestays have a kitchen and Wi-Fi?",
          a: "Every Aarya Stays flat has Wi-Fi, air conditioning, a kitchen and a washing machine.",
        },
        {
          q: "What are the check-in and check-out times?",
          a: "Check-in is from 12:00 PM and check-out is by 10:00 AM. Contact the host if you need an early check-in or late check-out.",
        },
        {
          q: "What is the cancellation policy?",
          a: "Cancellation is free up to 7 days before check-in.",
        },
        {
          q: "How do I book a homestay in Thane with Aarya Stays?",
          a: "Choose a stay on this site and tap Enquire or Contact Host, or call +91 79999 13023. You can also book the same flats on Airbnb.",
        },
      ],
    },
  ],
};

// Comparison-intent page for "best stays / best homestay in Thane" searches.
// Kept separate from HUB so the two pages don't compete for the same searches:
// HUB answers "homestay in Thane", BEST answers "best ... in Thane".
export const BEST: Guide = {
  slug: "best-homestays-in-thane",
  path: "/best-homestays-in-thane",
  title: "Best homestays in Thane (2026): our 3 stays compared",
  metaTitle: "Best Homestays & Stays in Thane (2026), Compared · Aarya Stays",
  description:
    "The best homestays in Thane for families, big groups and couples, compared side by side: guests, bedrooms, location, parking, pets and real guest ratings.",
  eyebrow: "BEST STAYS IN THANE",
  updated: "2026-12-11",
  keywords: [
    "best stays in Thane",
    "best homestay in Thane",
    "best place to stay in Thane",
    "best stay in Thane for family",
    "best homestay in Thane for couples",
    "best Airbnb in Thane",
    "top homestays in Thane",
  ],
  blocks: [
    {
      type: "p",
      text: "Looking for the best stay in Thane? The honest answer is that it depends on who is travelling and where in Thane you need to be. Below we compare our three private homestays side by side, so you can pick the right one in a minute. Each one is a whole flat, run by the same Superhost, with Wi-Fi, air conditioning, a kitchen and a washing machine.",
    },
    {
      type: "p",
      text: "A note on fairness: these are our own homestays, so we only compare them with each other and with what you get from a typical hotel room. Ratings are the real guest ratings from Airbnb, shown as they are.",
    },
    { type: "h2", text: "Quick picks" },
    {
      type: "ul",
      items: [
        "Best homestay in Thane for families: Central Located 3BHK, near Lakeshore (Viviana) Mall. Three bedrooms, two bathrooms, up to 10 guests, free parking for one car, rated 4.7.",
        "Best stay in Thane for big groups and train travellers: Boho 2 BHK, a 5-minute walk from Thane Station. Up to 15 guests with floor mattresses, two bathrooms, pets allowed (one).",
        "Best homestay in Thane for couples: MovieMax 1BHK in Majiwada. A private movie-night flat with a big-screen projector and recliners, up to 4 guests, free parking, rated 5.0.",
        "Best stay near Jupiter Hospital: Central Located 3BHK, right beside the hospital building.",
        "Best stay near Thane Station: Boho 2 BHK, between Ram Maruti Road and Gokhale Road.",
      ],
    },
    { type: "h2", text: "Best stays in Thane: side-by-side comparison" },
    {
      type: "table",
      caption: "Aarya Stays homestays in Thane compared (ratings from Airbnb guest reviews, December 2026)",
      head: ["", "Central Located 3BHK", "Boho 2 BHK", "MovieMax 1BHK"],
      rows: [
        ["Best for", "Families, hospital visits, long stays", "Big groups, train travellers, shoppers", "Couples, friends, movie nights"],
        ["Area", "Near Lakeshore (Viviana) Mall, Thane West", "Near Thane Station, Thane West", "Majiwada, Thane"],
        ["Guests", "Up to 10", "Up to 15 (8 on floor mattresses)", "Up to 4"],
        ["Bedrooms / bathrooms", "3 / 2", "2 / 2", "1 / 1"],
        ["Guest rating", "4.7 (7 reviews)", "4.4 (12 reviews)", "5.0 (1 review)"],
        ["Parking", "Free, 1 car", "Pay-and-park across the road", "Free"],
        ["Pets", "Not allowed", "Allowed (1)", "Not allowed"],
        ["Walk to", "Lakeshore Mall 300 m, Jupiter Hospital next door", "Thane Station 5 min, Masunda Lake 700 m", "McDonald's 1 min, Lake City Mall 500 m"],
        ["Good to know", "Near the Eastern Express Highway", "Busy shopping streets outside, quiet flat inside", "Third floor, no lift"],
      ],
    },
    { type: "stays" },
    { type: "h2", text: "How we compared them" },
    {
      type: "p",
      text: "When guests ask us for the best place to stay in Thane, these are the things that actually decide whether a trip goes well. We use the same checklist here, and you can use it for any homestay or hotel in Thane you are considering.",
    },
    {
      type: "ul",
      items: [
        "Location first: Thane traffic on the Eastern Express Highway and Ghodbunder Road is heavy at peak hours, so stay close to where you will spend your time.",
        "Space per person: count bedrooms and bathrooms, not just the guest limit.",
        "Real, recent reviews on a platform that only lets guests who stayed write them, such as Airbnb or Google.",
        "A whole private flat: nobody else should share your kitchen, living room or bathrooms.",
        "Kitchen and washing machine for stays longer than a night or two.",
        "Parking if you are driving, and a lift if anyone in your group has trouble with stairs.",
        "A host who answers quickly. Ours is a Superhost who typically replies within an hour.",
      ],
    },
    { type: "h2", text: "Best homestay vs best hotel in Thane" },
    {
      type: "p",
      text: "A hotel is the better pick if you are alone for one night or need room service and a 24-hour front desk. For families, groups and stays of several nights, a 2 or 3 BHK homestay usually works out cheaper per person than booking two or three hotel rooms, and you get bedrooms, a living room and a kitchen to yourselves.",
    },
    {
      type: "links",
      items: [
        { href: "/homestay-in-thane", label: "All our homestays in Thane" },
        { href: "/guides/best-areas-to-stay-in-thane", label: "Best areas to stay in Thane" },
        { href: "/guides/homestay-vs-hotel-in-thane", label: "Homestay vs hotel in Thane" },
        { href: "/guides/group-stay-in-thane", label: "Group and family stays in Thane" },
      ],
    },
    {
      type: "faq",
      items: [
        {
          q: "Which is the best stay in Thane?",
          a: "It depends on your group and where you need to be. For families, the Central Located 3BHK near Lakeshore (Viviana) Mall has the most bedrooms and free parking. For big groups arriving by train, the Boho 2 BHK near Thane Station sleeps up to 15. For couples, the MovieMax 1BHK in Majiwada has its own projector and recliners.",
        },
        {
          q: "What is the best homestay in Thane for a family?",
          a: "The Central Located 3BHK: three bedrooms, two bathrooms, a full kitchen, a washing machine and free parking for one car, a 3-minute walk from Lakeshore Mall and right beside Jupiter Hospital. It sleeps up to 10 and is rated 4.7 by guests.",
        },
        {
          q: "What is the best homestay in Thane for couples?",
          a: "The MovieMax 1BHK in Majiwada. It is a private 1 BHK with a big-screen projector, recliner seating, an air-conditioned bedroom and free parking. Note that it is on the third floor with no lift.",
        },
        {
          q: "What is the best place to stay in Thane for a large group?",
          a: "The Boho 2 BHK near Thane Station takes up to 15 guests (8 on floor mattresses) and has two bathrooms. For up to 10 guests who want proper beds for everyone, the Central Located 3BHK is more comfortable.",
        },
        {
          q: "What is the best area to stay in Thane?",
          a: "Near Thane Station if you travel by train or want to walk to shops and Masunda Lake; near Lakeshore (Viviana) Mall for families, hospital visits and highway access; Majiwada if you are heading towards Ghodbunder Road.",
        },
        {
          q: "Are these the same flats as on Airbnb?",
          a: "Yes. The same three flats are listed on Airbnb under our host profile, and the ratings on this page are those Airbnb guest ratings. You can also book directly with us by calling +91 79999 13023.",
        },
        {
          q: "What is the cancellation policy?",
          a: "Cancellation is free up to 7 days before check-in. Check-in is from 12:00 PM and check-out is by 10:00 AM.",
        },
      ],
    },
  ],
};

export const GUIDES: Guide[] = [
  {
    slug: "best-areas-to-stay-in-thane",
    path: "/guides/best-areas-to-stay-in-thane",
    title: "Best areas to stay in Thane",
    metaTitle: "Best Areas to Stay in Thane (Local Guide)",
    description:
      "A local's guide to the best areas to stay in Thane: Thane Station and Masunda Lake, Lakeshore (Viviana) Mall, Majiwada and Ghodbunder Road, and who each suits.",
    eyebrow: "THANE AREA GUIDE",
    updated: UPDATED,
    keywords: ["best area to stay in Thane", "where to stay in Thane", "best location to stay in Thane"],
    blocks: [
      {
        type: "p",
        text: "Thane is a large city, and where you stay changes your trip more than which bed you sleep in. Traffic on the Eastern Express Highway and Ghodbunder Road can be heavy at peak hours, so it pays to stay close to where you will spend your time. Here is how the main areas compare.",
      },
      { type: "h2", text: "Thane West near Thane Station" },
      {
        type: "p",
        text: "The old heart of the city. Thane Station is on Mumbai's Central line and the Trans-Harbour line, so it is the easiest base if you are travelling by local train. Ram Maruti Road and Gokhale Road are lined with shops, sweet marts and cafés, and Masunda Lake (Talao Pali) is a short walk away for evening strolls. Expect busy streets by day but plenty of food options at night.",
      },
      { type: "p", text: "Best for: train travellers, shoppers, large groups and anyone who wants to walk everywhere." },
      { type: "stays", slugs: ["boho-2-bhk"] },
      { type: "h2", text: "Near Lakeshore (Viviana) Mall and Jupiter Hospital" },
      {
        type: "p",
        text: "Lakeshore Mall, still widely known by its old name Viviana Mall, sits on the Eastern Express Highway in Thane West with Jupiter Hospital right beside it. This area is newer and calmer, with wide roads, big residential towers and easy access to the highway towards Mumbai and Ghodbunder Road. It is popular with families, people visiting patients at Jupiter Hospital and business travellers.",
      },
      { type: "p", text: "Best for: families, hospital visits, car travellers and mall lovers." },
      { type: "stays", slugs: ["central-located-3bhk"] },
      { type: "h2", text: "Majiwada and the start of Ghodbunder Road" },
      {
        type: "p",
        text: "Majiwada is where the Eastern Express Highway meets Ghodbunder Road, which makes it a good base for exploring both central Thane and the newer townships further up Ghodbunder Road. Lake City Mall, restaurants and every major food delivery app are close by.",
      },
      { type: "p", text: "Best for: couples, small groups and anyone heading towards Ghodbunder Road or Bhiwandi." },
      { type: "stays", slugs: ["moviemax-1bhk-majiwada"] },
      { type: "h2", text: "Quick comparison" },
      {
        type: "ul",
        items: [
          "Arriving by train: stay near Thane Station.",
          "Visiting Jupiter Hospital or shopping at Lakeshore Mall: stay near Lakeshore Mall.",
          "Driving towards Ghodbunder Road or Bhiwandi: stay in Majiwada.",
          "Travelling as a group of 10 or more: the Central Located 3BHK (up to 10) or the Boho 2 BHK (up to 15 with floor mattresses).",
        ],
      },
    ],
  },
  {
    slug: "homestay-vs-hotel-in-thane",
    path: "/guides/homestay-vs-hotel-in-thane",
    title: "Homestay vs hotel in Thane: which should you book?",
    metaTitle: "Hotel in Thane or Homestay? Space & Price Compared",
    description:
      "Comparing a hotel in Thane with a private homestay or serviced apartment: space, kitchen, price per person, privacy and when each one makes sense.",
    eyebrow: "HOTEL OR HOMESTAY?",
    updated: UPDATED,
    keywords: ["hotel in Thane", "homestay vs hotel", "serviced apartment Thane", "budget stay in Thane"],
    blocks: [
      {
        type: "p",
        text: "Searching for a hotel in Thane usually brings up rooms on the Eastern Express Highway and around Thane Station. Hotels are great for a single night alone. But if you are travelling with family or friends, or staying more than a couple of nights, a private homestay often gives you more for less.",
      },
      { type: "h2", text: "Space" },
      {
        type: "p",
        text: "A hotel room is one room. A homestay is a whole apartment, with separate bedrooms, a living room and a dining space. Parents can put the kids to bed and still talk in the living room; a group can stay under one roof instead of spreading across a corridor.",
      },
      { type: "h2", text: "Kitchen and laundry" },
      {
        type: "p",
        text: "Every Aarya Stays flat has a kitchen with a fridge and microwave and a washing machine. That matters on longer trips, with babies or elders, or when someone needs home-style food.",
      },
      { type: "h2", text: "Price per person" },
      {
        type: "p",
        text: "Hotels price per room. A 2 or 3 BHK homestay is priced per flat, so the cost per person usually drops as your group grows. For four or more people, one flat is often cheaper than two or three hotel rooms.",
      },
      { type: "h2", text: "When a hotel is the better choice" },
      {
        type: "ul",
        items: [
          "You need daily housekeeping, room service or a 24-hour front desk.",
          "You are travelling alone for a single night.",
          "You need a banquet hall or conference room on site.",
        ],
      },
      { type: "h2", text: "When a homestay is the better choice" },
      {
        type: "ul",
        items: [
          "Families, friends or colleagues who want to stay together.",
          "Stays of several nights or weeks, where a kitchen and washing machine save money.",
          "Hospital visits near Jupiter Hospital, where relatives need a calm place to rest close by.",
          "Weddings and functions in Thane, where a group needs space to get ready.",
        ],
      },
      { type: "stays" },
    ],
  },
  {
    slug: "stay-near-thane-station",
    path: "/guides/stay-near-thane-station",
    title: "Staying near Thane Station",
    metaTitle: "Stay near Thane Station: 5-Minute-Walk Homestay",
    description:
      "Where to stay near Thane railway station: a private 2 BHK homestay between Ram Maruti Road and Gokhale Road, a short walk from the station and Masunda Lake.",
    eyebrow: "NEAR THANE STATION",
    updated: UPDATED,
    keywords: ["stay near Thane station", "homestay near Thane station", "hotel near Thane station"],
    blocks: [
      {
        type: "p",
        text: "Thane Station is one of the busiest stations on Mumbai's suburban network, served by the Central line and the Trans-Harbour line. Staying within walking distance means no autos or cabs for your daily commute, and you are close to the city's best shopping streets.",
      },
      { type: "h2", text: "Our stay near Thane Station" },
      { type: "stays", slugs: ["boho-2-bhk"] },
      { type: "h2", text: "What is close by" },
      {
        type: "ul",
        items: [
          "Thane Station: about a 5-minute walk.",
          "Ram Maruti Road and Gokhale Road: shops, sweets, street food and cafés right next door.",
          "Masunda Lake (Talao Pali): about 700 m, with a lakeside promenade and the Kopineshwar Temple nearby.",
          "Pay-and-park across the road if you come by car.",
        ],
      },
      { type: "h2", text: "Tips for arriving by train" },
      {
        type: "ul",
        items: [
          "Avoid peak office hours (roughly 8–11 AM towards Mumbai and 6–9 PM back) if you have heavy luggage.",
          "Use the Thane West exit for Ram Maruti Road and Gokhale Road.",
          "Message the host before you arrive for walking directions from the station.",
        ],
      },
    ],
  },
  {
    slug: "stay-near-lakeshore-viviana-mall",
    path: "/guides/stay-near-lakeshore-viviana-mall",
    title: "Staying near Lakeshore (Viviana) Mall and Jupiter Hospital",
    metaTitle: "Hotels & Homestays near Viviana Mall, Thane",
    description:
      "A private 3 BHK homestay about 300 m from Lakeshore (Viviana) Mall and next to Jupiter Hospital in Thane West, with parking, Wi-Fi, AC and a kitchen.",
    eyebrow: "NEAR LAKESHORE MALL",
    updated: UPDATED,
    keywords: ["hotels near Viviana Mall Thane", "stay near Viviana Mall", "hotel near Jupiter Hospital Thane", "stay near Lakeshore Mall Thane"],
    blocks: [
      {
        type: "p",
        text: "Lakeshore Mall (formerly Viviana Mall) on the Eastern Express Highway is one of Thane's biggest malls, and Jupiter Hospital stands right beside it. If your trip revolves around either, staying within walking distance saves a lot of time in traffic.",
      },
      { type: "h2", text: "Our stay near Lakeshore Mall" },
      { type: "stays", slugs: ["central-located-3bhk"] },
      { type: "h2", text: "Why families choose this area" },
      {
        type: "ul",
        items: [
          "Jupiter Hospital is next door, so relatives can take turns resting at the flat.",
          "Lakeshore Mall is about 300 m away for groceries, food courts, shopping and movies.",
          "Irish House and other restaurants are a short walk away.",
          "Free parking for one car, with quick access to the Eastern Express Highway.",
        ],
      },
      {
        type: "faq",
        items: [
          {
            q: "How far is the 3BHK from Jupiter Hospital?",
            a: "The flat is right beside Jupiter Hospital, a few minutes' walk away.",
          },
          {
            q: "How many people can stay?",
            a: "Up to 10 guests, in three bedrooms with four beds and two bathrooms.",
          },
        ],
      },
    ],
  },
  {
    slug: "group-stay-in-thane",
    path: "/guides/group-stay-in-thane",
    title: "Group and family stays in Thane",
    metaTitle: "Group Stay in Thane for 10–15 Guests",
    description:
      "Planning a stay in Thane for a big family, a wedding party or a team? Book a whole 2 or 3 BHK flat that sleeps up to 10 or 15 guests, with a kitchen and Wi-Fi.",
    eyebrow: "GROUPS & FAMILIES",
    updated: UPDATED,
    keywords: ["group stay in Thane", "family stay in Thane", "stay for 10 people in Thane", "wedding guest stay Thane"],
    blocks: [
      {
        type: "p",
        text: "Finding a place in Thane where a big group can stay together is harder than it sounds. Most hotels cap rooms at two or three guests, so a family of ten ends up split across four rooms and two floors. A whole-flat homestay keeps everyone together, with a living room to gather in and a kitchen for chai at midnight.",
      },
      { type: "h2", text: "Stays that fit a big group" },
      {
        type: "ul",
        items: [
          "Central Located 3BHK: up to 10 guests, three bedrooms, four beds, two bathrooms, free parking for one car.",
          "Boho 2 BHK: up to 15 guests, two king-bed bedrooms plus floor mattresses for 8, two bathrooms, next to Thane Station.",
        ],
      },
      { type: "stays", slugs: ["central-located-3bhk", "boho-2-bhk"] },
      { type: "h2", text: "Good to know for group bookings" },
      {
        type: "ul",
        items: [
          "Parties and events are not allowed in the flats; they are homes in residential buildings.",
          "Share your guest count when you enquire so the host can prepare enough linen and mattresses.",
          "For weddings, book early: wedding season dates in Thane fill up fast.",
        ],
      },
    ],
  },
  {
    slug: "things-to-do-in-thane",
    path: "/guides/things-to-do-in-thane",
    title: "Things to do and places to visit in Thane",
    metaTitle: "Things to Do & Places to Visit in Thane (2026)",
    description:
      "24 fun things to do and places to visit in Thane: water parks, bowling, malls, Hiranandani bars, famous misal, Masunda and Upvan lakes, Yeoor Hills, flamingos.",
    eyebrow: "EXPLORE THANE",
    group: "explore",
    updated: "2026-12-17",
    nearStay: "boho-2-bhk",
    keywords: ["things to do in Thane", "places to visit in Thane", "places to visit near Thane station", "best places to visit in Thane with family", "fun places in Thane", "Thane nightlife", "things to do in Thane at night", "amusement park in Thane", "famous food in Thane", "Thane tourist places"],
    blocks: [
      {
        type: "p",
        text: "Thane is a lot more fun than people expect. In one weekend you can hit a water park, go bowling, shop in some of the biggest malls around Mumbai, eat the city's famous misal pav and end the night at a bar in Hiranandani. And when you want a break, it is still the city of lakes, with Yeoor Hills and the flamingos of Thane Creek close by. Here is our local list, picked by your host Rohit.",
      },
      { type: "h2", text: "Popular attractions" },
      {
        type: "places",
        items: [
          {
            name: "Masunda Lake (Talao Pali)",
            image: "/images/places/masunda-lake.webp",
            tag: "Lake & promenade",
            text: "The heart of old Thane: a lakeside promenade with boating, street food and evening lights, a short walk from Thane Station. Busiest and most fun after sunset.",
          },
          {
            name: "Upvan Lake",
            image: "/images/places/upvan-lake.webp",
            tag: "Lake",
            text: "A calm lake at the foot of Yeoor Hills with a long lakeside walk. Lovely at sunrise and sunset, and the venue for art and music festivals.",
          },
          {
            name: "Yeoor Hills",
            image: "/images/places/yeoor-hills.webp",
            tag: "Hills & trails",
            text: "Forest roads and trails on the Thane edge of Sanjay Gandhi National Park. Popular for morning walks, cycling and monsoon drives.",
          },
          {
            name: "Thane Creek Flamingo Sanctuary",
            image: "/images/places/flamingos.webp",
            tag: "Birdwatching",
            text: "Thousands of flamingos feed on the creek in the cooler months, roughly November to May. Seasonal boat rides run from the Airoli side.",
          },
          {
            name: "Kopineshwar Temple",
            image: "/images/places/kopineshwar-temple.webp",
            tag: "Temple",
            text: "One of Thane's oldest Shiva temples, beside Masunda Lake. Colourful and crowded on Mahashivratri.",
          },
          {
            name: "Ghodbunder Fort",
            image: "/images/places/ghodbunder-fort.webp",
            tag: "Fort",
            text: "A small hilltop fort above Ghodbunder village with views over the creek. A short climb, best in the evening.",
          },
        ],
      },
      { type: "staylink", slug: "boho-2-bhk", text: "Stay 5 minutes from Masunda Lake: see the Boho 2BHK" },
      { type: "h2", text: "Amusement and water parks" },
      {
        type: "places",
        items: [
          {
            name: "Tikuji-ni-Wadi",
            image: "/images/near-waterpark.webp",
            tag: "Amusement & water park",
            text: "Thane's classic day out off Ghodbunder Road: rides, wave pools, slides and a dinosaur park. Plan a full day.",
          },
          {
            name: "Suraj Water Park",
            tag: "Water park",
            text: "A big water park on Ghodbunder Road with slides and pools for all ages. Best on a hot day; go early on weekends.",
          },
        ],
      },
      { type: "staylink", slug: "moviemax-1bhk-majiwada", text: "Closest to Ghodbunder Road: see the MovieMax 1BHK in Majiwada" },
      { type: "h2", text: "Bowling, gaming and indoor fun" },
      {
        type: "places",
        items: [
          {
            name: "Timezone (R Mall and Korum Mall)",
            tag: "Arcade & bowling",
            text: "Arcade games, bumper cars and VR. The R Mall centre also has bowling. A good rainy-day plan with kids or friends.",
          },
          {
            name: "The Game Palacio",
            tag: "Bowling & trampoline",
            text: "Bowling, a trampoline park and a restaurant under one roof near Lakeshore (Viviana) Mall. Popular for birthdays and group nights out.",
          },
          {
            name: "Movies in the malls",
            tag: "Cinema",
            text: "Lakeshore (Viviana) Mall and Korum Mall both have multiplexes. Book the late show and walk out to the food court.",
          },
        ],
      },
      { type: "h2", text: "Malls and shopping" },
      {
        type: "places",
        items: [
          {
            name: "Lakeshore (Viviana) Mall",
            image: "/images/near-mall.webp",
            tag: "Mall",
            text: "Thane's biggest mall on the Eastern Express Highway: brands, a food court, restaurants and a multiplex. Still widely called Viviana Mall.",
          },
          {
            name: "Korum Mall",
            tag: "Mall",
            text: "A family mall near Cadbury Junction with a hypermarket, cinema and gaming zone.",
          },
          {
            name: "R Mall",
            tag: "Mall",
            text: "A neighbourhood mall on Ghodbunder Road, handy for the Timezone bowling alley and a quick meal.",
          },
          {
            name: "Ram Maruti Road and Gokhale Road",
            image: "/images/near-station.webp",
            tag: "Street shopping",
            text: "Thane's busiest shopping streets near the station: clothes, sweets, chaat and cafés, buzzing late into the evening.",
          },
        ],
      },
      { type: "staylink", slug: "central-located-3bhk", text: "Walk to Lakeshore (Viviana) Mall: see the Central Located 3BHK" },
      { type: "h2", text: "Nightlife: pubs, bars and late nights" },
      {
        type: "places",
        items: [
          {
            name: "Hiranandani Meadows and Hiranandani Estate",
            tag: "Bars & cafés",
            text: "Thane's busiest going-out area: rows of bars, gastropubs and cafés along the high streets. Weekend nights get lively.",
          },
          {
            name: "Ghodbunder Road",
            tag: "Lounges & restaurants",
            text: "Rooftop restaurants, lounges and late-night dining spread along the highway towards Kasarvadavali.",
          },
          {
            name: "Masunda Lake after dark",
            tag: "Late-night food",
            text: "For a no-alcohol night out, the lake promenade and Ram Maruti Road keep the snack stalls and dessert shops busy late.",
          },
        ],
      },
      { type: "staylink", slug: "moviemax-1bhk-majiwada", text: "Prefer a night in? A private projector and recliners: see the MovieMax 1BHK" },
      { type: "h2", text: "Famous food and restaurants" },
      {
        type: "places",
        items: [
          {
            name: "Mamledar Misal",
            tag: "Misal pav",
            text: "The most famous misal in Thane, near Talao Pali. Fiery, cheap and worth the queue at breakfast.",
          },
          {
            name: "Kunj Vihar",
            tag: "Vada pav",
            text: "A Thane Station institution for vada pav. Grab one on the way in or out of the station.",
          },
          {
            name: "Prashant Corner",
            tag: "Sweets & farsan",
            text: "Thane's best-known sweet shop chain. Pick up mithai and namkeen to take home.",
          },
          {
            name: "Panchpakhadi street food",
            tag: "Street food",
            text: "Evening street-food lanes near the Thane Municipal Corporation offices: chaat, dosa, sandwiches and more.",
          },
          {
            name: "Malvani and seafood thalis",
            tag: "Coastal food",
            text: "Thane West and Ghodbunder Road have plenty of Malvani and seafood restaurants. Order the fish thali.",
          },
        ],
      },
      { type: "h2", text: "Theatre and culture" },
      {
        type: "places",
        items: [
          {
            name: "Gadkari Rangayatan",
            tag: "Theatre",
            text: "Thane's much-loved auditorium on Masunda Lake, staging Marathi plays, concerts and stand-up comedy. Check what's on the week you visit.",
          },
        ],
      },
      { type: "h2", text: "Further afield" },
      {
        type: "links",
        items: [
          { href: "/guides/mumbai-sightseeing-from-thane", label: "Mumbai sightseeing from Thane" },
          { href: "/guides/day-trips-from-thane", label: "Day trips from Thane" },
          { href: "/guides/staycation-in-thane", label: "Staycation in Thane" },
        ],
      },
      {
        type: "faq",
        items: [
          {
            q: "What are the most fun things to do in Thane?",
            a: "A day at Tikuji-ni-Wadi or Suraj Water Park, bowling at Timezone (R Mall) or The Game Palacio, shopping and a movie at Lakeshore (Viviana) Mall, misal at Mamledar, and an evening at Masunda Lake or the bars of Hiranandani Meadows.",
          },
          {
            q: "What can you do in Thane at night?",
            a: "Go out in Hiranandani Meadows and Hiranandani Estate (bars, gastropubs and cafés), eat at the rooftop restaurants on Ghodbunder Road, catch a late movie at Lakeshore or Korum Mall, or walk Masunda Lake for late-night snacks.",
          },
          {
            q: "Which is the best amusement park in Thane?",
            a: "Tikuji-ni-Wadi off Ghodbunder Road is the best known, with rides, water slides and a dinosaur park. Suraj Water Park, also on Ghodbunder Road, is the other big water park.",
          },
          {
            q: "What food is Thane famous for?",
            a: "Misal pav (Mamledar Misal is the most famous), vada pav near Thane Station, sweets from Prashant Corner and Malvani seafood.",
          },
          {
            q: "What is Thane famous for?",
            a: "Its many lakes (including Masunda and Upvan), Yeoor Hills on the edge of Sanjay Gandhi National Park, the flamingos of Thane Creek, big malls and its misal pav.",
          },
        ],
      },
    ],
  },
];

GUIDES.push(...STAY_GUIDES, ...EXPLORE_GUIDES);

export const ALL_GUIDES: Guide[] = [HUB, BEST, ...GUIDES];
export const STAY_GROUP: Guide[] = ALL_GUIDES.filter((g) => g.group !== "explore");
export const EXPLORE_GROUP: Guide[] = ALL_GUIDES.filter((g) => g.group === "explore");

/** Stays a guide points to specifically (its "stays" blocks with slugs), in order. */
export function featuredSlugs(guide: Guide) {
  const slugs = guide.blocks.flatMap((b) => (b.type === "stays" && b.slugs ? b.slugs : []));
  return [...new Set(slugs)];
}

/** All stays in the order the page lists them: the guide's own picks first. */
export function orderedStays(guide: Guide, stays: Property[]) {
  const f = featuredSlugs(guide);
  return [...f.flatMap((slug) => stays.filter((s) => s.slug === slug)), ...stays.filter((s) => !f.includes(s.slug))];
}

export function guideBySlug(slug: string) {
  return GUIDES.find((guide) => guide.slug === slug);
}
