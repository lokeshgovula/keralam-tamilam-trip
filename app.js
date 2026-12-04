/* ==========================================================================
   Keralam Trip (29 Dec 2026 – 3 Jan 2027)
   Itinerary Data, Route Map Interactions, Google Maps & .ics Dual Alerts
   ========================================================================== */

const STORAGE_PHOTOS_KEY = "keralam_trip_custom_photos_v1";
const STORAGE_GCAL_CLIENT_KEY = "keralam_trip_google_client_id_v1";
const DEFAULT_GOOGLE_CLIENT_ID = ""; // Optional: paste your Google Cloud OAuth 2.0 Web Client ID for instant 1-click Google Calendar API sync
const FALLBACK_PUBLIC_ICS_HOST = "lokeshgovula.github.io/keralam-tamilam-trip";

const ICONS = {
  mapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
  clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
  camera: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`,
  image: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
  landmark: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="22" x2="21" y2="22"></line><line x1="6" y1="18" x2="6" y2="11"></line><line x1="10" y1="18" x2="10" y2="11"></line><line x1="14" y1="18" x2="14" y2="11"></line><line x1="18" y1="18" x2="18" y2="11"></line><polygon points="12 2 20 7 4 7"></polygon></svg>`,
  car: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"></path><circle cx="6.5" cy="16.5" r="2.5"></circle><circle cx="16.5" cy="16.5" r="2.5"></circle></svg>`,
  compass: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>`
};

const TRIP_DAYS = [
  {
    id: "day-1",
    dayNumber: 1,
    shortLabel: "Day 1",
    dateLabel: "29 Dec 2026 · Tue",
    title: "Hyderabad to Bengaluru & Ooty",
    routeSummary: "Reach BLR 10:00 · 7h drive to Ooty · Evening tea estates"
  },
  {
    id: "day-2",
    dayNumber: 2,
    shortLabel: "Day 2",
    dateLabel: "30 Dec 2026 · Wed",
    title: "Ooty circuit, Toy Train & Isha Foundation",
    routeSummary: "05:00–12:00 Ooty lakes · 4h to Isha (closes 20:00) · Night drive to Munnar"
  },
  {
    id: "day-3",
    dayNumber: 3,
    shortLabel: "Day 3",
    dateLabel: "31 Dec 2026 · Thu (NYE)",
    title: "Kolukkumalai sunrise, Athirappilly & Kochi",
    routeSummary: "Jeep sunrise & zip line · Depart <10:30 · Athirappilly · Kochi Marine Drive"
  },
  {
    id: "day-4",
    dayNumber: 4,
    shortLabel: "Day 4",
    dateLabel: "1 Jan 2027 · Fri",
    title: "Varkala cliff, Jatayu, Trivandrum & Kanyakumari",
    routeSummary: "02:00 Kochi to Varkala · Jatayu (3h) · Padmanabhaswamy (<19:00) · Kanyakumari stay"
  },
  {
    id: "day-5",
    dayNumber: 5,
    shortLabel: "Day 5",
    dateLabel: "2 Jan 2027 · Sat",
    title: "Kanyakumari sunrise & Madurai Meenakshi Temple",
    routeSummary: "06:00 temple · Depart 11:00 · 4h to Madurai · 16:30 entry (closes 21:00)"
  },
  {
    id: "day-6",
    dayNumber: 6,
    shortLabel: "Day 6",
    dateLabel: "3 Jan 2027 · Sun",
    title: "Bengaluru ISKCON & Yelahanka return",
    routeSummary: "8h overnight drive from Madurai · 06:00 ISKCON · Yelahanka (YNK) by 15:30"
  }
];

const wikiImage = (fileName) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=900`;

const mapsLink = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const googleImagesLink = (query) =>
  `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;

const TRIP_STOPS = [
  // DAY 1 — 29 Dec 2026
  {
    id: "blr-arrival",
    dayId: "day-1",
    category: "transit",
    categoryLabel: "Transit",
    title: "Bengaluru arrival & Ooty departure",
    location: "Bengaluru, Karnataka",
    displayTime: "10:00 – 11:00",
    startIso: "2026-12-29T10:00:00+05:30",
    endIso: "2026-12-29T11:00:00+05:30",
    transitBadge: "Hyd to Bengaluru arrival at 10:00",
    description:
      "Reach Bengaluru at 10:00 AM from Hyderabad, freshen up, and depart at 11:00 AM for the 7-hour road journey toward Ooty.",
    alerts: [
      { type: "info", text: "Depart toward Ooty at 11:00 (7h drive)" }
    ],
    mapQuery: "Bengaluru, Karnataka",
    image: wikiImage("Vidhana_Soudha_Bangalore.jpg")
  },
  {
    id: "ooty-evening-tea",
    dayId: "day-1",
    category: "nature",
    categoryLabel: "Hills & tea",
    title: "Tea estates near Ooty Lake",
    location: "Ooty, Tamil Nadu",
    displayTime: "18:00 onwards",
    startIso: "2026-12-29T18:00:00+05:30",
    endIso: "2026-12-29T20:30:00+05:30",
    transitBadge: "7h drive from Bengaluru (11:00 – 18:00)",
    description:
      "Arrive in Ooty at 6:00 PM and spend the evening walking through the tea estates near Ooty Lake and lakeside viewpoints.",
    alerts: [
      { type: "reminder", text: "Evening walk from 18:00 onwards" }
    ],
    mapQuery: "Tea Estates near Ooty Lake, Ooty, Tamil Nadu",
    image: wikiImage("Tea_Plantations_in_Ooty.jpg")
  },

  // DAY 2 — 30 Dec 2026
  {
    id: "ooty-pine-forest",
    dayId: "day-2",
    category: "nature",
    categoryLabel: "Hills & forest",
    title: "Ooty Pine Forest",
    location: "Ooty – Thalakunda Rd, Tamil Nadu",
    displayTime: "05:00 – 06:45",
    startIso: "2026-12-30T05:00:00+05:30",
    endIso: "2026-12-30T06:45:00+05:30",
    transitBadge: "Morning circuit window: 05:00 – 12:00",
    description:
      "Start early in the Nilgiris among misty pine slopes before continuing toward Emerald Lake and Pykara.",
    alerts: [
      { type: "reminder", text: "Stop 1 of 4 in morning circuit" }
    ],
    mapQuery: "Pine Forest, Ooty, Tamil Nadu",
    image: wikiImage("Pine_Forest_in_Ooty.jpg")
  },
  {
    id: "emerald-lake",
    dayId: "day-2",
    category: "nature",
    categoryLabel: "Lake & hills",
    title: "Emerald Lake, Ooty",
    location: "Silent Valley, Nilgiris, Tamil Nadu",
    displayTime: "07:00 – 08:30",
    startIso: "2026-12-30T07:00:00+05:30",
    endIso: "2026-12-30T08:30:00+05:30",
    transitBadge: "Morning circuit · ~30 min from Pine Forest",
    description:
      "Quiet mountain reservoir surrounded by Nilgiri tea gardens, clearest in the early morning light.",
    alerts: [
      { type: "reminder", text: "Clear morning reflections before 09:00" }
    ],
    mapQuery: "Emerald Lake, Ooty, Tamil Nadu",
    image: wikiImage("Emerald_Lake_in_Ooty.jpg")
  },
  {
    id: "pykara-falls",
    dayId: "day-2",
    category: "water",
    categoryLabel: "Falls & lake",
    title: "Pykara Waterfalls & Lake",
    location: "Pykara, Nilgiris, Tamil Nadu",
    displayTime: "08:45 – 10:30",
    startIso: "2026-12-30T08:45:00+05:30",
    endIso: "2026-12-30T10:30:00+05:30",
    transitBadge: "Morning circuit · Nilgiri falls & boathouse",
    description:
      "Visit the stepped Pykara cascades bordered by shola forest and continue to Pykara Lake.",
    alerts: [],
    mapQuery: "Pykara Waterfalls, Ooty, Tamil Nadu",
    image: wikiImage("Pykara_waterfalls.jpg")
  },
  {
    id: "ooty-lake",
    dayId: "day-2",
    category: "water",
    categoryLabel: "Lake",
    title: "Ooty Lake",
    location: "Ooty Town, Tamil Nadu",
    displayTime: "10:45 – 12:00",
    startIso: "2026-12-30T10:45:00+05:30",
    endIso: "2026-12-30T12:00:00+05:30",
    transitBadge: "Final stop of 05:00 – 12:00 window",
    description:
      "Conclude the Ooty sightseeing loop at Ooty Lake surrounded by eucalyptus groves before noon.",
    alerts: [],
    mapQuery: "Ooty Lake, Ooty, Tamil Nadu",
    image: wikiImage("Ooty_lake.jpg")
  },
  {
    id: "ooty-toy-train",
    dayId: "day-2",
    category: "transit",
    categoryLabel: "Optional rail",
    title: "Nilgiri Toy Train (Ooty to Coonoor)",
    location: "Ooty Railway Station, Tamil Nadu",
    displayTime: "12:00 – 13:00",
    startIso: "2026-12-30T12:00:00+05:30",
    endIso: "2026-12-30T13:00:00+05:30",
    transitBadge: "Optional heritage rail segment",
    description:
      "Optional Nilgiri Mountain Railway ride toward Coonoor if train timings align ahead of the 1:00 PM departure to Coimbatore.",
    alerts: [
      { type: "info", text: "Optional · Depart for Isha at 13:00" }
    ],
    mapQuery: "Ooty Railway Station, Nilgiri Mountain Railway, Tamil Nadu",
    image: "assets/nilgiri-toy-train.webp"
  },
  {
    id: "isha-foundation",
    dayId: "day-2",
    category: "temple",
    categoryLabel: "Spiritual center",
    title: "Adiyogi & Isha Yoga Foundation",
    location: "Velliangiri Foothills, Coimbatore, Tamil Nadu",
    displayTime: "17:00 – 20:00",
    startIso: "2026-12-30T17:00:00+05:30",
    endIso: "2026-12-30T20:00:00+05:30",
    transitBadge: "4h drive from Ooty (13:00 – 17:00)",
    description:
      "Leave Ooty at 1:00 PM and reach Isha Foundation at 5:00 PM. Visit Dhyanalinga and the 112-foot Adiyogi statue, then take an hour for dinner before the 9:00 PM drive to Munnar.",
    alerts: [
      { type: "warn", text: "Closes at 20:00" },
      { type: "info", text: "20:00–21:00 Dinner · 21:00 Depart for Munnar (6h)" }
    ],
    mapQuery: "Adiyogi Isha Yoga Center, Coimbatore, Tamil Nadu",
    image: wikiImage("Adiyogi-_Coimbatore.jpg")
  },

  // DAY 3 — 31 Dec 2026
  {
    id: "kolukkumalai",
    dayId: "day-3",
    category: "nature",
    categoryLabel: "Sunrise peak",
    title: "Kolukkumalai View Point (Jeep)",
    location: "Kolukkumalai, Munnar Region",
    displayTime: "03:30 – 08:00",
    startIso: "2026-12-31T03:30:00+05:30",
    endIso: "2026-12-31T08:00:00+05:30",
    transitBadge: "6h overnight drive from Isha (21:00 – 03:30)",
    description:
      "Arrive in Munnar between 3:00 and 4:00 AM. Board a pre-booked 4x4 jeep to Kolukkumalai View Point for sunrise above the cloud line.",
    alerts: [
      { type: "info", text: "Book jeep in advance for Kolukkumalai ascent" }
    ],
    mapQuery: "Kolukkumalai Tea Estate Viewpoint, Munnar",
    image: wikiImage("Kolukkumalai.jpg")
  },
  {
    id: "munnar-zipline",
    dayId: "day-3",
    category: "nature",
    categoryLabel: "Adventure",
    title: "Munnar Zip Line & Tea Hills",
    location: "Munnar, Kerala",
    displayTime: "08:30 – 10:15",
    startIso: "2026-12-31T08:30:00+05:30",
    endIso: "2026-12-31T10:15:00+05:30",
    transitBadge: "Morning activity after Kolukkumalai",
    description:
      "Ride the Munnar Zip Line across the tea-covered slopes before starting the descent toward Athirappilly.",
    alerts: [
      { type: "warn", text: "Leave Munnar before 10:30" }
    ],
    mapQuery: "Munnar Zip Line, Kerala",
    image: wikiImage("View_of_tea_plantations_in_Munnar.jpg")
  },
  {
    id: "athirappilly-falls",
    dayId: "day-3",
    category: "water",
    categoryLabel: "Waterfall",
    title: "Athirappilly Waterfalls",
    location: "Chalakudy, Thrissur, Kerala",
    displayTime: "15:30 – 18:00",
    startIso: "2026-12-31T15:30:00+05:30",
    endIso: "2026-12-31T18:00:00+05:30",
    transitBadge: "5h drive from Munnar (10:30 – 15:30)",
    description:
      "Reach Kerala's widest waterfall along the Chalakudy River at 3:30 PM, then depart after 6:00 PM for Kochi.",
    alerts: [
      { type: "info", text: "Depart after 18:00 toward Kochi (2h 30m)" }
    ],
    mapQuery: "Athirappilly Water Falls, Kerala",
    image: wikiImage("Athirapally_Waterfalls,_Chalakudy_-_The_Mighty_Falls.jpg")
  },
  {
    id: "fort-kochi-night",
    dayId: "day-3",
    category: "water",
    categoryLabel: "Coast & heritage",
    title: "Fort Kochi & Beaches Night View",
    location: "Fort Kochi, Ernakulam, Kerala",
    displayTime: "20:30 – 22:00",
    startIso: "2026-12-31T20:30:00+05:30",
    endIso: "2026-12-31T22:00:00+05:30",
    transitBadge: "2h 30m drive from Athirappilly (18:00 – 20:30)",
    description:
      "Arrive in Kochi on New Year's Eve. Walk along the lit Chinese fishing nets, heritage streets, and Fort Kochi beach.",
    alerts: [],
    mapQuery: "Fort Kochi Beach, Kochi, Kerala",
    image: wikiImage("Chinese_fishing_nets_in_Fort_Kochi.jpg")
  },
  {
    id: "kochi-marine-nye",
    dayId: "day-3",
    category: "transit",
    categoryLabel: "New Year's Eve",
    title: "Marine Drive Boat & New Year Café",
    location: "Marine Drive, Kochi, Kerala",
    displayTime: "22:00 – 01:45",
    startIso: "2026-12-31T22:00:00+05:30",
    endIso: "2027-01-01T01:45:00+05:30",
    transitBadge: "Midnight celebration in Kochi",
    description:
      "Take a boat ride along Marine Drive's illuminated backwater front and celebrate midnight at a café before leaving Kochi at 2:00 AM.",
    alerts: [
      { type: "warn", text: "Book NYE café early" },
      { type: "info", text: "Depart Kochi at 02:00 (1 Jan) for Varkala" }
    ],
    mapQuery: "Marine Drive, Kochi, Kerala",
    image: wikiImage("Kochi_Marine_Drive.jpg")
  },

  // DAY 4 — 1 Jan 2027
  {
    id: "varkala-cliff",
    dayId: "day-4",
    category: "water",
    categoryLabel: "Cliff & beach",
    title: "Varkala Cliff & Beach",
    location: "Varkala, Thiruvananthapuram, Kerala",
    displayTime: "07:00 – 10:00",
    startIso: "2027-01-01T07:00:00+05:30",
    endIso: "2027-01-01T10:00:00+05:30",
    transitBadge: "5h drive from Kochi (02:00 – 07:00)",
    description:
      "Arrive at 7:00 AM along Varkala's red laterite cliffside overlooking Papanasam Beach. Breakfast by the coast before a 10:00 AM departure.",
    alerts: [
      { type: "info", text: "Depart Varkala at 10:00" }
    ],
    mapQuery: "Varkala Cliff and Beach, Kerala",
    image: wikiImage("Varkala_beach_from_Cliff.jpeg")
  },
  {
    id: "jatayu-center",
    dayId: "day-4",
    category: "nature",
    categoryLabel: "Hilltop monument",
    title: "Jatayu Earth's Center",
    location: "Chadayamangalam, Kollam, Kerala",
    displayTime: "11:00 – 14:00",
    startIso: "2027-01-01T11:00:00+05:30",
    endIso: "2027-01-01T14:00:00+05:30",
    transitBadge: "1h drive from Varkala (10:00 – 11:00)",
    description:
      "Spend three hours atop Jatayu Para exploring the monumental sculpture and cable-car views before heading to Thiruvananthapuram at 2:00 PM.",
    alerts: [
      { type: "reminder", text: "3h visit · Depart at 14:00" }
    ],
    mapQuery: "Jatayu Earth's Center, Chadayamangalam, Kerala",
    image: wikiImage("Jatayu_Earth_Centre.jpg")
  },
  {
    id: "padmanabhaswamy-temple",
    dayId: "day-4",
    category: "temple",
    categoryLabel: "Sacred temple",
    title: "Sree Padmanabhaswamy Temple",
    location: "East Fort, Thiruvananthapuram, Kerala",
    displayTime: "15:30 – 19:00",
    startIso: "2027-01-01T15:30:00+05:30",
    endIso: "2027-01-01T19:00:00+05:30",
    transitBadge: "1h 30m drive from Jatayu (14:00 – 15:30)",
    description:
      "Reach Thiruvananthapuram at 3:30 PM, freshen up, and enter Sree Padmanabhaswamy Temple for evening darshanam before closing at 7:00 PM.",
    alerts: [
      { type: "warn", text: "Closes at 19:00 · Traditional dress code required" },
      { type: "info", text: "Depart after darshanam for Kanyakumari (2h 30m)" }
    ],
    mapQuery: "Sree Padmanabhaswamy Temple, Thiruvananthapuram, Kerala",
    image: wikiImage("Padmanabhaswamy_Temple.jpg")
  },
  {
    id: "kanyakumari-night",
    dayId: "day-4",
    category: "water",
    categoryLabel: "Coast & stay",
    title: "Kanyakumari Beach Night View & Hotel Stay",
    location: "Kanyakumari, Tamil Nadu",
    displayTime: "21:30 – 23:00",
    startIso: "2027-01-01T21:30:00+05:30",
    endIso: "2027-01-01T23:00:00+05:30",
    transitBadge: "2h 30m drive from Thiruvananthapuram",
    description:
      "Reach India's southern tip at night for the ocean breeze where three seas meet, then check in at the hotel for an overnight stay.",
    alerts: [
      { type: "reminder", text: "Overnight hotel stay in Kanyakumari" }
    ],
    mapQuery: "Kanyakumari Beach, Kanyakumari, Tamil Nadu",
    image: wikiImage("Kanyakumari_beach.jpg")
  },

  // DAY 5 — 2 Jan 2027
  {
    id: "kanyakumari-morning-temple",
    dayId: "day-5",
    category: "temple",
    categoryLabel: "Sunrise & temple",
    title: "Kanyakumari Sunrise & Bhagavathy Amman Temple",
    location: "Kanyakumari, Tamil Nadu",
    displayTime: "06:00 – 11:00",
    startIso: "2027-01-02T06:00:00+05:30",
    endIso: "2027-01-02T11:00:00+05:30",
    transitBadge: "Morning in Kanyakumari",
    description:
      "Watch sunrise from Kanyakumari Beach, visit Devi Kanyakumari Bhagavathy Amman Temple at 6:00 AM, and depart at 11:00 AM for Madurai.",
    alerts: [
      { type: "info", text: "Temple at 06:00 · Depart at 11:00" }
    ],
    mapQuery: "Devi Kanyakumari Bhagavathy Amman Temple, Kanyakumari, Tamil Nadu",
    image: wikiImage("The_Kanyakumari_temple.jpg")
  },
  {
    id: "madurai-meenakshi",
    dayId: "day-5",
    category: "temple",
    categoryLabel: "Heritage temple",
    title: "Meenakshi Amman Temple, Madurai",
    location: "Madurai Main, Madurai, Tamil Nadu",
    displayTime: "16:30 – 21:00",
    startIso: "2027-01-02T16:30:00+05:30",
    endIso: "2027-01-02T21:00:00+05:30",
    transitBadge: "4h drive from Kanyakumari (11:00 – 16:00 · Lunch on route)",
    description:
      "Stop for lunch en route and reach Madurai by 4:00 PM. Enter Meenakshi Amman Temple at 4:30 PM, then have dinner before the 8-hour drive to Bengaluru.",
    alerts: [
      { type: "warn", text: "16:30 entry · Closes at 21:00" },
      { type: "info", text: "Depart after dinner (~21:00) for Bengaluru (8h)" }
    ],
    mapQuery: "Meenakshi Amman Temple, Madurai, Tamil Nadu",
    image: wikiImage("Meenakshi_Amman_Temple,_Madurai.jpg")
  },

  // DAY 6 — 3 Jan 2027
  {
    id: "iskcon-bangalore",
    dayId: "day-6",
    category: "temple",
    categoryLabel: "Morning temple",
    title: "ISKCON Sri Radha Krishna Temple",
    location: "Rajajinagar, Bengaluru, Karnataka",
    displayTime: "06:00 – 09:00",
    startIso: "2027-01-03T06:00:00+05:30",
    endIso: "2027-01-03T09:00:00+05:30",
    transitBadge: "8h overnight drive from Madurai (~21:00 – 06:00)",
    description:
      "Reach Bengaluru by 6:00 AM after the overnight highway drive from Madurai and begin the final morning at ISKCON Temple.",
    alerts: [
      { type: "reminder", text: "Arrive for morning darshan by 06:00" }
    ],
    mapQuery: "ISKCON Sri Radha Krishna Temple, Rajajinagar, Bengaluru",
    image: wikiImage("ISKCON_Bangalore_Temple.jpg")
  },
  {
    id: "yelahanka-station",
    dayId: "day-6",
    category: "transit",
    categoryLabel: "Return rail",
    title: "Yelahanka Junction (YNK) Railway Station",
    location: "Yelahanka, Bengaluru, Karnataka",
    displayTime: "15:30 – 16:30",
    startIso: "2027-01-03T15:30:00+05:30",
    endIso: "2027-01-03T16:30:00+05:30",
    transitBadge: "Final trip departure",
    description:
      "Reach Yelahanka Junction (YNK) Railway Station by 3:30 PM for your return train to Hyderabad, concluding the 6-day circuit.",
    alerts: [
      { type: "warn", text: "Reach railway station by 15:30" }
    ],
    mapQuery: "Yelahanka Junction Railway Station YNK Bengaluru",
    image: wikiImage("Yelahanka_Junction_Railway_Station.jpg")
  }
];

const KEY_REMINDERS = [
  {
    icon: "landmark",
    title: "Temple closing windows",
    body: "Isha Foundation closes at 20:00 (30 Dec). Sree Padmanabhaswamy Temple closes at 19:00 (1 Jan, traditional attire required). Meenakshi Amman Temple allows 16:30 entry and closes at 21:00 (2 Jan)."
  },
  {
    icon: "car",
    title: "Advance reservations",
    body: "Book the 4x4 jeep early for Kolukkumalai sunrise (31 Dec, 03:00–04:00 arrival) and reserve a Kochi New Year's Eve café table ahead of midnight."
  },
  {
    icon: "clock",
    title: "Fixed departure cutoffs",
    body: "Depart Ooty at 13:00 (30 Dec), leave Munnar before 10:30 (31 Dec), depart Kochi at 02:00 (1 Jan), and reach Yelahanka Junction (YNK) by 15:30 (3 Jan)."
  }
];

/* ==========================================================================
   State & Custom Photo Persistence
   ========================================================================== */

let activeDayId = "all";
let activeCategory = "all";
let searchQuery = "";
let pendingPhotoStopId = null;

function loadCustomPhotos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_PHOTOS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCustomPhoto(stopId, dataUrl) {
  const map = loadCustomPhotos();
  map[stopId] = dataUrl;
  try {
    localStorage.setItem(STORAGE_PHOTOS_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

/* ==========================================================================
   RFC 5545 .ics Generator (30-min and 10-min VALARM Alerts)
   ========================================================================== */

function toIcsUtc(isoString) {
  const date = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function escapeIcsText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function foldIcsLine(line) {
  const maxLen = 73;
  if (line.length <= maxLen) return line;
  const parts = [];
  let idx = 0;
  while (idx < line.length) {
    parts.push((idx === 0 ? "" : " ") + line.slice(idx, idx + maxLen));
    idx += maxLen;
  }
  return parts.join("\r\n");
}

function buildEventBlock(stop, dtStampUtc) {
  const mapUrl = mapsLink(stop.mapQuery);
  const extraAlerts = stop.alerts.map((a) => `• ${a.text}`).join("\n");
  const fullDesc = [
    stop.transitBadge ? `Route: ${stop.transitBadge}` : "",
    stop.description,
    extraAlerts,
    `Google Maps: ${mapUrl}`
  ]
    .filter(Boolean)
    .join("\n\n");

  const lines = [
    "BEGIN:VEVENT",
    `UID:${stop.id}-keralam-2026@tripplanner.local`,
    `DTSTAMP:${dtStampUtc}`,
    `DTSTART:${toIcsUtc(stop.startIso)}`,
    `DTEND:${toIcsUtc(stop.endIso)}`,
    `SUMMARY:${escapeIcsText(stop.title)}`,
    `LOCATION:${escapeIcsText(stop.location)}`,
    `DESCRIPTION:${escapeIcsText(fullDesc)}`,
    `URL:${mapUrl}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`30 min alert: ${stop.title} (${stop.displayTime})`)}`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT10M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`10 min alert: ${stop.title} (${stop.displayTime})`)}`,
    "END:VALARM",
    "END:VEVENT"
  ];

  return lines.map(foldIcsLine).join("\r\n");
}

