// ─── Forum Rich Mock Data ─────────────────────────────────────────────────────

export type PostFormat = "text" | "recipe" | "poll";
export type BadgeRole = "OP" | "Barista" | "Mod" | "Member";

// ─── Channels ────────────────────────────────────────────────────────────────
export interface Channel {
  id: string;
  icon: string;
  name: string;
  description: string;
  guideline: string;
  postCount: number;
}

export const defaultChannels: Channel[] = [
  { id: "ch-brewing", icon: "☕", name: "Brewing Methods", description: "Pour-overs, espresso, and everything in between.", guideline: "Share recipes with ratios. Avoid brand wars.", postCount: 142 },
  { id: "ch-origins", icon: "🌍", name: "Bean Origins", description: "Terroir, processing, and farm stories.", guideline: "Cite your source. Respect farmers.", postCount: 89 },
  { id: "ch-latte-art", icon: "🎨", name: "Latte Art", description: "Rosettas, tulips, swans, and your first attempts.", guideline: "All skill levels welcome. Be encouraging.", postCount: 213 },
  { id: "ch-gear", icon: "⚙️", name: "Gear & Kit", description: "Grinders, scales, machines, and accessories.", guideline: "No affiliate spam. Budget options are valid.", postCount: 67 },
  { id: "ch-cuppings", icon: "🫖", name: "Virtual Cuppings", description: "Join scheduled group cuppings and share tasting notes.", guideline: "Use SCA tasting sheets where possible.", postCount: 38 },
];

// ─── Brew Recipe ─────────────────────────────────────────────────────────────
export interface BrewRecipe {
  grindSize: string;
  waterTemp: string;
  brewTime: string;
  beanOrigin: string;
  dose: string;
  yield: string;
}

// ─── Poll ────────────────────────────────────────────────────────────────────
export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVote: string | null;
}

// ─── Comments ─────────────────────────────────────────────────────────────────
export interface Comment {
  id: string;
  author: string;
  avatar: string;
  role: BadgeRole;
  body: string;
  upvotes: number;
  userUpvoted: boolean;
  timestamp: string;
  replies: Comment[];
  collapsed: boolean;
}

// ─── Thread ───────────────────────────────────────────────────────────────────
export interface Thread {
  id: string;
  title: string;
  channel: string;
  channelId: string;
  author: string;
  avatar: string;
  role: BadgeRole;
  format: PostFormat;
  body?: string;
  recipe?: BrewRecipe;
  poll?: Poll;
  imageUrl?: string;
  upvotes: number;
  userUpvoted: boolean;
  replies: number;
  participants: number;
  lastActive: string;
  pinned: boolean;
  locked: boolean;
  flair?: string;
  reported: boolean;
  comments: Comment[];
}

// ─── Karma ───────────────────────────────────────────────────────────────────
export interface KarmaBadge {
  id: string;
  icon: string;
  label: string;
  earned: boolean;
}

export interface KarmaProfile {
  username: string;
  avatar: string;
  level: string;
  xp: number;
  xpNext: number;
  weeklyBeans: boolean[]; // 7 days
  badges: KarmaBadge[];
}

// ─── Events ───────────────────────────────────────────────────────────────────
export interface BrewEvent {
  id: string;
  title: string;
  host: string;
  description: string;
  startsAt: Date; // real Date for countdown
  isLive: boolean;
  rsvp: boolean;
  attendees: number;
  type: "cupping" | "ama" | "brew-along" | "workshop";
}

