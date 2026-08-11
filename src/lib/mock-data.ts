export type PharmacyPrice = {
  pharmacy: string;
  price: number;
  stock: "In Stock" | "Low Stock" | "Out of Stock";
  delivery: string;
  rating: number;
  deliveryFee: number;
};

export type Medicine = {
  id: string;
  name: string;
  composition: string;
  manufacturer: string;
  form: string;
  mrp: number;
  uses: string[];
  sideEffects: string[];
  dosage: string;
  prices: PharmacyPrice[];
};

export const MEDICINES: Medicine[] = [
  {
    id: "dolo-650",
    name: "Dolo 650",
    composition: "Paracetamol 650mg",
    manufacturer: "Micro Labs Ltd",
    form: "Tablet · Strip of 15",
    mrp: 34.5,
    uses: ["Fever", "Mild to moderate pain", "Headache", "Body ache"],
    sideEffects: ["Nausea", "Stomach discomfort", "Rash (rare)"],
    dosage: "1 tablet every 6-8 hours after food. Max 3 tablets/day.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 31.2,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 28.9,
        stock: "In Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 27.4,
        stock: "Low Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 29.5,
        stock: "In Stock",
        delivery: "Today, 4 hrs",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
  {
    id: "crocin-advance",
    name: "Crocin Advance",
    composition: "Paracetamol 500mg",
    manufacturer: "GlaxoSmithKline",
    form: "Tablet · Strip of 20",
    mrp: 30,
    uses: ["Fever", "Headache", "Toothache"],
    sideEffects: ["Drowsiness", "Allergic reaction (rare)"],
    dosage: "1-2 tablets every 6 hours. Max 8 tablets/day.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 27,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 25.5,
        stock: "In Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 24.75,
        stock: "In Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 26.1,
        stock: "Out of Stock",
        delivery: "—",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
  {
    id: "augmentin-625",
    name: "Augmentin 625 Duo",
    composition: "Amoxicillin 500mg + Clavulanic Acid 125mg",
    manufacturer: "GlaxoSmithKline",
    form: "Tablet · Strip of 10",
    mrp: 223.4,
    uses: ["Bacterial infections", "Respiratory tract infection", "UTI"],
    sideEffects: ["Diarrhoea", "Nausea", "Vomiting", "Skin rash"],
    dosage: "1 tablet every 12 hours for 5-7 days, as prescribed.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 205.6,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 198.2,
        stock: "In Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 191.85,
        stock: "In Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 194.4,
        stock: "Low Stock",
        delivery: "Today, 4 hrs",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
  {
    id: "azithral-500",
    name: "Azithral 500",
    composition: "Azithromycin 500mg",
    manufacturer: "Alembic Pharmaceuticals",
    form: "Tablet · Strip of 5",
    mrp: 130.5,
    uses: ["Throat infection", "Sinusitis", "Skin infections"],
    sideEffects: ["Abdominal pain", "Loose motions", "Headache"],
    dosage: "1 tablet once daily for 3-5 days, as prescribed.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 121.9,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 117.4,
        stock: "Low Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 119.9,
        stock: "In Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 114.85,
        stock: "In Stock",
        delivery: "Today, 4 hrs",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
  {
    id: "pan-40",
    name: "Pan 40",
    composition: "Pantoprazole 40mg",
    manufacturer: "Alkem Laboratories",
    form: "Tablet · Strip of 15",
    mrp: 175,
    uses: ["Acidity", "GERD", "Stomach ulcers"],
    sideEffects: ["Headache", "Flatulence", "Dizziness"],
    dosage: "1 tablet before breakfast, once daily.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 162.5,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 154.9,
        stock: "In Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 149.75,
        stock: "In Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 157.2,
        stock: "In Stock",
        delivery: "Today, 4 hrs",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
  {
    id: "metformin-500",
    name: "Glycomet 500",
    composition: "Metformin Hydrochloride 500mg",
    manufacturer: "USV Pvt Ltd",
    form: "Tablet · Strip of 20",
    mrp: 44.8,
    uses: ["Type 2 diabetes", "Blood sugar control"],
    sideEffects: ["Nausea", "Metallic taste", "Loss of appetite"],
    dosage: "1 tablet twice daily with meals.",
    prices: [
      {
        pharmacy: "Apollo Pharmacy",
        price: 41.2,
        stock: "In Stock",
        delivery: "Today, 2 hrs",
        rating: 4.6,
        deliveryFee: 25,
      },
      {
        pharmacy: "NetMeds",
        price: 39.9,
        stock: "In Stock",
        delivery: "1-2 days",
        rating: 4.3,
        deliveryFee: 0,
      },
      {
        pharmacy: "PharmEasy",
        price: 38.4,
        stock: "In Stock",
        delivery: "2 days",
        rating: 4.4,
        deliveryFee: 19,
      },
      {
        pharmacy: "Tata 1mg",
        price: 40.1,
        stock: "In Stock",
        delivery: "Today, 4 hrs",
        rating: 4.5,
        deliveryFee: 0,
      },
    ],
  },
];

export type Generic = {
  name: string;
  composition: string;
  price: number;
  match: number;
  manufacturer: string;
};

export const GENERICS: Record<string, Generic[]> = {
  "augmentin-625": [
    {
      name: "Amoxiclav 625",
      composition: "Amoxicillin 500mg + Clavulanic Acid 125mg",
      price: 96.5,
      match: 98,
      manufacturer: "Cipla",
    },
    {
      name: "Clavam 625",
      composition: "Amoxicillin 500mg + Clavulanic Acid 125mg",
      price: 112.3,
      match: 97,
      manufacturer: "Alkem",
    },
    {
      name: "Moxikind-CV 625",
      composition: "Amoxicillin 500mg + Clavulanic Acid 125mg",
      price: 121.8,
      match: 96,
      manufacturer: "Mankind",
    },
    {
      name: "Advent 625",
      composition: "Amoxicillin 500mg + Clavulanic Acid 125mg",
      price: 138.4,
      match: 94,
      manufacturer: "Cipla",
    },
  ],
  "dolo-650": [
    {
      name: "Paracip 650",
      composition: "Paracetamol 650mg",
      price: 18.4,
      match: 99,
      manufacturer: "Cipla",
    },
    {
      name: "Calpol 650",
      composition: "Paracetamol 650mg",
      price: 22.6,
      match: 98,
      manufacturer: "GSK",
    },
    {
      name: "Pyrigesic 650",
      composition: "Paracetamol 650mg",
      price: 20.1,
      match: 97,
      manufacturer: "East India Pharma",
    },
  ],
  "crocin-advance": [
    {
      name: "Paracip 500",
      composition: "Paracetamol 500mg",
      price: 14.2,
      match: 99,
      manufacturer: "Cipla",
    },
    {
      name: "Pacimol 500",
      composition: "Paracetamol 500mg",
      price: 16.8,
      match: 98,
      manufacturer: "Ipca",
    },
  ],
  "azithral-500": [
    {
      name: "Azee 500",
      composition: "Azithromycin 500mg",
      price: 88.4,
      match: 98,
      manufacturer: "Cipla",
    },
    {
      name: "Azithral Generic AZ",
      composition: "Azithromycin 500mg",
      price: 74.9,
      match: 96,
      manufacturer: "Zydus",
    },
    {
      name: "Zithrox 500",
      composition: "Azithromycin 500mg",
      price: 95.2,
      match: 95,
      manufacturer: "Mankind",
    },
  ],
  "pan-40": [
    {
      name: "Pantop 40",
      composition: "Pantoprazole 40mg",
      price: 98.5,
      match: 98,
      manufacturer: "Aristo",
    },
    {
      name: "Pantocid 40",
      composition: "Pantoprazole 40mg",
      price: 121,
      match: 97,
      manufacturer: "Sun Pharma",
    },
  ],
  "metformin-500": [
    {
      name: "Metformin IP 500",
      composition: "Metformin HCl 500mg",
      price: 21.5,
      match: 99,
      manufacturer: "Zydus",
    },
    {
      name: "Gluformin 500",
      composition: "Metformin HCl 500mg",
      price: 27.9,
      match: 97,
      manufacturer: "Abbott",
    },
  ],
};

export const SPENDING = [
  { month: "Feb", spent: 3200, saved: 640 },
  { month: "Mar", spent: 2850, saved: 810 },
  { month: "Apr", spent: 3620, saved: 1120 },
  { month: "May", spent: 2980, saved: 960 },
  { month: "Jun", spent: 4150, saved: 1480 },
  { month: "Jul", spent: 3480, saved: 1720 },
];

export const RECENT_SEARCHES = [
  { name: "Dolo 650", time: "12 minutes ago", saved: 7 },
  { name: "Augmentin 625 Duo", time: "2 hours ago", saved: 126 },
  { name: "Pan 40", time: "Yesterday, 8:40 PM", saved: 76 },
  { name: "Azithral 500", time: "2 days ago", saved: 42 },
  { name: "Glycomet 500", time: "3 days ago", saved: 23 },
];

export const DEFAULT_CENTER = {
  lat: 13.2437,
  lng: 77.7091,
  label: "Devanahalli, Chikkaballapura, Karnataka",
};

export type Pharmacy = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  hours: string;
  rating: number;
  address: string;
  open: boolean;
};

export const PHARMACIES: Pharmacy[] = [
  {
    id: 1,
    name: "Apollo Pharmacy Devanahalli",
    lat: 13.2462,
    lng: 77.7118,
    hours: "Open · Closes 11:00 PM",
    rating: 4.6,
    address: "NH-44 Service Rd, Devanahalli Town",
    open: true,
  },
  {
    id: 2,
    name: "MedPlus Devanahalli Bus Stand",
    lat: 13.2391,
    lng: 77.7062,
    hours: "Open 24 hours",
    rating: 4.4,
    address: "Opp. KSRTC Bus Stand, Devanahalli",
    open: true,
  },
  {
    id: 3,
    name: "Wellness Forever Bagalur Road",
    lat: 13.2205,
    lng: 77.6884,
    hours: "Open · Closes 10:30 PM",
    rating: 4.2,
    address: "Bagalur Main Road, Devanahalli",
    open: true,
  },
  {
    id: 4,
    name: "Sri Sai Medicals Vijayapura",
    lat: 13.2846,
    lng: 77.7702,
    hours: "Closed · Opens 8:00 AM",
    rating: 4.0,
    address: "Vijayapura Circle, Devanahalli Taluk",
    open: false,
  },
  {
    id: 5,
    name: "MedPlus Chikkaballapura Road",
    lat: 13.2951,
    lng: 77.7215,
    hours: "Open · Closes 9:30 PM",
    rating: 4.5,
    address: "NH-44, Towards Chikkaballapura",
    open: true,
  },
  {
    id: 6,
    name: "Trust Chemists Budigere Cross",
    lat: 13.1729,
    lng: 77.7343,
    hours: "Open · Closes 10:00 PM",
    rating: 4.1,
    address: "Budigere Cross, Old Madras Road",
    open: true,
  },
  {
    id: 7,
    name: "Jan Aushadhi Kendra Vishwanathapura",
    lat: 13.2618,
    lng: 77.6742,
    hours: "Open · Closes 8:00 PM",
    rating: 4.3,
    address: "Vishwanathapura, Devanahalli",
    open: true,
  },
  {
    id: 8,
    name: "Apollo Pharmacy KIAL Road",
    lat: 13.2098,
    lng: 77.7208,
    hours: "Open 24 hours",
    rating: 4.7,
    address: "Airport Road, Near Trumpet Interchange",
    open: true,
  },
];

/** Great-circle distance in km. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export const TESTIMONIALS = [
  {
    name: "Ananya Sharma",
    city: "Bengaluru",
    quote:
      "I saved ₹1,240 last month on my mother's diabetes medicines just by switching to the generic MedWise suggested.",
    initials: "AS",
  },
  {
    name: "Rahul Menon",
    city: "Kochi",
    quote:
      "The prescription scanner read my doctor's handwriting better than I could. Every medicine was extracted correctly.",
    initials: "RM",
  },
  {
    name: "Dr. Priya Nair",
    city: "Chennai",
    quote:
      "I recommend MedWise to patients who struggle with medicine costs. The salt-composition matching is genuinely accurate.",
    initials: "PN",
  },
  {
    name: "Imran Qureshi",
    city: "Hyderabad",
    quote:
      "Price alerts and dose reminders in one place. I've stopped missing doses and stopped overpaying.",
    initials: "IQ",
  },
];

export const EXTRACTED_MEDICINES = [
  {
    name: "Augmentin 625 Duo",
    dose: "1 tablet",
    frequency: "Twice daily · 5 days",
    confidence: 96,
  },
  { name: "Pan 40", dose: "1 tablet", frequency: "Once daily before food", confidence: 92 },
  { name: "Dolo 650", dose: "1 tablet", frequency: "SOS, if fever > 100°F", confidence: 88 },
  { name: "Zincovit", dose: "1 tablet", frequency: "Once daily after lunch", confidence: 79 },
];

export const CHAT_HISTORY = [
  { id: "c1", title: "Can I take Dolo with antibiotics?", time: "Today" },
  { id: "c2", title: "Generic option for Pan 40", time: "Yesterday" },
  { id: "c3", title: "Side effects of Azithromycin", time: "2 days ago" },
  { id: "c4", title: "Best time to take Metformin", time: "Last week" },
];

export const QUICK_REPLIES = [
  "What are the side effects of Dolo 650?",
  "Suggest a cheaper alternative to Augmentin 625",
  "Can I take Pan 40 with food?",
  "Is Azithral safe during pregnancy?",
];

export const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
