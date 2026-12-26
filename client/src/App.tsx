import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { MapViewer } from "@hatch/space-sdk/map";
import {
  Coffee, MapPin, Search, Heart, Star, Clock, Phone, Navigation, X, Plus,
  Users, CalendarDays, BookOpen, Trophy, MessageCircle, Sparkles, Moon, Sun,
  Type, LocateFixed, Share2, Flag, ThumbsUp, Stamp, Timer, ChevronDown,
  Send, BadgeCheck, CloudRain, Sunset, Laptop, HeartHandshake, Menu,
} from "lucide-react";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();
import { CoffeeScene } from "./CoffeeScene";
import mapFallback from "./assets/kerala-map-fallback.png";
import {
  DISTRICTS, VIBES, ML_WORDS, openStatus, parseHours, fmtTime,
  distanceKm, searchScore, directionsUrl, type Cafe,
} from "./helpers";

/* ---------- small pieces ---------- */

function MlWord({ ml, en, className = "" }: { ml: string; en: string; className?: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Malayalam word ${ml}, means ${en}. Activate to flip.`}
      title={`${ml} → ${en}`}
      onClick={() => setFlipped((f) => !f)}
      className={`mlflip pill px-3 py-1 align-middle ${flipped ? "flipped" : ""} ${className}`}
      style={{ background: "var(--surface2)", boxShadow: "var(--shadow-sm)", minHeight: "2rem" }}
    >
      <span className="mlflip-inner">
        <span className="mlflip-face ml font-bold" style={{ color: "var(--accent)" }}>{ml}</span>
        <span className="mlflip-face mlflip-back font-bold" style={{ color: "var(--accent2)" }}>{en}</span>
      </span>
    </button>
  );
}

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { el.classList.add("in"); io.disconnect(); }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Loader() {
  const [gone, setGone] = useState(false);
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setHide(true), reduced ? 150 : 1350);
    const t2 = setTimeout(() => setGone(true), reduced ? 250 : 1900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (gone) return null;
  return (
    <div aria-hidden="true" className="fixed inset-0 z-[90] grid place-items-center"
      style={{
        background: "radial-gradient(ellipse at 50% 40%, #fff3e0, #ffe3c2 70%)",
        opacity: hide ? 0 : 1, transform: hide ? "translateY(-4%) scale(1.02)" : "none",
        borderBottomLeftRadius: "48px", borderBottomRightRadius: "48px",
        transition: "opacity .55s cubic-bezier(.22,1,.36,1), transform .55s cubic-bezier(.22,1,.36,1)",
        pointerEvents: hide ? "none" : "auto",
      }}>
      <div className="text-center px-6">
        <div className="relative mx-auto w-28 h-28">
          <svg viewBox="0 0 100 100" className="w-full h-full" style={{ animation: "cupBob 1.6s ease-in-out infinite" }}>
            <path d="M18 38 h56 v14 a24 24 0 0 1 -24 24 h-8 a24 24 0 0 1 -24 -24 z" fill="#c96f2e" />
            <path d="M74 44 q16 2 13 13 q-3 10 -15 8" fill="none" stroke="#c96f2e" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="46" cy="38" rx="28" ry="6" fill="#5d2f12" />
            <ellipse cx="46" cy="86" rx="34" ry="6" fill="#e8c39a" />
          </svg>
          {[30, 46, 62].map((x, i) => (
            <span key={x} className="steam absolute rounded-full" style={{
              left: `${x}%`, top: "-6%", width: 8, height: 26,
              background: "linear-gradient(to top, rgba(201,111,46,0), rgba(201,111,46,.55))",
              animationDelay: `${i * 0.35}s`,
            }} />
          ))}
        </div>
        <p className="font-display text-4xl mt-2" style={{ color: "#3d2413" }}>Cozy Coffee</p>
        <p className="text-sm font-semibold mt-1" style={{ color: "#8a6a4f" }}>
          Brewing Kerala's cafe community… <span className="ml">കാപ്പി</span>
        </p>
        <div className="mx-auto mt-5 h-2.5 w-52 overflow-hidden pill" style={{ background: "#f3ddc2" }}>
          <div className="h-full pill" style={{
            background: "linear-gradient(90deg,#e8a33d,#c96f2e)", transformOrigin: "left",
            animation: "progressFill 1.25s cubic-bezier(.22,1,.36,1) forwards",
          }} />
        </div>
      </div>
    </div>
  );
}

const TILE_HUES = [
  ["#f7d9b0", "#c96f2e"], ["#dce8c8", "#5d7a35"], ["#f6cfc0", "#b5542c"],
  ["#e9dcf5", "#7a5aa0"], ["#cfe4ea", "#3d7285"], ["#f9e3ae", "#a97b12"],
];
function CafeImage({ cafe, className = "" }: { cafe: Cafe; className?: string }) {
  // Photos load by link from owned storage. Fallback chain, so a broken
  // image never shows: cafe's own photo -> universal default coffee photo
  // (also link-loaded) -> soft name tile.
  const { data } = useQuery({ queryKey: ["cafes"], queryFn: () => api.listCafes({}) });
  const defaultPhotoUrl = data?.defaultPhotoUrl ?? null;
  const [stage, setStage] = useState(0);
  useEffect(() => { setStage(0); }, [cafe.placeId, cafe.photoUrl, defaultPhotoUrl]);
  const own = cafe.photoUrl;
  const src = stage === 0 ? (own ?? defaultPhotoUrl) : stage === 1 ? defaultPhotoUrl : null;
  const isDefault = !!src && src !== own;
  if (src) {
    return (
      <span className={`relative block w-full h-full ${className}`}>
        <img src={src} loading="lazy"
          alt={isDefault
            ? `Coffee at a Kerala cafe — ${cafe.name}'s own photo is coming soon`
            : `${cafe.name} cafe in ${cafe.area}, ${cafe.district}, Kerala`}
          onError={() => setStage((v) => (v === 0 && own && defaultPhotoUrl && defaultPhotoUrl !== own ? 1 : 2))}
          className="object-cover w-full h-full" style={{ borderRadius: "24px" }} />
        {isDefault && (
          <span className="absolute bottom-2 right-2 pill px-2 py-0.5 text-[10px] font-extrabold soft"
            style={{ color: "var(--dim)" }}>own photo soon</span>
        )}
      </span>
    );
  }
  const [bg, fg] = TILE_HUES[[...cafe.name].reduce((a, c) => a + c.charCodeAt(0), 0) % TILE_HUES.length]!;
  return (
    <div className={`w-full h-full grid place-items-center text-center px-4 ${className}`}
      style={{ borderRadius: "24px", background: `radial-gradient(circle at 30% 20%, ${bg}, ${bg}dd 60%, ${fg}33)` }}
      role="img" aria-label={`${cafe.name} in ${cafe.area} — photo coming soon from the community`}>
      <div>
        <Coffee size={34} style={{ color: fg }} className="mx-auto floaty" />
        <p className="font-display text-lg leading-tight mt-2" style={{ color: "#3d2413" }}>{cafe.name}</p>
        <p className="text-xs font-bold" style={{ color: fg }}>{cafe.area} · {cafe.district}</p>
      </div>
    </div>
  );
}

function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(value) ? "#e8a33d" : "none"} style={{ color: "#e8a33d" }} />
      ))}
    </span>
  );
}

/* ---------- main app ---------- */

