export interface CoffeeShopDetail {
  slug: string;
  name: string;
  city: string;
  country: string;
  address: string;
  openingHours: string;
  closingDays: string;
  description: string;
  specialties: string[];
  imageUrl: string;
  rating: number;
  tags: string[];
  distance: string;
  latitude: number;
  longitude: number;
  wifiScore?: number;
  powerOutletsScore?: number;
  noiseLevel?: "quiet" | "moderate" | "lively";
  priceLevel?: number;
}

export const featuredShops: CoffeeShopDetail[] = [
  {
    slug: "fort-kochi-roastery",
    name: "Pepper & Roast Specialty Coffee",
    city: "Ernakulam (Fort Kochi)",
    country: "India",
    address: "1/428, Rose Street, Fort Kochi, Ernakulam, Kerala 682001",
    openingHours: "7:30 AM – 10:30 PM",
    closingDays: "Open All Days",
    description: "A heritage Dutch-colonial warehouse turned artisanal roastery overlooking the Arabian Sea. We source shade-grown micro-lots directly from Wayanad and Chikmagalur, roasting them in-house on our restored 1960s cast-iron drum roaster.",
    specialties: ["Monsoon Malabar V60 Pour-Over", "Kanthari (Bird's Eye Chili) Spiced Cold Brew", "Wayanad Robusta Double Ristretto", "Tender Coconut Cold Brew"],
    imageUrl: "/shops/fort-kochi.png",
    rating: 4.9,
    tags: ["Roastery", "Heritage Space", "Fast WiFi", "Quiet space", "$$"],
    distance: "1.2 km",
    latitude: 9.9658,
    longitude: 76.2421,
    wifiScore: 4.8,
    powerOutletsScore: 4.5,
    noiseLevel: "quiet",
    priceLevel: 2
  },
  {
    slug: "panampilly-brew-lab",
    name: "The Daily Cup — Panampilly Nagar",
    city: "Ernakulam (Panampilly Nagar)",
    country: "India",
    address: "G-24, Main Avenue, Panampilly Nagar, Ernakulam, Kerala 682036",
    openingHours: "8:00 AM – 11:00 PM",
    closingDays: "Open All Days",
    description: "A sleek, glass-and-walnut third-wave brew lab designed for deep focus and collaborative meetings. Equipped with a custom Slayer espresso machine, precision water filtration, and ergonomic Herman Miller seating for remote workers.",
    specialties: ["Oat Milk Cortado", "Nitro Cold Brew on Tap", "Aeropress Flight (Three Origins)", "Japanese Flash Chilled Filter"],
    imageUrl: "/shops/panampilly.png",
    rating: 4.8,
    tags: ["Fast WiFi", "Work friendly", "Cozy chatter", "$$$"],
    distance: "3.5 km",
    latitude: 9.9531,
    longitude: 76.2999,
    wifiScore: 5.0,
    powerOutletsScore: 4.9,
    noiseLevel: "moderate",
    priceLevel: 3
  },
  {
    slug: "edappally-courtyard-cafe",
    name: "Monsoon Yard Coffee & Bakehouse",
    city: "Ernakulam (Edappally)",
    country: "India",
    address: "44/120, Toll Junction, NH 66, Edappally, Ernakulam, Kerala 682024",
    openingHours: "9:00 AM – 10:00 PM",
    closingDays: "Closed Mondays",
    description: "A serene open-air courtyard café nestled under tropical palms and terracotta clay roofs. We bake our sourdough and cardamom cinnamon buns fresh every morning to pair with our medium-roast Indian estate coffees.",
    specialties: ["Jaggery & Cardamom Latte", "Cold Brew Tonic with Lime", "Sourdough Toast with Coorg Honey", "Syphon Brewed Nilgiri Arabica"],
    imageUrl: "/shops/edappally.png",
    rating: 4.7,
    tags: ["Courtyard", "Bakery & Coffee", "Quiet space", "$$"],
    distance: "7.1 km",
    latitude: 10.0261,
    longitude: 76.3084,
    wifiScore: 4.2,
    powerOutletsScore: 3.5,
    noiseLevel: "quiet",
    priceLevel: 2
  },
  {
    slug: "swaraj-round-brewery",
    name: "Swaraj Round Specialty Brews",
    city: "Thrissur",
    country: "India",
    address: "12/45, Palace Road, Swaraj Round West, Thrissur, Kerala 680001",
    openingHours: "7:00 AM – 9:30 PM",
    closingDays: "Open All Days",
    description: "Located in the cultural heart of Thrissur overlooking the Vadakkumnathan temple grounds. We blend traditional Kerala bronze-vessel brewing craftsmanship with modern precision extraction parameters.",
    specialties: ["Artisanal Kaapi in Bronze Davarah", "Chikmagalur Peaberry Espresso", "Iced Vanilla Bean Macchiato", "Traditional Banana Fritters with Honey Processing"],
    imageUrl: "/shops/swaraj-round.png",
    rating: 4.9,
    tags: ["Cultural Heritage", "Specialty Kaapi", "Fast WiFi", "$$"],
    distance: "72.4 km",
    latitude: 10.5276,
    longitude: 76.2144,
    wifiScore: 4.6,
    powerOutletsScore: 4.2,
    noiseLevel: "moderate",
    priceLevel: 2
  },
  {
    slug: "punkunnam-bean-studio",
    name: "Sakthan Heritage Coffee Studio",
    city: "Thrissur (Punkunnam)",
    country: "India",
    address: "8/102, Shornur Road, Near Punkunnam Railway Station, Thrissur, Kerala 680002",
    openingHours: "8:30 AM – 9:00 PM",
    closingDays: "Closed Tuesdays",
    description: "An intimate neighborhood tasting room and coffee literature library. We feature weekly rotating guest roasters from across India and conduct weekend barista workshops for home enthusiasts.",
    specialties: ["Geisha Pour-Over Experience", "Flat White with A2 Whole Milk", "Cascara Tea Infusion", "Dark Chocolate Espresso Tart"],
    imageUrl: "/shops/punkunnam.png",
    rating: 4.8,
    tags: ["Tasting Room", "Library Cafe", "Quiet space", "$$$"],
    distance: "74.1 km",
    latitude: 10.5392,
    longitude: 76.2081,
    wifiScore: 4.5,
    powerOutletsScore: 4.8,
    noiseLevel: "quiet",
    priceLevel: 3
  },
  {
    slug: "vanchikulam-waterside-cafe",
    name: "Waterside Roasters — Vanchikulam",
    city: "Thrissur (Vanchikulam)",
    country: "India",
    address: "21/88, Vanchikulam Canal Road, Kuttipuzha Nagar, Thrissur, Kerala 680004",
    openingHours: "8:00 AM – 10:00 PM",
    closingDays: "Open All Days",
    description: "A peaceful waterfront cafe featuring outdoor wooden deck seating along the restored Vanchikulam canal. Perfect for sunset reading, creative writing, and enjoying slow-dripped cold brew coffee.",
    specialties: ["18-Hour Slow Drip Cold Brew", "Honey Processed Attappadi Arabica", "Caramelized Banana Walnut Bread", "Sunset Iced Mocha"],
    imageUrl: "/shops/vanchikulam.png",
    rating: 4.7,
    tags: ["Waterfront Deck", "Sunset Views", "Cozy chatter", "$$"],
    distance: "71.8 km",
    latitude: 10.5123,
    longitude: 76.2055,
    wifiScore: 4.0,
    powerOutletsScore: 3.8,
    noiseLevel: "moderate",
    priceLevel: 2
  },
  {
    slug: "demo-shop-central",
    name: "Demo Coffee Shop Central",
    city: "London",
    country: "United Kingdom",
    address: "71-72 Great Russell St, London",
    openingHours: "7:00 AM – 8:00 PM",
    closingDays: "Open All Days",
    description: "A classic London espresso bar serving fast, high-quality brews for commuters and local creatives.",
    specialties: ["Double Espresso", "Flat White", "Almond Croissant"],
    imageUrl: "https://images.unsplash.com/photo-1511081692775-05d0f180a065?q=80&w=900&auto=format&fit=crop",
    rating: 4.5,
    tags: ["Fast WiFi", "Work friendly", "$$"],
    distance: "Demo",
    latitude: 51.505,
    longitude: -0.09,
    wifiScore: 4.5,
    powerOutletsScore: 4.0,
    noiseLevel: "moderate",
    priceLevel: 2
  },
  {
    slug: "demo-shop-riverside",
    name: "Demo Coffee Shop Riverside",
    city: "Boston",
    country: "United States",
    address: "44 Gainsborough St, Boston",
    openingHours: "7:30 AM – 9:00 PM",
    closingDays: "Open All Days",
    description: "Wide windows, rustic concrete floors, and a gorgeous mahogany espresso bar right by the river.",
    specialties: ["Pour Over V60", "Iced Latte", "Cinnamon Bun"],
    imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop",
    rating: 4.6,
    tags: ["Riverside", "Cozy chatter", "$$$"],
    distance: "Demo",
    latitude: 51.515,
    longitude: -0.1,
    wifiScore: 4.2,
    powerOutletsScore: 4.5,
    noiseLevel: "moderate",
    priceLevel: 3
  }
];

export const liveThreads = [
  {
    id: "thread-origin-water",
    title: "Demo thread: water profiles and filter coffee",
    category: "Brewing",
    replies: 0,
    participants: 0,
    lastActive: "Demo"
  },
  {
    id: "thread-cafe-work",
    title: "Demo thread: quiet cafe workflow notes",
    category: "Travel",
    replies: 0,
    participants: 0,
    lastActive: "Demo"
  },
  {
    id: "thread-shop-owners",
    title: "Demo thread: community night planning",
    category: "Owners",
    replies: 0,
    participants: 0,
    lastActive: "Demo"
  }
];