function downloadIcsFile(stops, fileName) {
  const dtStampUtc = toIcsUtc(new Date().toISOString());
  const header = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Keralam Trip//Itinerary Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Keralam Trip (29 Dec 2026 - 3 Jan 2027)",
    "X-WR-TIMEZONE:Asia/Kolkata"
  ].join("\r\n");

  const events = stops.map((s) => buildEventBlock(s, dtStampUtc)).join("\r\n");
  const icsContent = `${header}\r\n${events}\r\nEND:VCALENDAR\r\n`;

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ==========================================================================
   Toast & Browser Notifications
   ========================================================================== */

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function scheduleBrowserAlerts() {
  if (!("Notification" in window) || Notification.permission !== "granted") return 0;
  const now = Date.now();
  let scheduled = 0;

  TRIP_STOPS.forEach((stop) => {
    const startMs = new Date(stop.startIso).getTime();
    [30, 10].forEach((minsBefore) => {
      const fireAt = startMs - minsBefore * 60 * 1000;
      const delay = fireAt - now;
      if (delay > 0 && delay < 2147483000) {
        scheduled++;
        setTimeout(() => {
          new Notification(`${minsBefore} min alert: ${stop.title}`, {
            body: `${stop.displayTime} · ${stop.location}`
          });
        }, delay);
      }
    });
  });

  return scheduled;
}