export function App() {
  const queryClient = useQueryClient();
  const cafesQ = useQuery({ queryKey: ["cafes"], queryFn: () => api.listCafes({}) });
  const commQ = useQuery({ queryKey: ["community"], queryFn: () => api.getCommunity({}) });
  const cafes = useMemo(() => cafesQ.data?.cafes ?? [], [cafesQ.data]);
  const comm = commQ.data;

  const [district, setDistrict] = useState("All Kerala");
  const [area, setArea] = useState("All areas");
  const [query, setQuery] = useState("");
  const [vibe, setVibe] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [budget, setBudget] = useState(0);
  const [sort, setSort] = useState<"best" | "rating" | "name" | "near">("best");
  const [visible, setVisible] = useState(24);
  const [selected, setSelected] = useState<Cafe | null>(null);
  const [myPos, setMyPos] = useState<{ lat: number; lng: number } | null>(null);
  const [notice, setNotice] = useState("");
  const [dark, setDark] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [mapSel, setMapSel] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.classList.toggle("large-text", largeText);
  }, [dark, largeText]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault(); searchRef.current?.focus();
        document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth" });
      }
      if (e.key === "Escape") { setSelected(null); setFeedbackOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Offline favorites cache (PWA-lite): keep saved ids on-device too.
  useEffect(() => {
    if (comm?.saved) try { localStorage.setItem("cozy-saved", JSON.stringify(comm.saved)); } catch { /* private mode */ }
  }, [comm?.saved]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["cafes"] });
    queryClient.invalidateQueries({ queryKey: ["community"] });
  };
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 4200); };

  const googleRefresh = useMutation({
    mutationFn: () => api.refreshCafesFromGoogle({ batchSize: 24 }),
    onSuccess: (d) => flash(d.message),
    onError: (e) => flash(String(e)),
  });

  const toggleFav = useMutation({
    mutationFn: (a: { placeId: string; kind: "saved" | "visited" }) => api.toggleFavorite(a),
    onSuccess: (_d, a) => { invalidate(); flash(a.kind === "saved" ? "Saved to your cozy list." : "Passport stamped!"); },
    onError: (e) => flash(String(e)),
  });

  const areas = useMemo(() => {
    const pool = district === "All Kerala" ? cafes : cafes.filter((c) => c.district === district);
    return ["All areas", ...[...new Set(pool.map((c) => c.area))].sort()];
  }, [cafes, district]);

  const filtered = useMemo(() => {
    let list = cafes.map((c) => ({ c, score: searchScore(c, query) })).filter((x) => x.score > 0);
    if (district !== "All Kerala") list = list.filter((x) => x.c.district === district);
    if (area !== "All areas") list = list.filter((x) => x.c.area === area);
    if (vibe) list = list.filter((x) => x.c.tags.includes(vibe));
    if (budget) list = list.filter((x) => x.c.priceLevel !== null && x.c.priceLevel <= budget);
    if (openOnly) list = list.filter((x) => ["open", "closing-soon"].includes(openStatus(x.c).state));
    if (savedOnly) list = list.filter((x) => comm?.saved.includes(x.c.placeId));
    const by = {
      best: (a: typeof list[number], b: typeof list[number]) =>
        b.score - a.score || (b.c.hasPhoto ? 1 : 0) - (a.c.hasPhoto ? 1 : 0) || (b.c.rating ?? 0) - (a.c.rating ?? 0),
      rating: (a: typeof list[number], b: typeof list[number]) => (b.c.rating ?? b.c.communityRating ?? 0) - (a.c.rating ?? a.c.communityRating ?? 0),
      name: (a: typeof list[number], b: typeof list[number]) => a.c.name.localeCompare(b.c.name),
      near: (a: typeof list[number], b: typeof list[number]) =>
        myPos ? distanceKm(myPos.lat, myPos.lng, a.c.lat, a.c.lng) - distanceKm(myPos.lat, myPos.lng, b.c.lat, b.c.lng) : 0,
    }[sort];
    return list.sort(by).map((x) => x.c);
  }, [cafes, query, district, area, vibe, budget, openOnly, savedOnly, sort, myPos, comm?.saved]);

  const districtCounts = useMemo(() => {
    const m = new Map<string, number>();
    cafes.forEach((c) => m.set(c.district, (m.get(c.district) ?? 0) + 1));
    return m;
  }, [cafes]);

  const trending = useMemo(() =>
    [...cafes].map((c) => ({ c, heat: c.saveCount * 2 + c.reviewCount * 3 }))
      .filter((x) => x.heat > 0).sort((a, b) => b.heat - a.heat).slice(0, 6),
  [cafes]);

  const wordOfDay = ML_WORDS[Math.floor(Date.now() / 86400000) % ML_WORDS.length]!;
  const photoCount = cafes.filter((c) => c.photoUrl).length;

  const nearMe = () => {
    if (!navigator.geolocation) { flash("Location isn't available on this device."); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { setMyPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setSort("near"); flash("Showing cafes nearest to you first."); },
      () => flash("Couldn't get your location — check permission and try again."),
      { timeout: 8000 },
    );
  };

  const pickDistrict = (d: string) => { setDistrict(d); setArea("All areas"); setVisible(24); };

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: "linear-gradient(180deg, var(--bg) 0%, var(--bg2) 55%, var(--bg) 100%)", color: "var(--text)" }}>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <Loader />

      {/* sticky pill nav */}
      <header className="sticky top-3 z-50 px-3 sm:px-6">
        <nav aria-label="Main" className="soft-lg mx-auto max-w-6xl flex items-center gap-2 px-4 py-2.5" style={{ borderRadius: "999px" }}>
          <a href="#top" className="flex items-center gap-2 font-display text-xl shrink-0">
            <span className="grid place-items-center w-9 h-9 pill text-white" style={{ background: "linear-gradient(135deg,#e8a33d,#c96f2e)" }}>
              <Coffee size={19} />
            </span>
            Cozy Coffee
          </a>
          <div className="hidden lg:flex items-center gap-1 mx-auto text-sm font-semibold" style={{ color: "var(--dim)" }}>
            {[["Cafes", "#cafes"], ["Map", "#map"], ["Collections", "#collections"], ["Community", "#community"], ["Meetups", "#meetups"], ["Brew Lab", "#brew"], ["FAQ", "#faq"]].map(([label, href]) => (
              <a key={href} href={href} className="pill px-3 py-2 hover:opacity-70 transition-opacity">{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-1.5 ml-auto lg:ml-0">
            <button type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDark(!dark)} className="btn btn-soft !px-3 !py-2">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button type="button" aria-label="Toggle larger text" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="btn btn-soft !px-3 !py-2">
              <Type size={17} />
            </button>
            <a href="#add-cafe" className="btn btn-primary hidden sm:inline-flex items-center gap-1.5 !py-2.5 text-sm"><Plus size={16} /> Add a cafe</a>
            <button type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="btn btn-soft !px-3 !py-2 lg:hidden">
              <Menu size={17} />
            </button>
          </div>
        </nav>
        {menuOpen && (
          <div className="soft-lg mx-auto max-w-6xl mt-2 p-3 flex flex-wrap gap-2 lg:hidden" style={{ borderRadius: "28px" }}>
            {[["Cafes", "#cafes"], ["Map", "#map"], ["Collections", "#collections"], ["Community", "#community"], ["Meetups", "#meetups"], ["Brew Lab", "#brew"], ["Add a cafe", "#add-cafe"], ["FAQ", "#faq"]].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="chip">{label}</a>
            ))}
          </div>
        )}
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 sm:px-6 pb-24">
        {/* HERO */}
        <section className="relative pt-8 sm:pt-12">
          <div aria-hidden="true" className="blob absolute -top-10 -left-24 w-72 h-72 opacity-50" style={{ background: "radial-gradient(circle at 35% 35%, #f7d9b0, transparent 70%)" }} />
          <div aria-hidden="true" className="blob absolute top-40 -right-24 w-80 h-80 opacity-50" style={{ background: "radial-gradient(circle at 35% 35%, #dce8c8, transparent 70%)", animationDelay: "-6s" }} />
          <div className="relative grid lg:grid-cols-2 gap-6 items-center">
            <div>
              <p className="inline-flex items-center gap-2 pill px-4 py-1.5 text-sm font-bold soft">
                <Sparkles size={15} style={{ color: "var(--accent)" }} />
                Kerala's cafe <MlWord ml="കൂട്ടായ്മ" en="Community" />
              </p>
              <h1 className="font-display text-5xl sm:text-6xl leading-[1.04] mt-5">
                Find your cozy corner for <span style={{ color: "var(--accent)" }}>coffee</span> in Kerala
              </h1>
              <p className="mt-4 text-lg" style={{ color: "var(--dim)" }}>
                Real cafes across <strong>Ernakulam</strong>, <strong>Thrissur</strong> and every Kerala district —
                with real photos, timings and directions, plus reviews, meetups and brew guides from the community.
                A little <MlWord ml="മഴ" en="Rain" />, a warm cup, good <MlWord ml="സൗഹൃദം" en="Friendship" />.
              </p>
              <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth" }); }}>
                <label className="sr-only" htmlFor="hero-search">Search cafes, areas or districts</label>
                <div className="relative flex-1">
                  <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--dim)" }} />
                  <input id="hero-search" ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                    placeholder='Try "kapi in Fort Kochi" or "Thrissur"  ( press / )'
                    className="input !pl-11 !py-3.5 text-base" />
                </div>
                <button type="submit" className="btn btn-primary shrink-0">Search</button>
              </form>
              {query && (
                <div className="mt-3 flex flex-wrap gap-2" role="listbox" aria-label="Search suggestions">
                  {filtered.slice(0, 5).map((c) => (
                    <button key={c.placeId} type="button" className="chip" onClick={() => setSelected(c)}>
                      <MapPin size={13} className="inline mr-1" />{c.name} · {c.area}
                    </button>
                  ))}
                  {!filtered.length && <span className="text-sm font-semibold" style={{ color: "var(--dim)" }}>No matches yet — try a district or area name.</span>}
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" className={`chip ${district === "Ernakulam" ? "chip-on" : ""}`} onClick={() => pickDistrict("Ernakulam")}>
                  Ernakulam · {districtCounts.get("Ernakulam") ?? 0} cafes
                </button>
                <button type="button" className={`chip ${district === "Thrissur" ? "chip-on" : ""}`} onClick={() => pickDistrict("Thrissur")}>
                  Thrissur · {districtCounts.get("Thrissur") ?? 0} cafes
                </button>
                <button type="button" className="chip" onClick={nearMe}><LocateFixed size={14} className="inline mr-1" />Near me</button>
                <button type="button" className={`chip ${openOnly ? "chip-on" : ""}`} aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}>
                  <Clock size={14} className="inline mr-1" />Open now
                </button>
              </div>
              <dl className="mt-8 grid grid-cols-3 max-w-md gap-3 text-center">
                {[[cafes.length || "…", "real cafes"], [districtCounts.size || "…", "districts"], [photoCount || "…", "real photos"]].map(([n, label]) => (
                  <div key={label as string} className="soft py-3 px-2">
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-2xl" style={{ color: "var(--accent)" }}>{n}</dd>
                    <dd className="text-xs font-bold" style={{ color: "var(--dim)" }}>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative h-[420px] sm:h-[520px]">
              <div aria-hidden="true" className="blob absolute inset-6 opacity-70" style={{ background: "radial-gradient(circle at 50% 38%, #ffe9c9, #f7d9b0 55%, transparent 78%)" }} />
              <CoffeeScene district={district} />
              <p className="absolute bottom-1 left-1/2 -translate-x-1/2 pill px-4 py-1.5 text-xs font-bold soft whitespace-nowrap">
                Drag to spin · orange = Ernakulam, green = Thrissur
              </p>
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <section aria-label="Districts covered" className="mt-10 overflow-hidden pill py-3 soft">
          <div className="marquee-track flex gap-8 whitespace-nowrap w-max font-display text-lg">
            {[...DISTRICTS, ...DISTRICTS].map((d, i) => (
              <span key={i} className="inline-flex items-center gap-8">
                <span>{d} <span className="text-sm font-sans font-bold" style={{ color: "var(--accent)" }}>{districtCounts.get(d) ?? 0}</span></span>
                <Coffee size={16} style={{ color: "var(--accent)" }} />
              </span>
            ))}
          </div>
        </section>

        {/* BENTO */}
        <section aria-label="Highlights" className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Reveal className="lg:col-span-2">
            <article className="soft-lg p-6 h-full" style={{ background: "linear-gradient(135deg,#c96f2e,#e8a33d)", color: "#fff8ee" }}>
              <h2 className="font-display text-3xl">Ernakulam &amp; Thrissur, deepest first</h2>
              <p className="mt-2 opacity-90">
                From Fort Kochi heritage cafes and Kakkanad work corners to Thrissur town favourites —
                {(districtCounts.get("Ernakulam") ?? 0) + (districtCounts.get("Thrissur") ?? 0)} real cafes across the two districts, and growing across Kerala.
              </p>
              <div className="mt-4 flex gap-2">
                <button type="button" className="btn !py-2 text-sm" style={{ background: "#fff8ee", color: "#a5541c" }}
                  onClick={() => { pickDistrict("Ernakulam"); document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth" }); }}>Explore Ernakulam</button>
                <button type="button" className="btn !py-2 text-sm" style={{ background: "rgba(255,248,238,.25)", color: "#fff8ee" }}
                  onClick={() => { pickDistrict("Thrissur"); document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth" }); }}>Explore Thrissur</button>
              </div>
            </article>
          </Reveal>
          <Reveal delay={80}>
            <article className="soft-lg p-6 h-full text-center">
              <p className="text-xs font-extrabold tracking-wide" style={{ color: "var(--dim)" }}>MALAYALAM WORD OF THE DAY</p>
              <div className="mt-3"><MlWord ml={wordOfDay.ml} en={wordOfDay.en} className="text-2xl !px-5 !py-2" /></div>
              <p className="mt-3 text-sm" style={{ color: "var(--dim)" }}>Hover or tap to flip — {wordOfDay.note}.</p>
            </article>
          </Reveal>
          <Reveal delay={160}>
            <article className="soft-lg p-6 h-full">
              <p className="flex items-center gap-2 font-display text-xl"><Stamp style={{ color: "var(--accent)" }} /> Cafe passport</p>
              <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
                {comm?.visited.length
                  ? `You've stamped ${comm.visited.length} cafe${comm.visited.length > 1 ? "s" : ""} across ${new Set(cafes.filter((c) => comm.visited.includes(c.placeId)).map((c) => c.district)).size} district(s). Keep sipping!`
                  : "Mark cafes as visited and collect a stamp for every district you sip in."}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {DISTRICTS.map((d) => {
                  const got = cafes.some((c) => c.district === d && comm?.visited.includes(c.placeId));
                  return <span key={d} className="pill px-2.5 py-1 text-[11px] font-bold"
                    style={got ? { background: "var(--accent2)", color: "#fff" } : { background: "var(--surface2)", color: "var(--dim)" }}>{d}</span>;
                })}
              </div>
            </article>
          </Reveal>
          <Reveal delay={80} className="lg:col-span-2">
            <article className="soft-lg p-6 h-full">
              <p className="flex items-center gap-2 font-display text-xl"><Sparkles style={{ color: "var(--accent)" }} /> Trending in the community</p>
              {trending.length ? (
                <ul className="mt-3 space-y-2">
                  {trending.map(({ c }) => (
                    <li key={c.placeId}>
                      <button type="button" onClick={() => setSelected(c)} className="w-full text-left pill px-4 py-2.5 flex justify-between gap-2 font-semibold text-sm" style={{ background: "var(--surface2)" }}>
                        <span>{c.name} · {c.area}</span>
                        <span style={{ color: "var(--accent)" }}>♥ {c.saveCount} · {c.reviewCount} reviews</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
                  Nothing trending yet — trending is counted only from real saves and reviews here.
                  Save a cafe you love and it could be the first cafe of the week.
                </p>
              )}
            </article>
          </Reveal>
          <Reveal delay={160} className="lg:col-span-2">
            <article className="soft-lg p-6 h-full" style={{ background: "linear-gradient(135deg,var(--surface2),var(--surface))" }}>
              <p className="flex items-center gap-2 font-display text-xl"><BookOpen style={{ color: "var(--accent2)" }} /> Brew Lab</p>
              <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
                South Indian filter, pour-over, French press and cold brew — guides, a ratio calculator and a brew timer, further down the page.
              </p>
              <a href="#brew" className="btn btn-soft inline-block mt-3 !py-2 text-sm">Open the Brew Lab</a>
            </article>
          </Reveal>
        </section>

        {/* DIRECTORY */}
        <section id="cafes" className="mt-16 scroll-mt-28" aria-labelledby="cafes-heading">
          <Reveal>
            <h2 id="cafes-heading" className="font-display text-4xl sm:text-5xl">
              Cafes in {district === "All Kerala" ? "Kerala" : district}
            </h2>
            <p className="mt-2 max-w-2xl" style={{ color: "var(--dim)" }}>
              {filtered.length} cafe{filtered.length === 1 ? "" : "s"} found
              {area !== "All areas" ? ` in ${area}` : ""}. Real listings with real photos where the community and cafes have shared them —
              no fake pictures, ever. Tap a card for timings, directions and reviews.
            </p>
          </Reveal>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by district">
            {["All Kerala", ...DISTRICTS].map((d) => (
              <button key={d} type="button" role="tab" aria-selected={district === d}
                className={`chip ${district === d ? "chip-on" : ""}`} onClick={() => pickDistrict(d)}>
                {d}{d !== "All Kerala" ? ` · ${districtCounts.get(d) ?? 0}` : ` · ${cafes.length}`}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="area-select">Area</label>
            <select id="area-select" className="input !w-auto !py-2.5 font-semibold" value={area} onChange={(e) => setArea(e.target.value)}>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
            <label className="sr-only" htmlFor="sort-select">Sort cafes</label>
            <select id="sort-select" className="input !w-auto !py-2.5 font-semibold" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="best">Best match</option>
              <option value="rating">Top rated</option>
              <option value="name">Name A–Z</option>
              <option value="near" disabled={!myPos}>Nearest first</option>
            </select>
            <button type="button" className="chip" onClick={nearMe}><LocateFixed size={14} className="inline mr-1" />Near me</button>
            <button type="button" aria-pressed={openOnly} className={`chip ${openOnly ? "chip-on" : ""}`} onClick={() => setOpenOnly(!openOnly)}>Open now</button>
            <button type="button" aria-pressed={savedOnly} className={`chip ${savedOnly ? "chip-on" : ""}`} onClick={() => setSavedOnly(!savedOnly)}>
              <Heart size={14} className="inline mr-1" />My saved ({comm?.saved.length ?? 0})
            </button>
            {[1, 2, 3].map((b) => (
              <button key={b} type="button" aria-pressed={budget === b} className={`chip ${budget === b ? "chip-on" : ""}`}
                onClick={() => setBudget(budget === b ? 0 : b)} aria-label={`Budget up to ${"₹".repeat(b)}`}>
                {"₹".repeat(b)}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2" aria-label="Filter by vibe, community tagged">
            <span className="text-xs font-extrabold self-center shrink-0" style={{ color: "var(--dim)" }}>VIBE (COMMUNITY-TAGGED)</span>
            {VIBES.map((v) => (
              <button key={v} type="button" aria-pressed={vibe === v} className={`chip ${vibe === v ? "chip-on" : ""}`}
                onClick={() => setVibe(vibe === v ? "" : v)}>{v}</button>
            ))}
          </div>

          {cafesQ.isPending ? (
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-label="Loading cafes">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-72" />)}
            </div>
          ) : cafesQ.isError ? (
            <div className="soft-lg mt-8 p-8 text-center">
              <p className="font-display text-2xl">The kettle didn't boil</p>
              <p className="mt-2" style={{ color: "var(--dim)" }}>Cafes couldn't load just now.</p>
              <button type="button" className="btn btn-primary mt-4" onClick={() => cafesQ.refetch()}>Try again</button>
            </div>
          ) : !filtered.length ? (
            <div className="soft-lg mt-8 p-8 text-center">
              <Coffee size={40} className="mx-auto floaty" style={{ color: "var(--accent)" }} />
              <p className="font-display text-2xl mt-3">No cafes match that yet</p>
              <p className="mt-2" style={{ color: "var(--dim)" }}>
                {vibe ? `No cafe is community-tagged “${vibe}” here yet — open a cafe and be the first to tag it.` : "Try another area, district or search word — Manglish works too (kapi, chaya)."}
              </p>
              <button type="button" className="btn btn-primary mt-4" onClick={() => { setQuery(""); setVibe(""); setOpenOnly(false); setSavedOnly(false); setBudget(0); pickDistrict("All Kerala"); }}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.slice(0, visible).map((cafe, i) => (
                  <CafeCard key={cafe.placeId} cafe={cafe} index={i}
                    saved={!!comm?.saved.includes(cafe.placeId)}
                    visited={!!comm?.visited.includes(cafe.placeId)}
                    distance={myPos && cafe.lat !== 0 ? distanceKm(myPos.lat, myPos.lng, cafe.lat, cafe.lng) : null}
                    onOpen={() => setSelected(cafe)}
                    onSave={() => toggleFav.mutate({ placeId: cafe.placeId, kind: "saved" })} />
                ))}
              </ul>
              {visible < filtered.length && (
                <div className="text-center mt-8">
                  <button type="button" className="btn btn-primary" onClick={() => setVisible(visible + 24)}>
                    Show more cafes ({filtered.length - visible} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* MAP */}
        <section id="map" className="mt-20 scroll-mt-28" aria-labelledby="map-heading">
          <Reveal>
            <h2 id="map-heading" className="font-display text-4xl sm:text-5xl">Kerala cafe map</h2>
            <p className="mt-2" style={{ color: "var(--dim)" }}>
              Pins for the cafes you're browsing{district !== "All Kerala" ? ` in ${district}` : " across Kerala"}. Tap a pin or a name to open the cafe.
            </p>
          </Reveal>
          <div className="soft-lg mt-6 p-3" style={{ borderRadius: "36px" }}>
            {mapFailed ? (
              <figure>
                <img src={mapFallback} alt="Map of Kerala with cafe locations around Ernakulam and Thrissur" className="w-full" style={{ borderRadius: "28px" }} width={900} height={600} />
                <figcaption className="text-xs mt-2 px-2">
                  <a href="https://www.facebook.com/maps/attribution_terms" target="_blank" rel="noopener">© OpenStreetMap contributors, Map Data Legal Notices</a>
                </figcaption>
              </figure>
            ) : (
              <MapViewer
                className="w-full h-[420px]"
                baseStyle={dark ? "dark" : "light"}
                places={filtered.filter((c) => c.lat !== 0).slice(0, 80).map((c) => ({ label: c.name, lat: c.lat, lng: c.lng }))}
                selectedIndex={mapSel}
                onSelectPlace={(idx) => {
                  setMapSel(idx);
                  if (idx !== null) {
                    const cafe = filtered.filter((c) => c.lat !== 0).slice(0, 80)[idx];
                    if (cafe) setSelected(cafe);
                  }
                }}
                onUnavailable={() => setMapFailed(true)}
              />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {filtered.slice(0, 20).map((c, i) => (
              <button key={c.placeId} type="button" className={`chip ${mapSel === i ? "chip-on" : ""}`}
                onClick={() => { setMapSel(i); setSelected(c); }}>
                {i + 1}. {c.name}
              </button>
            ))}
          </div>
        </section>

        {/* COLLECTIONS */}
        <Collections cafes={cafes} onOpen={setSelected} />

        {/* COMMUNITY */}
        <CommunitySection comm={comm} cafes={cafes} onOpenCafe={setSelected} flash={flash} invalidate={invalidate} />

        {/* MEETUPS */}
        <MeetupsSection comm={comm} cafes={cafes} flash={flash} invalidate={invalidate} />

        {/* BREW LAB */}
        <BrewLab />

        {/* ADD CAFE + LEADERBOARD */}
        <section id="add-cafe" className="mt-20 scroll-mt-28 grid lg:grid-cols-5 gap-5" aria-labelledby="add-heading">
          <Reveal className="lg:col-span-3">
            <AddCafe comm={comm} flash={flash} invalidate={invalidate} />
          </Reveal>
          <Reveal delay={100} className="lg:col-span-2">
            <article className="soft-lg p-6 h-full">
              <h2 className="font-display text-3xl flex items-center gap-2"><Trophy style={{ color: "var(--accent)" }} /> Top contributors</h2>
              {comm?.leaderboard.length ? (
                <ol className="mt-4 space-y-2">
                  {comm.leaderboard.map((row, i) => (
                    <li key={row.name} className="pill px-4 py-3 flex items-center gap-3" style={{ background: "var(--surface2)" }}>
                      <span className="font-display text-xl w-7 text-center" style={{ color: "var(--accent)" }}>{i + 1}</span>
                      <span className="flex-1 min-w-0">
                        <span className="font-bold block truncate">{row.name}</span>
                        <span className="text-xs" style={{ color: "var(--dim)" }}>{row.detail}</span>
                      </span>
                      <span className="font-display text-lg">{row.points} pts</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm" style={{ color: "var(--dim)" }}>
                  No contributors yet — the leaderboard is built only from real reviews, posts, meetups and cafe suggestions.
                  Write the first review and take the top spot.
                </p>
              )}
              <p className="mt-4 text-sm" style={{ color: "var(--dim)" }}>
                Points: review 10 · cafe suggestion 8 · meetup 15 · post 5. <MlWord ml="സ്നേഹം" en="Love" /> for everyone who shares.
              </p>
            </article>
          </Reveal>
        </section>

        {/* SEO / DISTRICT COPY + FAQ */}
        <section className="mt-20" aria-labelledby="kerala-heading">
          <Reveal>
            <h2 id="kerala-heading" className="font-display text-4xl sm:text-5xl">Cafe culture, from Kochi to Kasaragod</h2>
            <div className="mt-4 grid md:grid-cols-3 gap-4 text-[15px] leading-relaxed" style={{ color: "var(--dim)" }}>
              <p><strong style={{ color: "var(--text)" }}>Cafes in Ernakulam &amp; Kochi.</strong> Fort Kochi's heritage streets, Mattancherry's spice-scented lanes,
                Kakkanad's tech-park coffee stops and Edappally's neighbourhood bakeries — Ernakulam has our deepest coverage with {districtCounts.get("Ernakulam") ?? 0} real listings.</p>
              <p><strong style={{ color: "var(--text)" }}>Cafes in Thrissur.</strong> Around the Thekkinkadu Maidan, East Fort and Chalakudy,
                Thrissur's {districtCounts.get("Thrissur") ?? 0} listings mix old-school coffee houses with new specialty spots — perfect before a Pooram-season stroll.</p>
              <p><strong style={{ color: "var(--text)" }}>All of Kerala.</strong> Thiruvananthapuram, Kozhikode, Kottayam, Alappuzha, Palakkad, Kannur,
                Wayanad, Kollam, Malappuram, Idukki, Pathanamthitta and Kasaragod are here too, so your next <MlWord ml="കാപ്പി" en="Coffee" /> is never far.</p>
            </div>
          </Reveal>
        </section>

        <section id="faq" className="mt-16 scroll-mt-28" aria-labelledby="faq-heading">
          <Reveal><h2 id="faq-heading" className="font-display text-4xl">Questions, answered warmly</h2></Reveal>
          <div className="mt-6 space-y-3">
            {[
              ["Are these real cafes?", `Yes. Every listing comes from real place data researched on 26 Dec 2026, with the cafe's actual name, area and location. Ratings and timings are shown only where the source provides them — never invented.`],
              ["Why do some cafes show a coffee photo with “own photo soon”?", "We only use real photographs of the actual cafe. Until a cafe’s own verified photo arrives, you see our default coffee photo (marked “own photo soon”) instead of a fake or stock picture pretending to be that cafe. Photos load by link and are refreshed daily from Google, so when a cafe updates its picture, Cozy Coffee picks it up."],
              ["How do I find cafes open right now in Ernakulam or Thrissur?", "Pick the district, then tap “Open now”. Open/closing-soon status is calculated from each cafe's real listed timings in IST. Cafes without listed timings are excluded rather than guessed."],
              ["Can I add a cafe that's missing?", "Yes — use “Add a cafe”. We check for duplicates instantly, and your suggestion goes to a moderation queue shown on this page until it's approved into the directory."],
              ["What is the cafe passport?", "Mark cafes as visited from their detail view and collect a stamp for each Kerala district you sip in — all fourteen, from Thiruvananthapuram to Kasaragod."],
              ["Is Cozy Coffee free?", "Completely. It's a community project: browse, save, review, meet up and brew better coffee at home, free forever."],
            ].map(([q, a]) => (
              <details key={q} className="soft group px-6 py-4" style={{ borderRadius: "28px" }}>
                <summary className="font-bold cursor-pointer flex items-center justify-between gap-3 list-none">
                  {q}<ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" style={{ color: "var(--accent)" }} />
                </summary>
                <p className="mt-2 text-[15px]" style={{ color: "var(--dim)" }}>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="px-4 sm:px-6 pb-10">
        <div className="soft-lg mx-auto max-w-6xl p-8" style={{ borderRadius: "40px", background: "linear-gradient(150deg,#3d2413,#5d3a1a)", color: "#f7e8d2" }}>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <p className="font-display text-3xl flex items-center gap-2"><Coffee style={{ color: "#e8a33d" }} /> Cozy Coffee</p>
              <p className="mt-3 opacity-80 max-w-sm">
                A Kerala-wide cafe community — real cafes, real photos, real people.
                Deepest in Ernakulam and Thrissur, warm everywhere. <span className="ml">വീട്</span> is wherever the coffee is kind.
              </p>
              <p className="mt-4 text-sm opacity-70">{cafes.length} cafes · {districtCounts.size} districts · {photoCount} real photos, loaded by link · refreshed daily from Google{cafesQ.data?.lastGoogleRefreshAt ? ` · last checked ${new Date(cafesQ.data.lastGoogleRefreshAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : ""}</p>
              <button type="button" disabled={googleRefresh.isPending}
                onClick={() => googleRefresh.mutate()}
                aria-label="Refresh cafe photos and info from Google now"
                className="btn mt-4 !py-2 text-sm inline-flex items-center gap-1.5"
                style={{ background: "#f7e8d2", color: "#3d2413" }}>
                <Sparkles size={15} /> {googleRefresh.isPending ? "Starting Google refresh…" : "Refresh photos & info from Google"}
              </button>
            </div>
            <nav aria-label="Districts">
              <p className="font-bold mb-3" style={{ color: "#e8a33d" }}>Districts</p>
              <ul className="space-y-1.5 text-sm opacity-85">
                {DISTRICTS.slice(0, 7).map((d) => (
                  <li key={d}><button type="button" className="hover:opacity-70" onClick={() => { pickDistrict(d); document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth" }); }}>Cafes in {d}</button></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Explore">
              <p className="font-bold mb-3" style={{ color: "#e8a33d" }}>Explore</p>
              <ul className="space-y-1.5 text-sm opacity-85">
                {[["All cafes", "#cafes"], ["Kerala map", "#map"], ["Collections", "#collections"], ["Community feed", "#community"], ["Meetups", "#meetups"], ["Brew Lab", "#brew"], ["Add a cafe", "#add-cafe"], ["FAQ", "#faq"]].map(([label, href]) => (
                  <li key={href}><a className="hover:opacity-70" href={href}>{label}</a></li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="mt-8 text-xs opacity-60">
            Cafe data researched Dec 2026 and refreshed daily from Google. Photos are real cafe photos loaded by link from each cafe’s source page — tap a cafe to view its photo source.
            Spotted something wrong? Use the feedback button — we fix listings with community help.
          </p>
        </div>
      </footer>

      {/* floating feedback + notice */}
      <button type="button" onClick={() => setFeedbackOpen(true)} aria-label="Send tester feedback"
        className="btn btn-primary fixed right-4 z-50 inline-flex items-center gap-2 shadow-xl bottom-safe-offset-4">
        <MessageCircle size={17} /> <span className="hidden sm:inline">Feedback</span>
      </button>
      {notice && (
        <div role="status" className="fixed left-1/2 -translate-x-1/2 z-[80] pill px-5 py-3 font-bold text-sm soft-lg bottom-safe-offset-20 max-w-[92vw] text-center">
          {notice}
        </div>
      )}
      {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)} flash={flash} />}
      {selected && (
        <DetailModal cafe={selected} comm={comm} flash={flash} invalidate={invalidate}
          onClose={() => setSelected(null)}
          onToggleFav={(kind) => toggleFav.mutate({ placeId: selected.placeId, kind })} />
      )}
    </div>
  );
}

/* ---------- cafe card ---------- */

function CafeCard({ cafe, index, saved, visited, distance, onOpen, onSave }: {
  cafe: Cafe; index: number; saved: boolean; visited: boolean; distance: number | null;
  onOpen: () => void; onSave: () => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const status = openStatus(cafe);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
  };
  return (
    <li ref={ref} className="tilt soft-lg overflow-hidden" style={{ borderRadius: "32px" }}
      onMouseMove={onMove} onMouseLeave={() => { if (ref.current) ref.current.style.transform = ""; }}>
      <Reveal delay={(index % 3) * 70}>
        <div className="relative h-44 m-2.5 mb-0">
          <CafeImage cafe={cafe} />
          <button type="button" onClick={onSave} aria-label={saved ? `Remove ${cafe.name} from saved` : `Save ${cafe.name}`}
            aria-pressed={saved}
            className="absolute top-3 right-3 w-10 h-10 grid place-items-center pill soft transition-transform hover:scale-110">
            <Heart size={18} fill={saved ? "#c96f2e" : "none"} style={{ color: "#c96f2e" }} />
          </button>
          {visited && (
            <span className="absolute top-3 left-3 pill px-3 py-1 text-xs font-extrabold text-white inline-flex items-center gap-1" style={{ background: "var(--accent2)" }}>
              <Stamp size={12} /> Visited
            </span>
          )}
          <span className="absolute bottom-3 left-3 pill px-3 py-1 text-xs font-extrabold soft"
            style={{ color: status.state === "open" ? "#5d7a35" : status.state === "closing-soon" ? "#b5542c" : "var(--dim)" }}>
            {status.label}
          </span>
        </div>
        <div className="p-5 pt-4">
          <button type="button" onClick={onOpen} className="text-left w-full" aria-label={`Open details for ${cafe.name}`}>
            <h3 className="font-display text-[22px] leading-tight">{cafe.name}</h3>
            <p className="text-sm mt-1 flex items-center gap-1" style={{ color: "var(--dim)" }}>
              <MapPin size={14} /> {cafe.area} · {cafe.district}
              {distance !== null && <span className="font-bold" style={{ color: "var(--accent)" }}>· {distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`} away</span>}
            </p>
          </button>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {cafe.rating ? (
              <span className="inline-flex items-center gap-1.5 font-bold"><Stars value={cafe.rating} /> {cafe.rating.toFixed(1)}
                {cafe.ratingCount ? <span className="font-semibold" style={{ color: "var(--dim)" }}>({cafe.ratingCount})</span> : null}</span>
            ) : cafe.communityRating ? (
              <span className="inline-flex items-center gap-1.5 font-bold"><Stars value={cafe.communityRating} /> {cafe.communityRating}
                <span className="font-semibold" style={{ color: "var(--dim)" }}>community</span></span>
            ) : (
              <span className="font-semibold" style={{ color: "var(--dim)" }}>Be the first to review</span>
            )}
            {cafe.priceLevel ? <span className="pill px-2.5 py-0.5 text-xs font-extrabold" style={{ background: "var(--surface2)", color: "var(--accent)" }}>{"₹".repeat(cafe.priceLevel)}</span> : null}
            {cafe.reviewCount > 0 && <span className="text-xs font-bold" style={{ color: "var(--dim)" }}>{cafe.reviewCount} community review{cafe.reviewCount > 1 ? "s" : ""}</span>}
          </div>
          {cafe.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {cafe.tags.slice(0, 3).map((t) => (
                <span key={t} className="pill px-2.5 py-0.5 text-[11px] font-bold" style={{ background: "#eef3e2", color: "#5d7a35" }}>{t}</span>
              ))}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={onOpen} className="btn btn-primary flex-1 !py-2.5 text-sm">View cafe</button>
            <a href={directionsUrl(cafe)} target="_blank" rel="noopener" aria-label={`Directions to ${cafe.name}`}
              className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5"><Navigation size={15} /> Directions</a>
          </div>
        </div>
      </Reveal>
    </li>
  );
}

/* ---------- collections ---------- */

function Collections({ cafes, onOpen }: { cafes: Cafe[]; onOpen: (c: Cafe) => void }) {
  const rated = [...cafes].filter((c) => (c.rating ?? 0) >= 4.3).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  const coastal = cafes.filter((c) => c.photoUrl && (["Fort Kochi", "Mattancherry", "Alappuzha", "Kollam", "Kannur", "Kozhikode"].includes(c.area) || ["Alappuzha", "Kollam"].includes(c.district)));
  const work = cafes.filter((c) => c.tags.includes("Work-friendly") || c.tags.includes("Wi-Fi"));
  const rainy = cafes.filter((c) => c.photoUrl && (c.tags.includes("Rainy-day cozy") || (c.rating ?? 0) >= 4.5));
  const cols = [
    { icon: <CloudRain size={20} />, title: "Rainy-day corners", desc: "Highly rated, photo-verified cozy spots for monsoon afternoons.", list: rainy.slice(0, 8) },
    { icon: <Sunset size={20} />, title: "Sunset & sea breeze", desc: "Real-photo cafes in coastal areas — Fort Kochi, Alappuzha, Kollam and friends.", list: coastal.slice(0, 8) },
    { icon: <Laptop size={20} />, title: "Work-friendly", desc: "Only cafes the community has tagged work-friendly or Wi-Fi. Tag more to grow this.", list: work.slice(0, 8) },
    { icon: <HeartHandshake size={20} />, title: "First-date favourites", desc: "The highest-rated cafes in Kerala (4.3★ and above from real ratings).", list: rated.slice(0, 8) },
  ];
  return (
    <section id="collections" className="mt-20 scroll-mt-28" aria-labelledby="collections-heading">
      <Reveal>
        <h2 id="collections-heading" className="font-display text-4xl sm:text-5xl">Collections for every mood</h2>
        <p className="mt-2" style={{ color: "var(--dim)" }}>Curated from real ratings, real photos and community tags — the criteria are printed on every collection.</p>
      </Reveal>
      <div className="mt-6 grid md:grid-cols-2 gap-5">
        {cols.map((col, i) => (
          <Reveal key={col.title} delay={i * 70}>
            <article className="soft-lg p-6 h-full">
              <h3 className="font-display text-2xl flex items-center gap-2"><span style={{ color: "var(--accent)" }}>{col.icon}</span>{col.title}</h3>
              <p className="text-sm mt-1" style={{ color: "var(--dim)" }}>{col.desc}</p>
              {col.list.length ? (
                <ul className="mt-4 space-y-2">
                  {col.list.map((c) => (
                    <li key={c.placeId}>
                      <button type="button" onClick={() => onOpen(c)} className="w-full flex items-center gap-3 pill p-2 pr-4 text-left transition-transform hover:scale-[1.015]" style={{ background: "var(--surface2)" }}>
                        <span className="w-14 h-11 shrink-0 overflow-hidden" style={{ borderRadius: "999px" }}><CafeImage cafe={c} /></span>
                        <span className="flex-1 min-w-0">
                          <span className="font-bold block truncate">{c.name}</span>
                          <span className="text-xs" style={{ color: "var(--dim)" }}>{c.area} · {c.district}{c.rating ? ` · ${c.rating.toFixed(1)}★` : ""}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm font-semibold" style={{ color: "var(--dim)" }}>
                  Empty for now — this collection fills only from real community tags. Open a cafe and tag it to start it.
                </p>
              )}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- community feed ---------- */

type Comm = ReturnType<typeof useQuery> extends never ? never : import("./helpers").Community | undefined;

function CommunitySection({ comm, cafes, onOpenCafe, flash, invalidate }: {
  comm: Comm; cafes: Cafe[]; onOpenCafe: (c: Cafe) => void; flash: (m: string) => void; invalidate: () => void;
}) {
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [district, setDistrict] = useState("Ernakulam");
  const post = useMutation({
    mutationFn: () => api.addPost({ author, title, text, district }),
    onSuccess: (d) => { flash(d.message); setTitle(""); setText(""); invalidate(); },
    onError: (e) => flash(String(e)),
  });
  const like = useMutation({ mutationFn: (id: number) => api.likePost({ id }), onSuccess: invalidate });
  const vote = useMutation({
    mutationFn: (a: { id: number; action: "helpful" | "report" }) => api.voteReview(a),
    onSuccess: (d) => { flash(d.message); invalidate(); },
  });
  const cafeName = (placeId: string) => cafes.find((c) => c.placeId === placeId);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !text.trim()) { const setPostError = flash; setPostError("Add your name, a title and a few words first."); return; }
    post.mutate();
  };
  return (
    <section id="community" className="mt-20 scroll-mt-28" aria-labelledby="community-heading">
      <Reveal>
        <h2 id="community-heading" className="font-display text-4xl sm:text-5xl">The community table</h2>
        <p className="mt-2" style={{ color: "var(--dim)" }}>Real posts and reviews from real people — nothing here is made up. Pull up a chair.</p>
      </Reveal>
      <div className="mt-6 grid lg:grid-cols-5 gap-5">
        <Reveal className="lg:col-span-2">
          <form onSubmit={submit} className="soft-lg p-6 space-y-3" aria-label="Write a community post">
            <h3 className="font-display text-2xl">Start a conversation</h3>
            <label className="block"><span className="text-sm font-bold">Your name</span>
              <input className="input mt-1" {...FIELDS.addPost.author} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="e.g. Anjali from Kochi" /></label>
            <label className="block"><span className="text-sm font-bold">Title</span>
              <input className="input mt-1" {...FIELDS.addPost.title} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Best filter coffee near MG Road?" /></label>
            <label className="block"><span className="text-sm font-bold">District</span>
              <select className="input mt-1" value={district} onChange={(e) => setDistrict(e.target.value)}>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select></label>
            <label className="block"><span className="text-sm font-bold">Your post</span>
              <textarea className="input mt-1" rows={4} {...FIELDS.addPost.text} value={text} onChange={(e) => setText(e.target.value)}
                placeholder="Share a find, ask for recommendations, plan a cafe hop…" /></label>
            <button type="submit" disabled={post.isPending} className="btn btn-primary w-full inline-flex justify-center items-center gap-2">
              <Send size={16} /> {post.isPending ? "Posting…" : "Post to the community"}
            </button>
          </form>
        </Reveal>
        <div className="lg:col-span-3 space-y-4">
          {!comm?.posts.length && !comm?.reviews.length ? (
            <div className="soft-lg p-8 text-center">
              <Users size={38} className="mx-auto floaty" style={{ color: "var(--accent)" }} />
              <p className="font-display text-2xl mt-3">The table is set, the first chair is yours</p>
              <p className="mt-2" style={{ color: "var(--dim)" }}>No posts or reviews yet. Ask for a recommendation, share your favourite cafe, or review the last place you sipped at.</p>
            </div>
          ) : null}
          {comm?.posts.map((p) => (
            <article key={`p${p.id}`} className="soft-lg p-6">
              <p className="text-xs font-extrabold" style={{ color: "var(--accent)" }}>{p.district.toUpperCase()} · {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
              <h3 className="font-display text-2xl mt-1">{p.title}</h3>
              <p className="mt-2" style={{ color: "var(--dim)" }}>{p.text}</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="font-bold text-sm">— {p.author}</span>
                <button type="button" onClick={() => like.mutate(p.id)} aria-label={`Like post ${p.title}`} className="chip !py-1.5">
                  <Heart size={14} className="inline mr-1" style={{ color: "var(--accent)" }} />{p.likes}
                </button>
              </div>
            </article>
          ))}
          {comm?.reviews.slice(0, 8).map((r) => {
            const cafe = cafeName(r.placeId);
            return (
              <article key={`r${r.id}`} className="soft-lg p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars value={r.rating} />
                  {cafe && <button type="button" className="font-display text-xl hover:opacity-70" onClick={() => onOpenCafe(cafe)}>{cafe.name}</button>}
                  <span className="text-xs font-bold" style={{ color: "var(--dim)" }}>{cafe ? `${cafe.area}, ${cafe.district}` : ""}</span>
                </div>
                <p className="mt-2" style={{ color: "var(--dim)" }}>{r.text}</p>
                {r.photoUrl && <img src={r.photoUrl} alt={`Community photo from a review of ${cafe?.name ?? "a cafe"}`} loading="lazy" className="mt-3 max-h-56 w-full object-cover" style={{ borderRadius: "24px" }} />}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm mr-1">— {r.author}</span>
                  <button type="button" className="chip !py-1.5" onClick={() => vote.mutate({ id: r.id, action: "helpful" })} aria-label="Mark review helpful">
                    <ThumbsUp size={13} className="inline mr-1" />Helpful ({r.helpful})
                  </button>
                  <button type="button" className="chip !py-1.5" onClick={() => vote.mutate({ id: r.id, action: "report" })} aria-label="Report review">
                    <Flag size={13} className="inline mr-1" />{r.reported ? "Reported" : "Report"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- meetups ---------- */

function MeetupsSection({ comm, cafes, flash, invalidate }: {
  comm: Comm; cafes: Cafe[]; flash: (m: string) => void; invalidate: () => void;
}) {
  const [title, setTitle] = useState("");
  const [host, setHost] = useState("");
  const [cafeId, setCafeId] = useState("");
  const [dateText, setDateText] = useState("");
  const [note, setNote] = useState("");
  const [rsvpNames, setRsvpNames] = useState<Record<number, string>>({});
  const create = useMutation({
    mutationFn: () => {
      const cafe = cafes.find((c) => c.placeId === cafeId);
      return api.addMeetup({ title, host, placeId: cafeId, cafeName: cafe?.name ?? "", district: cafe?.district ?? "", dateText, note });
    },
    onSuccess: (d) => { flash(d.message); setTitle(""); setNote(""); setDateText(""); invalidate(); },
    onError: (e) => flash(String(e)),
  });
  const rsvp = useMutation({
    mutationFn: (a: { meetupId: number; name: string }) => api.rsvpMeetup(a),
    onSuccess: (d) => { flash(d.message); invalidate(); },
    onError: (e) => flash(String(e)),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !host.trim() || !dateText.trim()) { const setMeetupError = flash; setMeetupError("Add a title, your name and when you're meeting."); return; }
    create.mutate();
  };
  const featured = cafes.filter((c) => ["Ernakulam", "Thrissur"].includes(c.district)).slice(0, 120);
  return (
    <section id="meetups" className="mt-20 scroll-mt-28" aria-labelledby="meetups-heading">
      <Reveal>
        <h2 id="meetups-heading" className="font-display text-4xl sm:text-5xl">Meetups &amp; coffee walks</h2>
        <p className="mt-2" style={{ color: "var(--dim)" }}>Ernakulam and Thrissur first, Kerala always. Host a table, join a walk, make a friend.</p>
      </Reveal>
      <div className="mt-6 grid lg:grid-cols-5 gap-5">
        <Reveal className="lg:col-span-2">
          <form onSubmit={submit} className="soft-lg p-6 space-y-3" aria-label="Create a meetup">
            <h3 className="font-display text-2xl flex items-center gap-2"><CalendarDays style={{ color: "var(--accent)" }} /> Host a meetup</h3>
            <label className="block"><span className="text-sm font-bold">Title</span>
              <input className="input mt-1" {...FIELDS.addMeetup.title} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sunday filter-coffee walk" /></label>
            <label className="block"><span className="text-sm font-bold">Your name (host)</span>
              <input className="input mt-1" {...FIELDS.addMeetup.host} value={host} onChange={(e) => setHost(e.target.value)} placeholder="Your name" /></label>
            <label className="block"><span className="text-sm font-bold">Cafe (Ernakulam &amp; Thrissur listed first)</span>
              <select className="input mt-1" value={cafeId} onChange={(e) => setCafeId(e.target.value)} aria-label="Choose a cafe for the meetup">
                <option value="">Decide together later</option>
                {featured.map((c) => <option key={c.placeId} value={c.placeId}>{c.name} — {c.area}, {c.district}</option>)}
                {cafes.filter((c) => !["Ernakulam", "Thrissur"].includes(c.district)).slice(0, 80).map((c) => (
                  <option key={c.placeId} value={c.placeId}>{c.name} — {c.area}, {c.district}</option>
                ))}
              </select></label>
            <label className="block"><span className="text-sm font-bold">When</span>
              <input className="input mt-1" {...FIELDS.addMeetup.dateText} value={dateText} onChange={(e) => setDateText(e.target.value)} placeholder="Sat 4 Jan, 9 AM" /></label>
            <label className="block"><span className="text-sm font-bold">Note</span>
              <textarea className="input mt-1" rows={3} {...FIELDS.addMeetup.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Meet at the entrance, bring a book to swap…" /></label>
            <button type="submit" disabled={create.isPending} className="btn btn-primary w-full">{create.isPending ? "Creating…" : "Create meetup"}</button>
          </form>
        </Reveal>
        <div className="lg:col-span-3 space-y-4">
          {!comm?.meetups.length && (
            <div className="soft-lg p-8 text-center">
              <CalendarDays size={38} className="mx-auto floaty" style={{ color: "var(--accent)" }} />
              <p className="font-display text-2xl mt-3">No meetups yet — host the first one</p>
              <p className="mt-2" style={{ color: "var(--dim)" }}>A Fort Kochi coffee walk? A Thrissur book-and-brew morning? Put it on the board and let people RSVP.</p>
            </div>
          )}
          {comm?.meetups.map((m) => (
            <article key={m.id} className="soft-lg p-6">
              <p className="text-xs font-extrabold" style={{ color: "var(--accent)" }}>{m.dateText.toUpperCase()}{m.district ? ` · ${m.district.toUpperCase()}` : ""}</p>
              <h3 className="font-display text-2xl mt-1">{m.title}</h3>
              <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>
                Hosted by <strong>{m.host}</strong>{m.cafeName ? <> at <strong>{m.cafeName}</strong></> : null}
              </p>
              {m.note && <p className="mt-2" style={{ color: "var(--dim)" }}>{m.note}</p>}
              <p className="mt-3 text-sm font-bold">
                {m.rsvps.length ? `Going (${m.rsvps.length}): ${m.rsvps.join(", ")}` : "No RSVPs yet — be the first."}
              </p>
              <form className="mt-3 flex gap-2" onSubmit={(e) => {
                e.preventDefault();
                const name = (rsvpNames[m.id] ?? "").trim();
                if (!name) { flash("Add your name to RSVP."); return; }
                rsvp.mutate({ meetupId: m.id, name });
              }}>
                <label className="sr-only" htmlFor={`rsvp-${m.id}`}>Your name to RSVP for {m.title}</label>
                <input id={`rsvp-${m.id}`} className="input !py-2.5" placeholder="Your name"
                  {...FIELDS.rsvpMeetup.name} value={rsvpNames[m.id] ?? ""} onChange={(e) => setRsvpNames({ ...rsvpNames, [m.id]: e.target.value })} />
                <button type="submit" className="btn btn-primary shrink-0 !py-2.5">RSVP</button>
              </form>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- brew lab ---------- */

const BREWS = [
  { name: "South Indian filter", ratio: 10, time: 240, temp: "90–96°C", steps: ["Add 2 tbsp fine-ground coffee to the top chamber, press the plunger disc gently.", "Pour hot water in a slow circle, cover, and let it drip 3–4 minutes.", "Mix the strong decoction with hot frothed milk and a little sugar.", "Pour back and forth between tumbler and davara for that frothy top."] },
  { name: "Pour-over (V60)", ratio: 15, time: 180, temp: "92–96°C", steps: ["Rinse the paper filter, add medium-fine grounds, make a small well.", "Bloom with twice the coffee's weight in water for 30–45 seconds.", "Pour in slow spirals in 3–4 pulses, keeping the bed level.", "Total brew 2:30–3:30. Swirl, rest a minute, sip."] },
  { name: "French press", ratio: 12, time: 240, temp: "93°C", steps: ["Coarse grounds in the press, pour all the water, stir gently.", "Steep 4 minutes with the lid on, plunger up.", "Break the crust, skim, then press slowly — stop before the sludge.", "Decant fully so it doesn't over-extract."] },
  { name: "Cold brew", ratio: 8, time: 0, temp: "Room temp / fridge", steps: ["Coarse grounds + cold water in a jar, stir to wet everything.", "Steep 12–18 hours (fridge for a cleaner cup).", "Strain through cloth or paper, twice if needed.", "Serve over ice, dilute 1:1 with water or milk to taste."] },
  { name: "Moka pot", ratio: 10, time: 300, temp: "Stovetop, low", steps: ["Fill the base with hot water to just below the valve.", "Fill the basket level with fine-medium grounds — don't tamp.", "Low heat, lid open; remove when it starts to gurgle pale.", "Cool the base under a tap to stop extraction."] },
];

function BrewLab() {
  const [brew, setBrew] = useState(0);
  const [coffeeG, setCoffeeG] = useState(20);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const b = BREWS[brew]!;
  useEffect(() => {
    if (!running || secondsLeft === null) return;
    if (secondsLeft <= 0) { setRunning(false); return; }
    const t = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [running, secondsLeft]);
  const mm = Math.floor((secondsLeft ?? b.time) / 60), ss = (secondsLeft ?? b.time) % 60;
  return (
    <section id="brew" className="mt-20 scroll-mt-28" aria-labelledby="brew-heading">
      <Reveal>
        <h2 id="brew-heading" className="font-display text-4xl sm:text-5xl">Brew Lab</h2>
        <p className="mt-2" style={{ color: "var(--dim)" }}>A small coffee encyclopedia for home brewers — guides, a ratio calculator and a timer. <MlWord ml="രുചി" en="Taste" /> starts here.</p>
      </Reveal>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Brew methods">
        {BREWS.map((x, i) => (
          <button key={x.name} type="button" role="tab" aria-selected={brew === i}
            className={`chip ${brew === i ? "chip-on" : ""}`}
            onClick={() => { setBrew(i); setSecondsLeft(null); setRunning(false); }}>{x.name}</button>
        ))}
      </div>
      <div className="mt-4 grid lg:grid-cols-5 gap-5">
        <Reveal className="lg:col-span-3">
          <article className="soft-lg p-6 h-full">
            <h3 className="font-display text-3xl">{b.name}</h3>
            <p className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
              <span className="pill px-3 py-1" style={{ background: "var(--surface2)" }}>Ratio 1:{b.ratio}</span>
              <span className="pill px-3 py-1" style={{ background: "var(--surface2)" }}>Water {b.temp}</span>
              <span className="pill px-3 py-1" style={{ background: "var(--surface2)" }}>{b.time ? `About ${Math.round(b.time / 60)} min` : "12–18 hours"}</span>
            </p>
            <ol className="mt-5 space-y-3">
              {b.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid place-items-center w-8 h-8 pill shrink-0 font-display text-white" style={{ background: "linear-gradient(135deg,#e8a33d,#c96f2e)" }}>{i + 1}</span>
                  <span className="pt-1" style={{ color: "var(--dim)" }}>{s}</span>
                </li>
              ))}
            </ol>
          </article>
        </Reveal>
        <Reveal delay={100} className="lg:col-span-2">
          <div className="space-y-5">
            <article className="soft-lg p-6">
              <h3 className="font-display text-2xl">Ratio calculator</h3>
              <label className="block mt-4">
                <span className="text-sm font-bold">Coffee: {coffeeG} g</span>
                <input type="range" min={8} max={60} value={coffeeG} aria-label="Coffee amount in grams"
                  onChange={(e) => setCoffeeG(Number(e.target.value))} className="w-full mt-2 accent-[#c96f2e]" />
              </label>
              <p className="mt-3 text-lg">Use <strong style={{ color: "var(--accent)" }}>{coffeeG * b.ratio} ml</strong> of water
                <span className="text-sm block" style={{ color: "var(--dim)" }}>for {b.name} at 1:{b.ratio} — about {Math.max(1, Math.round((coffeeG * b.ratio) / 180))} cup(s).</span></p>
            </article>
            <article className="soft-lg p-6 text-center">
              <h3 className="font-display text-2xl flex items-center justify-center gap-2"><Timer style={{ color: "var(--accent)" }} /> Brew timer</h3>
              <p className="font-display text-6xl my-4" aria-live="polite">
                {b.time ? `${mm}:${String(ss).padStart(2, "0")}` : "12h+"}
              </p>
              {b.time > 0 && (
                <div className="flex justify-center gap-2">
                  <button type="button" className="btn btn-primary !py-2.5"
                    onClick={() => { if (secondsLeft === null || secondsLeft <= 0) setSecondsLeft(b.time); setRunning(!running); }}>
                    {running ? "Pause" : secondsLeft !== null && secondsLeft > 0 && secondsLeft < b.time ? "Resume" : "Start timer"}
                  </button>
                  <button type="button" className="btn btn-soft !py-2.5" onClick={() => { setRunning(false); setSecondsLeft(null); }}>Reset</button>
                </div>
              )}
              {secondsLeft === 0 && <p className="mt-3 font-bold" style={{ color: "var(--accent2)" }}>Done — pour and enjoy!</p>}
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- add a cafe ---------- */

function AddCafe({ comm, flash, invalidate }: { comm: Comm; flash: (m: string) => void; invalidate: () => void }) {
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Ernakulam");
  const [area, setArea] = useState("");
  const [note, setNote] = useState("");
  const [author, setAuthor] = useState("");
  const suggest = useMutation({
    mutationFn: () => api.suggestCafe({ name, district, area, note, author }),
    onSuccess: (d) => { flash(d.message); if (d.ok) { setName(""); setArea(""); setNote(""); } invalidate(); },
    onError: (e) => flash(String(e)),
  });
  const moderate = useMutation({
    mutationFn: (a: { id: number; decision: "approved" | "rejected" }) => api.moderateSuggestion(a),
    onSuccess: (d) => { flash(d.message); invalidate(); },
  });
  const pending = comm?.suggestions.filter((s) => s.status === "pending") ?? [];
  return (
    <article className="soft-lg p-6 h-full">
      <h2 id="add-heading" className="font-display text-3xl">Add a missing cafe</h2>
      <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
        Know a gem we haven't listed? We check duplicates instantly; suggestions wait in the moderation queue below until approved.
      </p>
      <form className="mt-4 grid sm:grid-cols-2 gap-3" aria-label="Suggest a cafe"
        onSubmit={(e) => { e.preventDefault(); if (!name.trim()) { const setNameError = flash; setNameError("Add the cafe name first."); return; } suggest.mutate(); }}>
        <label className="block"><span className="text-sm font-bold">Cafe name *</span>
          <input className="input mt-1" {...FIELDS.suggestCafe.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Palm Tree Cafe" /></label>
        <label className="block"><span className="text-sm font-bold">District</span>
          <select className="input mt-1" value={district} onChange={(e) => setDistrict(e.target.value)}>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </select></label>
        <label className="block"><span className="text-sm font-bold">Area / town</span>
          <input className="input mt-1" {...FIELDS.suggestCafe.area} value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Panampilly Nagar" /></label>
        <label className="block"><span className="text-sm font-bold">Your name</span>
          <input className="input mt-1" {...FIELDS.suggestCafe.author} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="For the leaderboard" /></label>
        <label className="block sm:col-span-2"><span className="text-sm font-bold">Why do you love it? (landmark, must-try…)</span>
          <textarea className="input mt-1" rows={2} {...FIELDS.suggestCafe.note} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="Near the boat jetty; try the banana cake with filter coffee." /></label>
        <button type="submit" disabled={suggest.isPending} className="btn btn-primary sm:col-span-2">
          {suggest.isPending ? "Checking…" : "Suggest this cafe"}
        </button>
      </form>
      <h3 className="font-display text-xl mt-6">Moderation queue ({pending.length})</h3>
      {pending.length ? (
        <ul className="mt-3 space-y-2">
          {pending.map((s) => (
            <li key={s.id} className="pill px-4 py-3 flex flex-wrap items-center gap-2" style={{ background: "var(--surface2)", borderRadius: "24px" }}>
              <span className="flex-1 min-w-[180px]">
                <strong>{s.name}</strong> <span style={{ color: "var(--dim)" }}>· {s.area ? `${s.area}, ` : ""}{s.district}{s.author ? ` · by ${s.author}` : ""}</span>
                {s.note && <span className="block text-sm" style={{ color: "var(--dim)" }}>{s.note}</span>}
              </span>
              <button type="button" className="btn !py-1.5 !px-4 text-sm text-white" style={{ background: "var(--accent2)" }}
                onClick={() => moderate.mutate({ id: s.id, decision: "approved" })} aria-label={`Approve ${s.name}`}>Approve</button>
              <button type="button" className="btn btn-soft !py-1.5 !px-4 text-sm"
                onClick={() => moderate.mutate({ id: s.id, decision: "rejected" })} aria-label={`Reject ${s.name}`}>Reject</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>Queue is clear. Approved cafes join the directory as community listings.</p>
      )}
    </article>
  );
}

/* ---------- feedback ---------- */

function FeedbackModal({ onClose, flash }: { onClose: () => void; flash: (m: string) => void }) {
  const [kind, setKind] = useState("Suggestion");
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const send = useMutation({
    mutationFn: () => api.submitFeedback({ kind, text, author, placeId: "" }),
    onSuccess: (d) => { flash(d.message); onClose(); },
    onError: (e) => flash(String(e)),
  });
  return (
    <div className="fixed inset-0 z-[85] grid place-items-end sm:place-items-center p-3" role="dialog" aria-modal="true" aria-label="Tester feedback"
      style={{ background: "rgba(61,36,19,.45)", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <form className="soft-lg w-full max-w-md p-6 space-y-3" style={{ borderRadius: "36px" }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); if (!text.trim()) { const setTextError = flash; setTextError("Write a few words first."); return; } send.mutate(); }}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">Tester feedback</h2>
          <button type="button" onClick={onClose} aria-label="Close feedback" className="btn btn-soft !px-3 !py-2"><X size={16} /></button>
        </div>
        <label className="block"><span className="text-sm font-bold">What kind?</span>
          <select className="input mt-1" value={kind} onChange={(e) => setKind(e.target.value)}>
            {["Suggestion", "Broken photo", "Wrong location", "Wrong timings", "Cafe closed", "Bug", "Love it"].map((k) => <option key={k}>{k}</option>)}
          </select></label>
        <label className="block"><span className="text-sm font-bold">Your feedback</span>
          <textarea className="input mt-1" rows={4} {...FIELDS.submitFeedback.text} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Tell us what you saw — cafe name helps a lot." /></label>
        <label className="block"><span className="text-sm font-bold">Your name (optional)</span>
          <input className="input mt-1" {...FIELDS.submitFeedback.author} value={author} onChange={(e) => setAuthor(e.target.value)} /></label>
        <button type="submit" disabled={send.isPending} className="btn btn-primary w-full">{send.isPending ? "Sending…" : "Send feedback"}</button>
      </form>
    </div>
  );
}

/* ---------- cafe detail ---------- */

function DetailModal({ cafe, comm, flash, invalidate, onClose, onToggleFav }: {
  cafe: Cafe; comm: Comm; flash: (m: string) => void; invalidate: () => void;
  onClose: () => void; onToggleFav: (kind: "saved" | "visited") => void;
}) {
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<{ base64: string; mime: string; name: string } | null>(null);
  const status = openStatus(cafe);
  const hours = parseHours(cafe.hoursJson);
  const saved = !!comm?.saved.includes(cafe.placeId);
  const visited = !!comm?.visited.includes(cafe.placeId);
  const reviews = comm?.reviews.filter((r) => r.placeId === cafe.placeId) ?? [];

  const review = useMutation({
    mutationFn: () => api.addReview({
      placeId: cafe.placeId, author, rating, text,
      photoBase64: photo?.base64, photoMime: photo?.mime,
    }),
    onSuccess: (d) => { flash(d.message); setText(""); setPhoto(null); invalidate(); },
    onError: (e) => flash(String(e)),
  });
  const tag = useMutation({
    mutationFn: (t: string) => api.addTag({ placeId: cafe.placeId, tag: t, author }),
    onSuccess: (d) => { flash(d.message); invalidate(); },
  });
  const report = useMutation({
    mutationFn: (kind: string) => api.submitFeedback({ kind, placeId: cafe.placeId, text: `${kind} reported for ${cafe.name} (${cafe.area}, ${cafe.district})`, author }),
    onSuccess: (d) => flash(d.message),
  });

  const shareText = `${cafe.name} — cozy cafe in ${cafe.area}, ${cafe.district}, Kerala.${cafe.rating ? ` Rated ${cafe.rating.toFixed(1)}★.` : ""} Found on Cozy Coffee, Kerala's cafe community.`;
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: cafe.name, text: shareText }); return; }
      await navigator.clipboard.writeText(shareText);
      flash("Share card text copied — paste it anywhere.");
    } catch { /* user cancelled */ }
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { flash("Please choose an image file."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setPhoto({ base64: result.split(",")[1] ?? "", mime: file.type, name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const dayOrder = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  return (
    <div className="fixed inset-0 z-[85] overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`Details for ${cafe.name}`}
      style={{ background: "rgba(61,36,19,.5)", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <article className="soft-lg mx-auto max-w-2xl my-4 overflow-hidden" style={{ borderRadius: "40px" }} onClick={(e) => e.stopPropagation()}>
        <div className="relative h-64 sm:h-80 m-3 mb-0">
          <CafeImage cafe={cafe} />
          <button type="button" onClick={onClose} aria-label="Close cafe details"
            className="absolute top-3 right-3 w-10 h-10 grid place-items-center pill soft"><X size={18} /></button>
          <span className="absolute bottom-3 left-3 pill px-3 py-1 text-xs font-extrabold soft"
            style={{ color: status.state === "open" ? "#5d7a35" : status.state === "closing-soon" ? "#b5542c" : "var(--dim)" }}>
            {status.label}
          </span>
        </div>
        <div className="p-6 sm:p-8 pt-5">
          <h2 className="font-display text-4xl leading-tight">{cafe.name}</h2>
          <p className="mt-2 flex items-start gap-1.5" style={{ color: "var(--dim)" }}>
            <MapPin size={17} className="mt-0.5 shrink-0" />
            <span>{[cafe.street, cafe.locality, cafe.district, "Kerala"].filter(Boolean).join(", ")}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {cafe.rating ? (
              <span className="inline-flex items-center gap-1.5 font-bold"><Stars value={cafe.rating} size={17} /> {cafe.rating.toFixed(1)}
                {cafe.ratingCount ? <span style={{ color: "var(--dim)" }}>({cafe.ratingCount} ratings)</span> : null}</span>
            ) : <span className="font-semibold" style={{ color: "var(--dim)" }}>No source rating yet</span>}
            {cafe.communityRating && <span className="pill px-3 py-1 text-xs font-extrabold" style={{ background: "#eef3e2", color: "#5d7a35" }}>Community {cafe.communityRating}★ · {cafe.reviewCount} review{cafe.reviewCount > 1 ? "s" : ""}</span>}
            {cafe.priceLevel ? <span className="pill px-3 py-1 text-xs font-extrabold" style={{ background: "var(--surface2)", color: "var(--accent)" }}>{"₹".repeat(cafe.priceLevel)} price level</span> : null}
            <span className="pill px-3 py-1 text-xs font-bold inline-flex items-center gap-1" style={{ background: "var(--surface2)", color: "var(--dim)" }}>
              <BadgeCheck size={13} /> {cafe.source === "community" ? "Community listing" : "Verified"} {cafe.verifiedAt}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <a href={directionsUrl(cafe)} target="_blank" rel="noopener" className="btn btn-primary !py-2.5 text-sm inline-flex items-center gap-1.5">
              <Navigation size={15} /> Directions
            </a>
            {cafe.phone && (
              <a href={`tel:${cafe.phone}`} className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5"><Phone size={15} /> Call</a>
            )}
            {cafe.photoSourceUrl && (
              <a href={cafe.photoSourceUrl} target="_blank" rel="noopener" className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5"
                aria-label={`View ${cafe.name} photo at its source`}>
                <Sparkles size={15} /> Photo source
              </a>
            )}
            <button type="button" aria-pressed={saved} onClick={() => onToggleFav("saved")} className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5">
              <Heart size={15} fill={saved ? "#c96f2e" : "none"} style={{ color: "#c96f2e" }} /> {saved ? "Saved" : "Save"}
            </button>
            <button type="button" aria-pressed={visited} onClick={() => onToggleFav("visited")} className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5">
              <Stamp size={15} style={{ color: "var(--accent2)" }} /> {visited ? "Visited ✓" : "Mark visited"}
            </button>
            <button type="button" onClick={share} className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5"><Share2 size={15} /> Share card</button>
            <a className="btn btn-soft !py-2.5 text-sm inline-flex items-center gap-1.5" target="_blank" rel="noopener"
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} aria-label={`Share ${cafe.name} on WhatsApp`}>
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>

          {hours.length > 0 && (
            <div className="mt-6 soft p-5" style={{ borderRadius: "28px" }}>
              <h3 className="font-display text-xl flex items-center gap-2"><Clock size={18} style={{ color: "var(--accent)" }} /> Timings</h3>
              <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                {dayOrder.map((day) => {
                  const slots = hours.filter((h) => h.day_of_week === day);
                  return (
                    <li key={day} className="flex justify-between gap-3">
                      <span className="font-bold capitalize">{day.toLowerCase()}</span>
                      <span style={{ color: "var(--dim)" }}>
                        {slots.length ? slots.map((s) => `${fmtTime(s.open_time)} – ${s.close_time ? fmtTime(s.close_time) : "late"}`).join(", ") : "Not listed"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-6">
            <h3 className="font-display text-xl">Vibe tags <span className="text-sm font-sans font-semibold" style={{ color: "var(--dim)" }}>(community-tagged — tap to add yours)</span></h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {VIBES.map((v) => {
                const on = cafe.tags.includes(v);
                return (
                  <button key={v} type="button" aria-pressed={on} disabled={on}
                    className={`chip ${on ? "chip-on" : ""}`} onClick={() => tag.mutate(v)}>
                    {on ? "✓ " : "+ "}{v}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <h3 className="font-display text-2xl">Community reviews ({reviews.length})</h3>
            {reviews.length ? (
              <ul className="mt-4 space-y-3">
                {reviews.map((r) => (
                  <li key={r.id} className="soft p-5" style={{ borderRadius: "28px" }}>
                    <div className="flex items-center gap-2"><Stars value={r.rating} /><strong className="text-sm">{r.author}</strong>
                      <span className="text-xs" style={{ color: "var(--dim)" }}>{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></div>
                    <p className="mt-2" style={{ color: "var(--dim)" }}>{r.text}</p>
                    {r.photoUrl && <img src={r.photoUrl} alt={`Photo from ${r.author}'s review of ${cafe.name}`} loading="lazy" className="mt-3 max-h-52 w-full object-cover" style={{ borderRadius: "20px" }} />}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2" style={{ color: "var(--dim)" }}>No reviews yet — yours could help the next coffee lover choose.</p>
            )}
            <form className="mt-5 soft p-5 space-y-3" style={{ borderRadius: "28px" }} aria-label={`Write a review for ${cafe.name}`}
              onSubmit={(e) => {
                e.preventDefault();
                if (!author.trim() || !text.trim()) { const setReviewError = flash; setReviewError("Add your name and a few words for your review."); return; }
                review.mutate();
              }}>
              <h4 className="font-display text-xl">Write a review</h4>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? "s" : ""}`}
                    onClick={() => setRating(i)} className="p-1 transition-transform hover:scale-125">
                    <Star size={26} fill={i <= rating ? "#e8a33d" : "none"} style={{ color: "#e8a33d" }} />
                  </button>
                ))}
              </div>
              <label className="block"><span className="text-sm font-bold">Your name</span>
                <input className="input mt-1" {...FIELDS.addReview.author} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Your name" /></label>
              <label className="block"><span className="text-sm font-bold">Your review</span>
                <textarea className="input mt-1" rows={3} {...FIELDS.addReview.text} value={text} onChange={(e) => setText(e.target.value)}
                  placeholder="The filter coffee, the corner seat, the playlist…" /></label>
              <label className="block">
                <span className="text-sm font-bold">Add a real photo (optional)</span>
                <input type="file" accept="image/*" className="input mt-1" aria-label="Upload a photo with your review"
                  onChange={(e) => onPhoto(e.target.files?.[0])} />
                {photo && <span className="text-xs font-bold" style={{ color: "var(--accent2)" }}>Attached: {photo.name}</span>}
              </label>
              <button type="submit" disabled={review.isPending} className="btn btn-primary w-full">
                {review.isPending ? "Posting…" : "Post review"}
              </button>
            </form>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="chip !py-1.5" onClick={() => report.mutate("Wrong info")}><Flag size={13} className="inline mr-1" />Report wrong info</button>
            <button type="button" className="chip !py-1.5" onClick={() => report.mutate("Cafe closed")}><Flag size={13} className="inline mr-1" />This cafe is closed</button>
            <button type="button" className="chip !py-1.5" onClick={() => report.mutate("Broken photo")}><Flag size={13} className="inline mr-1" />Broken photo</button>
          </div>
        </div>
      </article>
    </div>
  );
}