// ─── Mod Queue ────────────────────────────────────────────────────────────────
export interface ReportedItem {
  id: string;
  type: "post" | "comment";
  author: string;
  excerpt: string;
  reason: string;
  dismissed: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════════════════════════

const now = new Date();

export const mockThreads: Thread[] = [
  {
    id: "thread-flat-vs-cortado",
    title: "Flat White vs. Cortado — the definitive community verdict",
    channel: "Brewing Methods",
    channelId: "ch-brewing",
    author: "EspressoElara",
    avatar: "EE",
    role: "OP",
    format: "poll",
    body: "I've been pulling both all week. Let the community decide once and for all.",
    poll: {
      question: "Which drink do you reach for when you want concentrated milk coffee?",
      options: [
        { id: "fw", label: "Flat White ☁️", votes: 84 },
        { id: "co", label: "Cortado ✂️", votes: 67 },
        { id: "mac", label: "Macchiato 🎯", votes: 31 },
        { id: "both", label: "Depends on the day ☯️", votes: 112 },
      ],
      totalVotes: 294,
      userVote: null,
    },
    upvotes: 147,
    userUpvoted: false,
    replies: 43,
    participants: 31,
    lastActive: "2 hours ago",
    pinned: true,
    locked: false,
    reported: false,
    comments: [
      {
        id: "c1",
        author: "RoastyMcRoastface",
        avatar: "RM",
        role: "Barista",
        body: "Cortado. The 1:1 ratio is honest. No hiding behind extra milk.",
        upvotes: 38,
        userUpvoted: false,
        timestamp: "1h ago",
        collapsed: false,
        replies: [
          {
            id: "c1-1",
            author: "MilkSteamMiranda",
            avatar: "MM",
            role: "Member",
            body: "Hard disagree — the flat white's microfoam integration is the whole point. You're drinking texture, not just ratio.",
            upvotes: 22,
            userUpvoted: false,
            timestamp: "58m ago",
            collapsed: false,
            replies: [
              {
                id: "c1-1-1",
                author: "EspressoElara",
                avatar: "EE",
                role: "OP",
                body: "This is exactly the debate I wanted. You're both right for different reasons.",
                upvotes: 15,
                userUpvoted: false,
                timestamp: "45m ago",
                collapsed: false,
                replies: [],
              },
            ],
          },
          {
            id: "c1-2",
            author: "GroundsBaristaKai",
            avatar: "GK",
            role: "Barista",
            body: "At my bar we pull both as double ristrettos. The base matters more than the milk ratio debate.",
            upvotes: 19,
            userUpvoted: false,
            timestamp: "50m ago",
            collapsed: false,
            replies: [],
          },
        ],
      },
      {
        id: "c2",
        author: "ThirdWaveTheo",
        avatar: "TT",
        role: "Member",
        body: "Neither — give me a Gibraltar on ice and I'm done with this argument 😂",
        upvotes: 44,
        userUpvoted: false,
        timestamp: "45m ago",
        collapsed: false,
        replies: [
          {
            id: "c2-1",
            author: "OriginObsessedOllie",
            avatar: "OO",
            role: "Member",
            body: "A Gibraltar is just a cortado in a 4.5oz glass. Fight me.",
            upvotes: 29,
            userUpvoted: false,
            timestamp: "40m ago",
            collapsed: false,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: "thread-yirgacheffe-recipe",
    title: "My 3-year Yirgacheffe pour-over recipe — finally dialed in",
    channel: "Bean Origins",
    channelId: "ch-origins",
    author: "OriginObsessedOllie",
    avatar: "OO",
    role: "OP",
    format: "recipe",
    body: "Three years of chasing this cup. Here's what I've learned about this specific lot from Kochere.",
    recipe: {
      grindSize: "Medium-fine · EK43 at 9.2",
      waterTemp: "93 °C · low-mineral (50 ppm TDS)",
      brewTime: "3 min 20 sec · 4-pour bloom method",
      beanOrigin: "Ethiopia · Yirgacheffe · Kochere · Natural",
      dose: "22 g",
      yield: "360 mL",
    },
    imageUrl: "/coffee/typica.png",
    upvotes: 93,
    userUpvoted: false,
    replies: 18,
    participants: 14,
    lastActive: "5 hours ago",
    pinned: false,
    locked: false,
    reported: false,
    comments: [
      {
        id: "c3",
        author: "V60Valentina",
        avatar: "VV",
        role: "Member",
        body: "That TDS is lower than I usually target. Do you find it brings out more florals on the Yirgacheffe?",
        upvotes: 11,
        userUpvoted: false,
        timestamp: "4h ago",
        collapsed: false,
        replies: [
          {
            id: "c3-1",
            author: "OriginObsessedOllie",
            avatar: "OO",
            role: "OP",
            body: "Yes — 50 ppm is the sweet spot for Ethiopian naturals. Above 80 and the jasmine notes get muddy.",
            upvotes: 8,
            userUpvoted: false,
            timestamp: "3h 45m ago",
            collapsed: false,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: "thread-latte-art-tips",
    title: "Share your worst latte art — no judgment, only love",
    channel: "Latte Art",
    channelId: "ch-latte-art",
    author: "MilkSteamMiranda",
    avatar: "MM",
    role: "OP",
    format: "text",
    body: "We learn by failing. Post your disaster pours, your collapsed rosettas, your blobs that were supposed to be swans. We celebrate the attempt here.",
    upvotes: 218,
    userUpvoted: false,
    replies: 67,
    participants: 52,
    lastActive: "12 min ago",
    pinned: false,
    locked: false,
    reported: false,
    comments: [],
  },
];

export const mockKarma: KarmaProfile = {
  username: "You",
  avatar: "YO",
  level: "Cortado Connoisseur",
  xp: 1340,
  xpNext: 2000,
  weeklyBeans: [true, true, true, false, true, false, false],
  badges: [
    { id: "b1", icon: "🏆", label: "First Pour", earned: true },
    { id: "b2", icon: "🌟", label: "100 Upvotes", earned: true },
    { id: "b3", icon: "📖", label: "Recipe Sharer", earned: true },
    { id: "b4", icon: "☕", label: "Daily Brewer", earned: false },
    { id: "b5", icon: "🎨", label: "Latte Artist", earned: false },
    { id: "b6", icon: "🧑‍🏫", label: "Barista Mentor", earned: false },
  ],
};

const inFiveMin = new Date(now.getTime() + 5 * 60 * 1000);
const inTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
const inTomorrow = new Date(now.getTime() + 26 * 60 * 60 * 1000);

export const mockEvents: BrewEvent[] = [
  {
    id: "ev1",
    title: "Ethiopian Natural Cupping",
    host: "OriginObsessedOllie",
    description: "Brewing 4 naturals side-by-side. Bring your own or follow along.",
    startsAt: inFiveMin,
    isLive: false,
    rsvp: false,
    attendees: 23,
    type: "cupping",
  },
  {
    id: "ev2",
    title: "Latte Art AMA with Barista Kai",
    host: "GroundsBaristaKai",
    description: "Ask anything about milk texturing, free-pour technique, and etching.",
    startsAt: inTwoHours,
    isLive: false,
    rsvp: true,
    attendees: 87,
    type: "ama",
  },
  {
    id: "ev3",
    title: "Weekend Brew-Along: Aeropress World Recipe",
    host: "ThirdWaveTheo",
    description: "We brew the 2024 World Aeropress Championship recipe together.",
    startsAt: inTomorrow,
    isLive: false,
    rsvp: false,
    attendees: 41,
    type: "brew-along",
  },
];

export const mockReported: ReportedItem[] = [
  {
    id: "r1",
    type: "comment",
    author: "SpammerCoffee99",
    excerpt: "Check out my store for the best beans at lowest prices...",
    reason: "Spam / commercial promotion",
    dismissed: false,
  },
  {
    id: "r2",
    type: "post",
    author: "AnonymousBrewer",
    excerpt: "Anyone else think [Brand X] is complete garbage and their CEO is...",
    reason: "Uncivil / personal attack",
    dismissed: false,
  },
];

// Flair options for mod toolkit
export const flairOptions = ["🔥 Hot Take", "📌 Resource", "✅ Verified Recipe", "🚫 Off-Topic", "💬 Discussion", "🏆 Community Pick"];