/* ==========================================================================
   Rendering
   ========================================================================== */

function renderDayTabs() {
  const container = document.getElementById("dayTabs");
  const allBtn = `
    <button type="button" class="day-tab ${activeDayId === "all" ? "active" : ""}" data-day="all" role="tab" aria-selected="${activeDayId === "all"}">
      <span class="day-tab-title">All 6 days</span>
      <span class="day-tab-sub">${TRIP_STOPS.length}</span>
    </button>
  `;

  const dayBtns = TRIP_DAYS.map((day) => {
    const isActive = activeDayId === day.id;
    const shortDate = day.dateLabel.split(" · ")[0].replace(" 2026", "").replace(" 2027", "");
    return `
      <button type="button" class="day-tab ${isActive ? "active" : ""}" data-day="${day.id}" role="tab" aria-selected="${isActive}">
        <span class="day-tab-title">${day.shortLabel}</span>
        <span class="day-tab-sub">${shortDate}</span>
      </button>
    `;
  }).join("");

  container.innerHTML = allBtn + dayBtns;
}

function renderChecklist() {
  const grid = document.getElementById("checklistGrid");
  grid.innerHTML = KEY_REMINDERS.map(
    (item) => `
      <article class="check-card">
        <h3>${ICONS[item.icon]}<span>${item.title}</span></h3>
        <p>${item.body}</p>
      </article>
    `
  ).join("");
}

