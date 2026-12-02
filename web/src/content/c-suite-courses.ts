// The Jakarta course atlas: a guide to golf in and around Jakarta, NOT a list of C-Suite venues
// (owner decision, 28 Nov 2026). The decks name no venue, so nothing here says or implies that
// the club plays, partners with or holds sessions at any course. Kept out of c-suite-copy.ts, whose
// test bans venue names. Every fact traces to a URL in `sources`; where sources disagreed, the
// field is left empty rather than guessed. Coordinates come from OpenStreetMap (Nominatim); the two
// marked "approx" were placed from their published addresses. A real club is shown only in a
// licensed photograph with credit; the rest get an illustrated plate that says it is one.
// tests/unit/c-suite-courses.test.ts guards these rules.

import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export type Area = "JAKARTA" | "TANGERANG" | "DEPOK_BOGOR" | "BEKASI";

export type CoursePhoto = {
  src: string; // base path under /public without the width suffix, e.g. "/c-suite/courses/imperial"
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export type Course = {
  slug: string;
  name: string;
  area: Area;
  district: string;
  lat: number;
  lon: number;
  approx?: true;
  holes?: number;
  designer?: string;
  opened?: string;
  fact: string;
  site?: string;
  photo?: CoursePhoto;
  sources: string[];
  verify?: true; // hidden from the public page until the owner confirms
  shortlisted?: boolean; // owner decision pending; renders nothing while false
};

const TOP100_JAVA = "https://www.top100golfcourses.com/golf-courses/asia/indonesia/java?page=2&view=compact";
const WHATSNEW = "https://whatsnewindonesia.com/jakarta/best-golf-courses-jakarta-and-surrounding-area";
const OSM = "https://www.openstreetmap.org/";

// Ordered by area, then north to south, so the list reads the way the map does.
export const COURSES: Course[] = [
  {
    slug: "damai-indah-pik",
    name: "Damai Indah Golf, PIK Course",
    area: "JAKARTA",
    district: "Pantai Indah Kapuk, North Jakarta",
    lat: -6.113,
    lon: 106.749,
    approx: true,
    fact: "A par-72 coastal course on the Java Sea, laced with lakes and waterways.",
    site: "https://www.damaiindahgolf.com/",
    photo: {
      src: "/c-suite/courses/damai-indah-pik",
      alt: "A fairway and lake at dusk, with a golf buggy in the foreground",
      credit: "Taman Renyah",
      license: "CC BY 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Damai_indah_golf_course.jpg",
    },
    sources: [WHATSNEW, "https://golfasian.com/golf-courses/indonesia-golf-courses/jakarta/damai-indah-golf-pik-course"],
    shortlisted: false,
  },
  {
    slug: "jakarta-golf-club",
    name: "Jakarta Golf Club",
    area: "JAKARTA",
    district: "Rawamangun, East Jakarta",
    lat: -6.2002,
    lon: 106.8766,
    holes: 18,
    opened: "1872",
    fact: "Founded in 1872 as the Batavia Golf Club; the oldest golf club in Indonesia.",
    photo: {
      src: "/c-suite/courses/jakarta-golf-club",
      alt: "The clubhouse gate of Jakarta Golf Club, its sign reading since 1872",
      credit: "Akhmad Fauzi",
      license: "CC BY 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jakarta_Golf_Club_-_panoramio.jpg",
    },
    sources: [
      "https://www.top100golfcourses.com/golf-course/jakarta",
      "https://www.thejakartapost.com/news/2010/12/13/oldest-golf-club-pays-homage-its-seniors",
      OSM,
    ],
    shortlisted: false,
  },
  {
    slug: "senayan",
    name: "Senayan National Golf Club",
    area: "JAKARTA",
    district: "Senayan, Central Jakarta",
    lat: -6.2229,
    lon: 106.7965,
    holes: 18,
    fact: "An 18-hole course in Jakarta's central business district, beside Gelora Bung Karno.",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "royale-jakarta",
    name: "Royale Jakarta Golf Club",
    area: "JAKARTA",
    district: "Halim, East Jakarta",
    lat: -6.2696,
    lon: 106.9006,
    holes: 27,
    designer: "Bob Moore Jr. & JMP Group",
    fact: "Host of the Indonesian Masters, won by Lee Westwood in 2011 and 2012.",
    site: "https://www.royalejakarta.com/",
    sources: [WHATSNEW, TOP100_JAVA, OSM],
    shortlisted: false,
  },
  {
    slug: "pondok-indah",
    name: "Pondok Indah Golf Course",
    area: "JAKARTA",
    district: "Pondok Indah, South Jakarta",
    lat: -6.2741,
    lon: 106.7884,
    holes: 18,
    designer: "Robert Trent Jones Jr.",
    opened: "1976",
    fact: "Par 72; venue of the 1983 World Cup of Golf and of the Indonesia Open in recent years.",
    site: "http://www.golfpondokindah.com/",
    sources: [
      "https://www.where2golf.com/indonesia/pondok-indah-golf-course/",
      "https://www.top100golfcourses.com/golf-course/pondok-indah",
      "https://www.wikiwand.com/en/Indonesia_Open_(golf)",
      OSM,
    ],
    shortlisted: false,
  },
  {
    slug: "suvarna",
    name: "Suvarna Jakarta Golf Club",
    area: "JAKARTA",
    district: "Halim, East Jakarta",
    lat: -6.2842,
    lon: 106.8886,
    holes: 27,
    designer: "Robert Moore Jr.",
    fact: "27 holes on 96 hectares beside Halim Perdanakusuma, finishing on three par-5s.",
    site: "https://www.suvarnajakartagolfclub.com/",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "matoa",
    name: "Matoa Nasional Golf",
    area: "JAKARTA",
    district: "Ciganjur, South Jakarta",
    lat: -6.3596,
    lon: 106.7963,
    holes: 18,
    opened: "1995",
    fact: "An 18-hole course in Jagakarsa, South Jakarta.",
    site: "https://www.matoanasional.net/home.htm",
    sources: ["https://www.golfpass.com/courses/38231-matoa-nasional-golf-course/", OSM],
    verify: true, // OpenStreetMap labels it a former course; owner to confirm it is open
    shortlisted: false,
  },
  {
    slug: "cengkareng",
    name: "Cengkareng Golf Club",
    area: "TANGERANG",
    district: "Beside Soekarno-Hatta Airport",
    lat: -6.1247,
    lon: 106.6749,
    opened: "1999",
    fact: "A semi-private championship course by the airport, open since 1999.",
    site: "https://www.cengkarenggolfclub.com/",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "imperial",
    name: "Imperial Klub Golf",
    area: "TANGERANG",
    district: "Lippo Village, Karawaci",
    lat: -6.2338,
    lon: 106.6027,
    designer: "Desmond Muirhead",
    fact: "Muirhead built Indonesian imagery into the course as one large sculpture.",
    site: "https://www.aryaduta.com/en/wellness/ikg",
    photo: {
      src: "/c-suite/courses/imperial",
      alt: "A lake, jetty and clubhouse marquee among palms at Lippo Karawaci",
      credit: "ErwinFCG",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Golf_course_Karawaci.jpg",
    },
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "damai-indah-bsd",
    name: "Damai Indah Golf, BSD Course",
    area: "TANGERANG",
    district: "BSD City, Serpong",
    lat: -6.2784,
    lon: 106.6503,
    fact: "The second of Damai Indah's two championship courses, in landscaped BSD City.",
    site: "https://www.damaiindahgolf.com/",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "emeralda",
    name: "Emeralda Golf Club",
    area: "DEPOK_BOGOR",
    district: "Tapos, Depok",
    lat: -6.4198,
    lon: 106.8844,
    holes: 27,
    fact: "27 holes around lakes, with a driving range and spa.",
    site: "https://www.emeralda-golfclub.com/",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "riverside",
    name: "Riverside Golf Club",
    area: "DEPOK_BOGOR",
    district: "Gunung Putri, Bogor",
    lat: -6.4219,
    lon: 106.9021,
    holes: 18,
    designer: "Greg Norman (with Bob Harrison)",
    opened: "1994",
    fact: "Indonesia's first Greg Norman design, laid out beside the Cikeas River.",
    sources: [
      "https://www.golfasian.com/golf-courses/indonesia-golf-courses/bogor/riverside-golf-club/",
      "https://www.top100golfcourses.com/golf-course/riverside-golf-club/architects",
      OSM,
    ],
    shortlisted: false,
  },
  {
    slug: "jagorawi",
    name: "Jagorawi Golf & Country Club",
    area: "DEPOK_BOGOR",
    district: "Karanggan, Gunung Putri",
    lat: -6.453,
    lon: 106.8773,
    holes: 45,
    fact: "45 championship holes: the Old Course, the New Course and the Z-Nine.",
    site: "https://www.jagorawi.com/",
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
  {
    slug: "rancamaya",
    name: "Rancamaya Golf & Country Club",
    area: "DEPOK_BOGOR",
    district: "Ciawi, Bogor",
    lat: -6.664,
    lon: 106.837,
    approx: true,
    designer: "Ted Robinson",
    fact: "A chain of lakes joined by cascading water, in the hills south of Bogor.",
    site: "https://www.rancamayagolf.com/",
    photo: {
      src: "/c-suite/courses/rancamaya",
      alt: "A fairway below a cloud-capped mountain at Rancamaya",
      credit: "HidayatOemar",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Rancamaya.jpg",
    },
    sources: [WHATSNEW],
    shortlisted: false,
  },
  {
    slug: "jababeka",
    name: "Jababeka Golf & Country Club",
    area: "BEKASI",
    district: "Kota Jababeka, Cikarang",
    lat: -6.2988,
    lon: 107.1759,
    fact: "A semi-private club about 40 minutes east of Semanggi.",
    site: "https://www.jababekagolf.co.id/",
    photo: {
      src: "/c-suite/courses/jababeka",
      alt: "A green and bunker at Jababeka",
      credit: "Bureau of Marketing, President University",
      license: "CC BY 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jababeka_Golf.jpg",
    },
    sources: [WHATSNEW, OSM],
    shortlisted: false,
  },
];

export const PUBLIC_COURSES = COURSES.filter((c) => !c.verify);

export const AREAS: { id: Area; label: string }[] = [
  { id: "JAKARTA", label: "Jakarta" }, // owner to confirm
  { id: "TANGERANG", label: "Tangerang" }, // owner to confirm
  { id: "DEPOK_BOGOR", label: "Depok & Bogor" }, // owner to confirm
  { id: "BEKASI", label: "Bekasi" }, // owner to confirm
];

// Atlas copy. Every line owner to confirm.
export const ATLAS_COPY = {
  heading: "Jakarta's courses",
  lead: `Fourteen courses in and around the city, from Jakarta's oldest club to the hills south of Bogor.`,
  disclaimer: `A guide to golf in and around Jakarta, not a list of ${C_SUITE_NAMES.short} venues.`,
  all: "All",
  officialSite: "Official site",
  photoBy: "Photo:",
  plate: "Illustration: no licensed photograph yet",
  close: "Close",
  holes: "holes",
  designer: "Design",
  opened: "Opened",
  mapLabel: "Illustrated map of golf courses in and around Jakarta",
  landmark: "Monas",
} as const;

// The map's frame: lon 106.55 to 107.25, lat -6.05 to -6.72, projected linearly.
export const MAP_BOUNDS = { west: 106.55, east: 107.25, north: -6.05, south: -6.72 } as const;
export const MAP_SIZE = { w: 1000, h: 957 } as const;

export function project(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * MAP_SIZE.w;
  const y = ((MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * MAP_SIZE.h;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