function getFilteredStops() {
  const q = searchQuery.trim().toLowerCase();
  return TRIP_STOPS.filter((stop) => {
    if (activeDayId !== "all" && stop.dayId !== activeDayId) return false;
    if (activeCategory !== "all" && stop.category !== activeCategory) return false;
    if (q) {
      const hay = [
        stop.title,
        stop.location,
        stop.description,
        stop.transitBadge,
        ...stop.alerts.map((a) => a.text)
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function buildStopCardHtml(stop, customPhotos) {
  const imgSrc = customPhotos[stop.id] || stop.image;
  const alertsHtml = stop.alerts
    .map((a) => `<span class="alert-chip ${a.type}">${a.text}</span>`)
    .join("");

  return `
    <article class="stop-card" data-stop-id="${stop.id}" data-category="${stop.category}">
      <div class="stop-media">
        <img
          src="${imgSrc}"
          alt="${stop.title}, ${stop.location}"
          loading="lazy"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <div class="media-fallback" style="display:none;">
          ${ICONS.compass}
          <strong>${stop.title}</strong>
          <small>${stop.location}</small>
        </div>
      </div>

      <div class="stop-body">
        <div class="stop-topline">
          <span class="stop-time">${stop.displayTime}</span>
          <div class="stop-meta-right">
            <span class="stop-kind">${stop.categoryLabel}</span>
            <button type="button" class="photo-edit-btn" data-photo-stop="${stop.id}" title="Replace photo for this stop">
              ${ICONS.camera}
              <span>Photo</span>
            </button>
          </div>
        </div>

        <h3 class="stop-title">${stop.title}</h3>
        <p class="stop-location">${ICONS.mapPin}<span>${stop.location}</span></p>
        ${stop.transitBadge ? `<div class="stop-transit">${stop.transitBadge}</div>` : ""}
        <p class="stop-desc">${stop.description}</p>
        ${alertsHtml ? `<div class="stop-alerts">${alertsHtml}</div>` : ""}

        <div class="stop-actions">
          <a
            class="action-btn action-maps"
            href="${mapsLink(stop.mapQuery)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${ICONS.mapPin}
            <span>Google Maps</span>
          </a>
          <a
            class="action-btn action-photos"
            href="${googleImagesLink(stop.mapQuery)}"
            target="_blank"
            rel="noopener noreferrer"
            title="View more photos on Google Images"
          >
            ${ICONS.image}
            <span>More photos</span>
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderItinerary() {
  const container = document.getElementById("itineraryContainer");
  const customPhotos = loadCustomPhotos();
  const filteredStops = getFilteredStops();

  if (filteredStops.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No matching stops</h3>
        <p>Reset your day or category filter to view all 21 itinerary stops</p>
        <button type="button" class="btn btn-primary btn-sm" id="btnResetFilters">Reset filters</button>
      </div>
    `;
    const resetBtn = document.getElementById("btnResetFilters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeDayId = "all";
        activeCategory = "all";
        searchQuery = "";
        document.getElementById("searchInput").value = "";
        document.querySelectorAll(".cat-pill").forEach((el) => {
          el.classList.toggle("active", el.dataset.category === "all");
        });
        renderDayTabs();
        renderItinerary();
      });
    }
    return;
  }

  const daysToRender = TRIP_DAYS.filter((day) =>
    filteredStops.some((stop) => stop.dayId === day.id)
  );

  container.innerHTML = daysToRender
    .map((day) => {
      const dayStops = filteredStops.filter((s) => s.dayId === day.id);
      const cardsHtml = dayStops.map((s) => buildStopCardHtml(s, customPhotos)).join("");

      return `
        <section class="day-block" id="${day.id}">
          <div class="day-header">
            <div>
              <span class="day-date-tag">${day.shortLabel} · ${day.dateLabel}</span>
              <h2 class="day-title">${day.title}</h2>
            </div>
            <div class="day-route-summary">${day.routeSummary}</div>
          </div>
          <div class="route-track">
            <span class="route-tracker-dot" aria-hidden="true"></span>
            <div class="stops-grid">
              ${cardsHtml}
            </div>
          </div>
        </section>
      `;
    })
    .join("");

  updateRouteTrackerDots();
}

let trackerRafId = null;
function updateRouteTrackerDots() {
  const anchorY = window.innerHeight * 0.45;
  document.querySelectorAll(".route-track").forEach((track) => {
    const dot = track.querySelector(".route-tracker-dot");
    if (!dot) return;
    const rect = track.getBoundingClientRect();
    const maxTravel = Math.max(8, track.offsetHeight - 28);
    const raw = (anchorY - rect.top) / Math.max(1, rect.height - 60);
    const progress = Math.min(1, Math.max(0, raw));
    const y = 8 + progress * (maxTravel - 8);
    dot.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });
}

function scheduleTrackerUpdate() {
  if (trackerRafId !== null) return;
  trackerRafId = requestAnimationFrame(() => {
    trackerRafId = null;
    updateRouteTrackerDots();
  });
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

function getSavedGoogleClientId() {
  if (DEFAULT_GOOGLE_CLIENT_ID) return DEFAULT_GOOGLE_CLIENT_ID.trim();
  try {
    return (localStorage.getItem(STORAGE_GCAL_CLIENT_KEY) || "").trim();
  } catch {
    return "";
  }
}

function saveGoogleClientId(clientId) {
  try {
    localStorage.setItem(STORAGE_GCAL_CLIENT_KEY, clientId.trim());
  } catch {
    // Ignore storage quota errors
  }
}

function getLiveHttpsIcsUrl() {
  if (window.location.protocol === "https:") {
    const baseDir = window.location.pathname.replace(/[^/]*$/, "");
    return `https://${window.location.host}${baseDir}keralam-trip.ics`;
  }
  return `https://${FALLBACK_PUBLIC_ICS_HOST}/keralam-trip.ics`;
}

function getLiveWebcalUrl() {
  return getLiveHttpsIcsUrl().replace(/^https:/, "webcal:");
}

function getGoogleSubscribeUrl() {
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(getLiveHttpsIcsUrl())}`;
}

async function upsertStopToGoogleCalendar(accessToken, stop) {
  const mapUrl = mapsLink(stop.mapQuery);
  const extraAlerts = stop.alerts.map((a) => `• ${a.text}`).join("\n");
  const description = [
    stop.transitBadge ? `Route: ${stop.transitBadge}` : "",
    stop.description,
    extraAlerts,
    `Google Maps: ${mapUrl}`
  ]
    .filter(Boolean)
    .join("\n\n");

  const eventPayload = {
    summary: stop.title,
    location: stop.location,
    description,
    start: { dateTime: stop.startIso, timeZone: "Asia/Kolkata" },
    end: { dateTime: stop.endIso, timeZone: "Asia/Kolkata" },
    reminders: {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: 30 },
        { method: "popup", minutes: 10 }
      ]
    },
    extendedProperties: {
      private: {
        keralamTrip: "2026-2027",
        keralamStopId: stop.id
      }
    }
  };

  const searchParams = new URLSearchParams({
    privateExtendedProperty: `keralamStopId=${stop.id}`,
    maxResults: "1"
  });
  const listRes = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${searchParams.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!listRes.ok) {
    throw new Error(`Calendar lookup failed (${listRes.status})`);
  }
  const listData = await listRes.json();
  const existing = listData.items && listData.items[0];

  const endpoint = existing
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(existing.id)}`
    : "https://www.googleapis.com/calendar/v3/calendars/primary/events";

  const writeRes = await fetch(endpoint, {
    method: existing ? "PATCH" : "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(eventPayload)
  });

  if (!writeRes.ok) {
    throw new Error(`Calendar write failed (${writeRes.status})`);
  }
}

function syncAllToGoogleCalendar(clientId) {
  const statusEl = document.getElementById("googleSyncStatus");
  const cleanId = (clientId || getSavedGoogleClientId()).trim();

  if (!cleanId) {
    openModal();
    if (statusEl) {
      statusEl.textContent = "Enter your Google OAuth Client ID to sync 30m & 10m popup reminders, or click Open Google Calendar above";
    }
    return;
  }

  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    openModal();
    if (statusEl) {
      statusEl.textContent = "Google Sign-In script is still loading or blocked offline";
    }
    showToast("Google Sign-In unavailable offline");
    return;
  }

  saveGoogleClientId(cleanId);
  if (statusEl) statusEl.textContent = "Waiting for Google sign-in";

  const tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: cleanId,
    scope: "https://www.googleapis.com/auth/calendar.events",
    callback: async (tokenResponse) => {
      if (tokenResponse.error || !tokenResponse.access_token) {
        if (statusEl) statusEl.textContent = "Google sign-in was cancelled or denied";
        return;
      }

      const accessToken = tokenResponse.access_token;
      try {
        for (let i = 0; i < TRIP_STOPS.length; i++) {
          const msg = `Syncing ${i + 1} of ${TRIP_STOPS.length} stops to Google Calendar`;
          if (statusEl) statusEl.textContent = msg;
          showToast(msg);
          await upsertStopToGoogleCalendar(accessToken, TRIP_STOPS[i]);
        }
        if (statusEl) {
          statusEl.innerHTML = `Synced all ${TRIP_STOPS.length} stops with 30m &amp; 10m alerts. <a href="https://calendar.google.com/calendar/u/0/r/week/2026/12/29" target="_blank" rel="noopener noreferrer">Open Google Calendar</a>`;
        }
        showToast(`Added all ${TRIP_STOPS.length} stops to Google Calendar`);
      } catch (err) {
        if (statusEl) statusEl.textContent = `Sync error: ${err.message}`;
        showToast("Could not sync some stops to Google Calendar");
      }
    }
  });

  tokenClient.requestAccessToken({ prompt: "consent" });
}

function handleAddToCalendarClick() {
  const clientId = getSavedGoogleClientId();
  if (clientId) {
    syncAllToGoogleCalendar(clientId);
  } else {
    openModal();
  }
}

function triggerFullTripDownload() {
  downloadIcsFile(TRIP_STOPS, "Keralam-Trip-2026-2027.ics");
  showToast(`Saved ${TRIP_STOPS.length} stops with 30-min and 10-min calendar alerts`);
}

function selectDay(dayId, shouldScroll = false) {
  activeDayId = dayId;
  renderDayTabs();
  renderItinerary();
  if (shouldScroll) {
    document.getElementById("itineraryContainer").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

let isLiveIcsAvailable = false;

async function checkLiveIcsAvailability() {
  const directStatusEl = document.getElementById("directSubscribeStatus");
  const liveIcsUrl = getLiveHttpsIcsUrl();
  try {
    const res = await fetch(liveIcsUrl, { method: "HEAD", cache: "no-store" });
    isLiveIcsAvailable = res.ok;
  } catch {
    isLiveIcsAvailable = false;
  }
  if (!isLiveIcsAvailable && directStatusEl && !directStatusEl.textContent) {
    directStatusEl.classList.add("sync-status--warn");
    directStatusEl.textContent =
      `Live feed not published yet at ${liveIcsUrl}. Push develop and enable GitHub Pages to activate 1-click URL subscription, or use Google Calendar auto-sync below.`;
  }
}

function openModal() {
  document.getElementById("calendarModal").hidden = false;
  checkLiveIcsAvailability();
}

function closeModal() {
  document.getElementById("calendarModal").hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("statStopsCount").textContent = `${TRIP_STOPS.length} stops`;

  renderDayTabs();
  renderItinerary();
  renderChecklist();

  window.addEventListener("scroll", scheduleTrackerUpdate, { passive: true });
  window.addEventListener("resize", scheduleTrackerUpdate);
  window.addEventListener("load", updateRouteTrackerDots);

  // Day tab selection
  document.getElementById("dayTabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".day-tab");
    if (!tab) return;
    selectDay(tab.dataset.day, false);
  });

  // Interactive SVG map nodes
  document.querySelectorAll(".atlas-node[data-jump-day]").forEach((node) => {
    node.addEventListener("click", () => selectDay(node.dataset.jumpDay, true));
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectDay(node.dataset.jumpDay, true);
      }
    });
  });

  // Category filter pills
  document.getElementById("categoryPills").addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if (!pill) return;
    activeCategory = pill.dataset.category;
    document.querySelectorAll(".cat-pill").forEach((el) => {
      el.classList.toggle("active", el === pill);
    });
    renderItinerary();
  });

  // Search box
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderItinerary();
  });

  // Delegated click inside itinerary for custom photo upload
  const photoInput = document.getElementById("customPhotoInput");
  document.getElementById("itineraryContainer").addEventListener("click", (e) => {
    const photoBtn = e.target.closest("[data-photo-stop]");
    if (photoBtn) {
      pendingPhotoStopId = photoBtn.dataset.photoStop;
      photoInput.value = "";
      photoInput.click();
    }
  });

  // Custom photo upload handler
  photoInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file || !pendingPhotoStopId) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const saved = saveCustomPhoto(pendingPhotoStopId, reader.result);
        renderItinerary();
        showToast(
          saved
            ? "Custom photo saved for this stop"
            : "Photo preview updated for this session"
        );
      }
    };
    reader.readAsDataURL(file);
  });

  // Direct Add to Calendar buttons (auto-sync via Google API if configured, else open direct calendar options)
  document.getElementById("btnAddAllCalendarTop").addEventListener("click", handleAddToCalendarClick);
  document.getElementById("btnAddAllCalendarHero").addEventListener("click", handleAddToCalendarClick);
  document.getElementById("btnAddAllCalendarFooter").addEventListener("click", handleAddToCalendarClick);
  document.getElementById("btnModalDownloadIcs").addEventListener("click", triggerFullTripDownload);

  // Direct subscription links & Google Calendar OAuth sync controls
  const googleDirectBtn = document.getElementById("btnGoogleCalDirect");
  const webcalDirectBtn = document.getElementById("btnWebcalDirect");
  const directStatusEl = document.getElementById("directSubscribeStatus");
  if (googleDirectBtn) {
    googleDirectBtn.href = getGoogleSubscribeUrl();
    googleDirectBtn.addEventListener("click", (e) => {
      if (!isLiveIcsAvailable) {
        e.preventDefault();
        if (directStatusEl) {
          directStatusEl.classList.add("sync-status--warn");
          directStatusEl.textContent =
            `Not live yet at ${getLiveHttpsIcsUrl()} (commit & push develop and enable GitHub Pages first). Use Google Calendar auto-sync below to add all 21 stops right now with 30m & 10m alerts.`;
        }
        showToast("Live .ics feed is not published on GitHub Pages yet");
      }
    });
  }
  if (webcalDirectBtn) webcalDirectBtn.href = getLiveWebcalUrl();

  const clientIdInput = document.getElementById("googleClientIdInput");
  if (clientIdInput) {
    clientIdInput.value = getSavedGoogleClientId();
  }
  const syncGoogleApiBtn = document.getElementById("btnSyncGoogleApi");
  if (syncGoogleApiBtn) {
    syncGoogleApiBtn.addEventListener("click", () => {
      syncAllToGoogleCalendar(clientIdInput ? clientIdInput.value : "");
    });
  }

  // Jump to essential timings
  document.getElementById("btnJumpRoute").addEventListener("click", () => {
    document.getElementById("routeSection").scrollIntoView({ behavior: "smooth" });
  });

  // Modal controls
  document.getElementById("btnCalendarHelp").addEventListener("click", openModal);
  document.getElementById("btnCloseModal").addEventListener("click", closeModal);
  document.getElementById("btnCloseModalFooter").addEventListener("click", closeModal);
  document.getElementById("calendarModal").addEventListener("click", (e) => {
    if (e.target.id === "calendarModal") closeModal();
  });

  // Browser notification permission
  const notifBtn = document.getElementById("btnEnableNotifications");
  const notifStatus = document.getElementById("notifStatus");
  if (!("Notification" in window)) {
    notifBtn.disabled = true;
    notifStatus.textContent = "Not supported in this browser";
  } else {
    if (Notification.permission === "granted") {
      const count = scheduleBrowserAlerts();
      notifStatus.textContent =
        count > 0
          ? `Active (${count} upcoming alerts scheduled)`
          : "Active (timers arm within 24 days of each stop)";
    }
    notifBtn.addEventListener("click", async () => {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        const count = scheduleBrowserAlerts();
        notifStatus.textContent =
          count > 0
            ? `Enabled (${count} alerts scheduled)`
            : "Enabled (timers arm within 24 days of each stop)";
        showToast("Browser notifications enabled for 30m and 10m alerts");
      } else {
        notifStatus.textContent = "Permission declined";
      }
    });
  }
});
