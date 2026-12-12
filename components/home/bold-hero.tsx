"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

// ─── Floating sphere coffee colours ────────────────────────────────────────
const SPHERES = [
  { cls: "sp-1", style: { width:"18%", aspectRatio:"1", left:"18%",  top:"12%"  }, grad:"radial-gradient(circle at 35% 30%, #D8A15D, #5A3825 60%, #221713)" },
  { cls: "sp-2", style: { width:"14%", aspectRatio:"1", right:"22%", top:"18%"  }, grad:"radial-gradient(circle at 35% 30%, #f7e1b4, #D8A15D 60%, #a06828)" },
  { cls: "sp-3", style: { width:"22%", aspectRatio:"1", right:"8%",  top:"38%"  }, grad:"radial-gradient(circle at 35% 30%, #c4a882, #5A3825 60%, #2e1c10)" },
  { cls: "sp-4", style: { width:"12%", aspectRatio:"1", left:"30%",  bottom:"26%"}, grad:"radial-gradient(circle at 35% 30%, #f0e6d6, #D8A15D 60%, #8E3B46)" },
  { cls: "sp-5", style: { width:"16%", aspectRatio:"1", left:"12%",  bottom:"12%"}, grad:"radial-gradient(circle at 35% 30%, #e8a0a8, #8E3B46 60%, #4a1520)" },
  { cls: "sp-6", style: { width:"12%", aspectRatio:"1", left:"42%",  top:"30%"  }, grad:"radial-gradient(circle at 35% 30%, #b8d4b8, #6F8068 60%, #3a5038)" },
  { cls: "sp-7", style: { width:"13%", aspectRatio:"1", right:"33%", bottom:"18%"}, grad:"radial-gradient(circle at 35% 30%, #f7e8d0, #c4a882 60%, #6b4e2a)" },
];

export function BoldHero({ shopCount }: { shopCount: number }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const bigImageRef = useRef<HTMLDivElement>(null);
  const inlineImgRef = useRef<HTMLSpanElement>(null);
  const ideaPillRef = useRef<HTMLSpanElement>(null);
  const sphereRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tryPillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | null = null;

    async function init() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        // ── Initial hidden states ──────────────────────────────────────────
        gsap.set(".cozy-word > span", { y: "105%" });
        gsap.set([inlineImgRef.current, ideaPillRef.current], { scale: 0 });
        gsap.set(".cozy-col-left > *, .cozy-col-right > *", { opacity: 0, y: 30 });
        gsap.set(bigImageRef.current, { opacity: 0, y: 40, scale: 0.95 });
        gsap.set(tryPillRef.current, { opacity: 0, y: -20 });
        gsap.set(".cozy-sphere", { scale: 0, opacity: 0 });
        gsap.set(".cozy-feat-card, .cozy-cta-inner", { opacity: 0 });

        // ── Intro timeline ─────────────────────────────────────────────────
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .to(".cozy-line-1 .cozy-word > span", { y: "0%", duration: 0.9, stagger: 0.1 }, 0.3)
          .to(".cozy-line-2 .cozy-word > span", { y: "0%", duration: 0.9 }, 0.55)
          .to(inlineImgRef.current, { scale: 1, duration: 0.9, ease: "back.out(1.6)" }, 0.5)
          .to(ideaPillRef.current, { scale: 1, duration: 0.9, ease: "back.out(1.6)" }, 0.7)
          .to(".cozy-line-3 .cozy-word > span", { y: "0%", duration: 0.9, stagger: 0.1 }, 0.75)
          .to(bigImageRef.current, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: "back.out(1.3)" }, 1.0)
          .to(".cozy-sphere", { scale: 1, opacity: 1, duration: 0.8, stagger: 0.05, ease: "back.out(1.6)" }, 1.2)
          .to(tryPillRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "back.out(1.6)" }, 1.4)
          .to(".cozy-col-left > *", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, 1.3)
          .to(".cozy-col-right > *", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, 1.4);

        // ── Continuous float animations ────────────────────────────────────
        if (inlineImgRef.current) {
          gsap.to(inlineImgRef.current, { y: "+=6", rotation: 2, duration: 2.8, delay: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
        }
        if (ideaPillRef.current) {
          gsap.to(ideaPillRef.current, { y: "+=5", rotation: -1.5, duration: 3.2, delay: 2.0, ease: "sine.inOut", yoyo: true, repeat: -1 });
        }
        sphereRefs.current.forEach((sp, i) => {
          if (!sp) return;
          gsap.to(sp, {
            y: `+=${5 + (i % 3) * 3}`,
            x: `+=${(i % 2 === 0 ? 1 : -1) * 4}`,
            rotation: `+=${i % 2 === 0 ? 3 : -3}`,
            duration: 3.5 + (i % 3) * 0.5,
            delay: 2 + i * 0.1,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });

        // ── Inline img hover ───────────────────────────────────────────────
        const inlineEl = inlineImgRef.current;
        if (inlineEl) {
          inlineEl.addEventListener("mouseenter", () => gsap.to(inlineEl, { scale: 1.08, rotation: 4, duration: 0.4, ease: "back.out(1.6)" }));
          inlineEl.addEventListener("mouseleave", () => gsap.to(inlineEl, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" }));
        }
        const pillEl = ideaPillRef.current;
        if (pillEl) {
          pillEl.addEventListener("mouseenter", () => {
            gsap.to(pillEl, { scale: 1.06, rotation: -3, duration: 0.4, ease: "back.out(1.6)" });
            const leaf = pillEl.querySelector(".cozy-leaf");
            if (leaf) gsap.to(leaf, { rotation: 360, duration: 0.8, ease: "power2.inOut" });
          });
          pillEl.addEventListener("mouseleave", () => gsap.to(pillEl, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" }));
        }

        // ── Mouse parallax on big image ────────────────────────────────────
        let mx = 0, my = 0, tx = 0, ty = 0;
        const bigEl = bigImageRef.current;
        if (bigEl) {
          bigEl.addEventListener("mousemove", (e) => {
            const r = bigEl.getBoundingClientRect();
            mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            my = ((e.clientY - r.top) / r.height - 0.5) * 2;
          });
          bigEl.addEventListener("mouseleave", () => { mx = 0; my = 0; });
        }
        let rafId: number;
        function parallaxTick() {
          tx += (mx - tx) * 0.06;
          ty += (my - ty) * 0.06;
          sphereRefs.current.forEach((sp, i) => {
            if (!sp) return;
            const depth = 8 + (i % 3) * 4;
            sp.style.translate = `${tx * depth}px ${ty * depth}px`;
          });
          rafId = requestAnimationFrame(parallaxTick);
        }
        parallaxTick();

        // ── Scroll: big image scale + sphere drift ─────────────────────────
        ScrollTrigger.create({
          trigger: ".cozy-below",
          start: "top 80%",
          end: "bottom top",
          scrub: 0.8,
          onUpdate(self) {
            const p = self.progress;
            gsap.set(bigImageRef.current, { scale: 1 + 0.04 * p, rotation: 1 * p });
            sphereRefs.current.forEach((sp, i) => {
              if (!sp) return;
              const dir = i % 2 === 0 ? 1 : -1;
              gsap.set(sp, { y: dir * 20 * p, rotation: dir * 8 * p });
            });
          },
        });

        // ── Headline scroll parallax ───────────────────────────────────────
        ScrollTrigger.create({
          trigger: ".cozy-hero-section",
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
          onUpdate(self) {
            gsap.set(".cozy-headline", { y: -50 * self.progress, opacity: 1 - self.progress * 0.4 });
          },
        });

        // ── Feature cards reveal ───────────────────────────────────────────
        gsap.from(".cozy-eyebrow, .cozy-feat-head h2, .cozy-feat-head p", {
          opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: "power3.out",
          scrollTrigger: { trigger: ".cozy-feat-head", start: "top 80%" },
        });
        gsap.to(".cozy-feat-card", {
          opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "power3.out",
          scrollTrigger: { trigger: ".cozy-features-grid", start: "top 75%" },
        });
        gsap.from(".cozy-feat-card", {
          y: 60, scale: 0.96, duration: 1, stagger: 0.12, ease: "back.out(1.3)",
          scrollTrigger: { trigger: ".cozy-features-grid", start: "top 75%" },
        });

        document.querySelectorAll(".cozy-feat-card").forEach((card) => {
          const icon = card.querySelector(".cozy-feat-icon");
          card.addEventListener("mouseenter", () => gsap.to(icon, { rotate: -10, y: -4, scale: 1.08, duration: 0.5, ease: "back.out(1.6)" }));
          card.addEventListener("mouseleave", () => gsap.to(icon, { rotate: 0, y: 0, scale: 1, duration: 0.6, ease: "elastic.out(1, 0.6)" }));
        });

        // ── CTA reveal ─────────────────────────────────────────────────────
        gsap.to(".cozy-cta-inner", {
          opacity: 1, duration: 1.2, ease: "power3.out",
          scrollTrigger: { trigger: ".cozy-cta-section", start: "top 80%" },
        });
        gsap.from(".cozy-cta-inner", {
          y: 60, scale: 0.97, duration: 1.2, ease: "power3.out",
          scrollTrigger: { trigger: ".cozy-cta-section", start: "top 80%" },
        });

        // ── Counter: 4800+ shops ───────────────────────────────────────────
        ScrollTrigger.create({
          trigger: ".cozy-col-right",
          start: "top 80%",
          onEnter() {
            const el = document.querySelector<HTMLElement>(".cozy-stat-num");
            if (!el) return;
            const target = parseFloat(el.dataset.count ?? "0");
            const span = el.querySelector("span");
            if (!span) return;
            gsap.to({ v: 0 }, {
              v: target, duration: 1.6, ease: "power2.out",
              onUpdate() {
                const self = this as unknown as { targets: () => Array<{ v: number }> };
                span.textContent = Math.floor(self.targets()[0].v).toLocaleString();
              },
            });
          },
          once: true,
        });

        // ── Button click pulse ─────────────────────────────────────────────
        document.querySelectorAll(".cozy-pill-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            gsap.fromTo(btn, { scale: 1 }, { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.inOut" });
          });
        });

        return () => { cancelAnimationFrame(rafId); };
      }, sectionRef);
    }

    init();
    return () => { ctx?.revert(); };
  }, []);

  return (
    <div ref={sectionRef} className="cozy-page-root">
      {/* ── Grain overlay ── */}
      <div className="cozy-grain" aria-hidden />

      {/* ══════════════ HERO ══════════════ */}
      <section className="cozy-hero-section">
        <h1 className="cozy-headline">
          <div className="cozy-line cozy-line-1">
            <span className="cozy-word"><span>Specialty</span></span>
            <span className="cozy-word"><span>Coffee</span></span>
          </div>
          <div className="cozy-line cozy-line-2">
            <span ref={inlineImgRef} className="cozy-inline-img" aria-hidden />
            <span className="cozy-word"><span>Around</span></span>
            <span ref={ideaPillRef} className="cozy-idea-pill">
              <span className="cozy-pill-txt">Behind every<br />great cup</span>
              <span className="cozy-leaf" aria-hidden />
            </span>
          </div>
          <div className="cozy-line cozy-line-3">
            <span className="cozy-word"><span>The</span></span>
            <span className="cozy-word"><span>World</span></span>
          </div>
        </h1>
      </section>

      {/* ══════════════ BELOW HERO: 3-col ══════════════ */}
      <section className="cozy-below">
        {/* ── Left col ── */}
        <div className="cozy-col-left">
          <div className="cozy-stack-block">
            <h3>A community for coffee lovers</h3>
            <p>Discover remarkable shops around the world. Every location is community-verified with brew scores, wifi ratings, and quiet-hours data.</p>
            <Link href="/directory" className="cozy-read-more">Explore shops →</Link>
          </div>
          <div className="cozy-mini-card">
            <div className="cozy-mini-img cozy-coral" />
            <div className="cozy-mini-lbl">Find Your Perfect Roast</div>
          </div>
        </div>

        {/* ── Center col ── */}
        <div className="cozy-col-center">
          <div ref={tryPillRef} className="cozy-try-pill-wrap">
            <Link href="/directory" className="cozy-try-pill cozy-pill-btn">Explore the Map</Link>
          </div>
          <div ref={bigImageRef} className="cozy-big-image">
            {SPHERES.map((s, i) => (
              <div
                key={s.cls}
                ref={(el) => { sphereRefs.current[i] = el; }}
                className="cozy-sphere"
                style={{ ...s.style, background: s.grad, position: "absolute", borderRadius: "50%", willChange: "transform" }}
              />
            ))}
            <Link href="/world-of-coffee" className="cozy-play-btn cozy-pill-btn" aria-label="Explore World of Coffee">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20" /></svg>
            </Link>
          </div>
        </div>

        {/* ── Right col ── */}
        <div className="cozy-col-right">
          <div className="cozy-experts">
            <div className="cozy-avatar-stack">
              <div style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces')" }} />
              <div style={{ backgroundImage: "url('https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=faces')" }} />
              <div style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces')" }} />
            </div>
            <div className="cozy-ex-txt">Join the<br />Community</div>
          </div>
          <div className="cozy-stat-block">
            <div className="cozy-stat-num" data-count={shopCount}>
              <span>0</span><small>+ shops</small>
            </div>
            <p>{shopCount.toLocaleString()} coffee shops shared by the community.</p>
          </div>
          <div className="cozy-figurine-card">
            <div className="cozy-figurine-img" />
          </div>
        </div>
      </section>

      {/* ══════════════ FEATURES ══════════════ */}
      <section className="cozy-features">
        <div className="cozy-feat-head">
          <div>
            <div className="cozy-eyebrow">Why Cozy · The experience</div>
            <h2>Less searching.<br />More savouring.</h2>
          </div>
          <p>Tools that turn your next coffee trip into a ritual — sourced from people who actually drink there.</p>
        </div>
        <div className="cozy-features-grid">
          {[
            { ic: "ic-amber", title: "Shop Discovery", desc: "Filter by brew method, wifi score, noise level, and price. Every entry is reviewed by a real community member.", link: "/directory", label: "Find a shop →" },
            { ic: "ic-sage",  title: "Forum & Threads", desc: "Discuss origins, share brewing recipes, post your latte art, and connect with roasters worldwide.", link: "/forum", label: "Open forum →" },
            { ic: "ic-berry", title: "World of Coffee", desc: "An encyclopaedia of every variety, brew style, and origin story. From Geisha to Robusta, we've got the cup notes covered.", link: "/world-of-coffee", label: "Explore coffee →" },
          ].map((f) => (
            <article key={f.title} className="cozy-feat-card">
              <div className={`cozy-feat-icon ${f.ic}`} />
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <Link href={f.link} className="cozy-feat-link">{f.label}</Link>
            </article>
          ))}
        </div>
      </section>

      {/* ══════════════ CTA ══════════════ */}
      <section className="cozy-cta-section">
        <div className="cozy-cta-inner">
          <h2>Bring your team<br /><em>around the coffee.</em></h2>
          <div className="cozy-cta-right">
            <p>Discover, review, and discuss the world&apos;s best specialty coffee — all in one warm corner of the internet.</p>
            <Link href="/directory" className="cozy-cta-btn cozy-pill-btn">
              Start exploring
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════ SCOPED STYLES ══════════════ */}
      <style>{`
        .cozy-page-root {
          --cp-bg: #fffdf8;
          --cp-bg2: #f0e8da;
          --cp-ink: #221713;
          --cp-ink-soft: rgba(34,23,19,0.65);
          --cp-mute: #9e9087;
          --cp-pill: #221713;
          --cp-amber: #D8A15D;
          --cp-amber-dark: #5A3825;
          --cp-sage: #6F8068;
          --cp-berry: #8E3B46;
          --cp-card: rgba(255,253,248,0.96);
          background: radial-gradient(120% 70% at 50% 0%, #fffdf8 0%, #f0e8da 60%, #dfd0be 100%);
          min-height: 100vh;
          color: var(--cp-ink);
          font-family: "Inter", system-ui, sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
          position: relative;
        }
        .dark .cozy-page-root {
          --cp-bg: #1a1612;
          --cp-bg2: #231e19;
          --cp-ink: #f0e6d6;
          --cp-ink-soft: rgba(240,230,214,0.62);
          --cp-mute: #9e9087;
          --cp-pill: #f0e6d6;
          --cp-amber: #c97b50;
          --cp-amber-dark: #e8c07d;
          --cp-card: rgba(35,30,25,0.97);
          background: radial-gradient(120% 70% at 50% 0%, #1a1612 0%, #231e19 60%, #16120e 100%);
        }
        .cozy-grain {
          position: fixed; inset: 0; pointer-events: none; z-index: 100;
          opacity: 0.04; mix-blend-mode: multiply;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
        }
        .dark .cozy-grain { mix-blend-mode: screen; opacity: 0.025; }
        .cozy-hero-section { padding: 140px 40px 40px; text-align: center; position: relative; z-index: 5; }
        .cozy-headline {
          font-weight: 800;
          font-size: clamp(48px, 8vw, 128px);
          line-height: 1; letter-spacing: -0.045em;
          color: var(--cp-ink);
          max-width: 1300px; margin: 0 auto;
        }
        .cozy-line { display: flex; align-items: center; justify-content: center; gap: 28px; overflow: visible; padding: 4px 0; }
        .cozy-word { display: inline-block; overflow: hidden; padding-bottom: 0.1em; margin-bottom: -0.1em; }
        .cozy-word > span { display: inline-block; transform: translateY(105%); }
        .cozy-inline-img {
          display: inline-block;
          width: clamp(110px, 14vw, 220px); height: clamp(58px, 7.4vw, 116px);
          border-radius: 999px; overflow: hidden; position: relative;
          box-shadow: 0 18px 30px -10px rgba(80,40,10,0.35), 0 6px 12px -3px rgba(80,40,10,0.18), inset 0 2px 0 rgba(255,255,255,0.25), inset 0 -3px 6px rgba(80,40,0,0.18);
          background: linear-gradient(135deg, #D8A15D 0%, #c97b50 35%, #8E3B46 70%, #221713 100%);
          transform: scale(0); will-change: transform; cursor: pointer;
        }
        .cozy-inline-img::before { content:""; position:absolute; inset:0; background:radial-gradient(ellipse at 70% 60%, rgba(216,161,93,0.55), transparent 50%), radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3), transparent 50%); pointer-events:none; }
        .cozy-inline-img::after { content:""; position:absolute; inset:0; border-radius:inherit; background:repeating-linear-gradient(95deg, transparent 0 6px, rgba(0,0,0,0.08) 6px 7px), linear-gradient(155deg, rgba(255,255,255,0.18) 0%, transparent 30%, transparent 70%, rgba(60,30,0,0.18) 100%); pointer-events:none; }
        .cozy-idea-pill {
          display: inline-flex; align-items: center; gap: 12px;
          background: #D8A15D; border-radius: 999px;
          padding: 8px 12px 8px 22px;
          box-shadow: 0 14px 24px -10px rgba(90,56,37,0.35), 0 5px 10px -2px rgba(90,56,37,0.18), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 4px rgba(90,56,37,0.25);
          transform: scale(0); will-change: transform; cursor: pointer;
        }
        .dark .cozy-idea-pill { background: #5A3825; }
        .cozy-pill-txt { font-weight: 600; font-size: clamp(11px, 1.2vw, 18px); line-height: 1.15; letter-spacing: -0.015em; color: var(--cp-ink); text-align: left; }
        .cozy-leaf { width: clamp(40px, 5vw, 76px); height: clamp(40px, 5vw, 76px); border-radius: 50%; position: relative; overflow: hidden; flex-shrink: 0; box-shadow: 0 6px 12px -2px rgba(90,56,37,0.4), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 4px rgba(60,30,10,0.4); background: radial-gradient(circle at 35% 35%, #f7e1b4 0%, #D8A15D 40%, #5A3825 100%); }
        .cozy-below { padding: 50px 40px 100px; max-width: 1400px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1.6fr 1fr; gap: 32px; position: relative; z-index: 5; }
        .cozy-try-pill-wrap { position: absolute; top: 30px; left: 50%; transform: translateX(-50%); z-index: 10; }
        .cozy-try-pill { background: var(--cp-pill); color: var(--cp-bg); border: none; padding: 14px 34px; border-radius: 999px; font-family: "Inter", sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; text-decoration: none; display: inline-block; box-shadow: 0 16px 28px -10px rgba(0,0,0,0.45), 0 6px 12px -3px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -2px 4px rgba(0,0,0,0.4); transition: transform 0.4s cubic-bezier(0.6,0,0.2,1); }
        .cozy-try-pill:hover { transform: translateY(-3px) scale(1.03); }
        .cozy-col-left { display: flex; flex-direction: column; gap: 36px; padding-top: 80px; }
        .cozy-stack-block h3 { font-weight: 700; font-size: 22px; letter-spacing: -0.025em; margin-bottom: 12px; color: var(--cp-ink); }
        .cozy-stack-block p { font-size: 13px; line-height: 1.55; color: var(--cp-ink-soft); margin-bottom: 16px; max-width: 240px; }
        .cozy-read-more { color: var(--cp-ink); text-decoration: underline; text-underline-offset: 4px; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
        .cozy-mini-card { border-radius: 26px; padding: 14px; background: var(--cp-bg2); box-shadow: 0 14px 24px -10px rgba(40,30,10,0.18), 0 5px 10px -3px rgba(40,30,10,0.08), inset 0 1px 0 rgba(255,255,255,0.6); }
        .dark .cozy-mini-card { box-shadow: 0 14px 24px -10px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
        .cozy-mini-img { width: 100%; height: 140px; border-radius: 20px; position: relative; overflow: hidden; margin-bottom: 14px; box-shadow: inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -2px 4px rgba(60,30,10,0.2); }
        .cozy-coral { background: radial-gradient(ellipse at 30% 40%, #D8A15D 0%, transparent 55%), radial-gradient(ellipse at 65% 65%, #8E3B46 0%, transparent 55%), radial-gradient(ellipse at 50% 80%, rgba(34,23,19,0.3), transparent 50%), linear-gradient(180deg, #f0e6d6, #c4a882); }
        .cozy-coral::before { content:""; position:absolute; width:60%; height:60%; left:20%; top:20%; background:radial-gradient(ellipse at 40% 30%, #D8A15D 0%, #8E3B46 40%, transparent 70%), radial-gradient(ellipse at 60% 60%, #c97b50 0%, #6b2d18 40%, transparent 70%); border-radius:50%; filter:blur(2px); }
        .cozy-coral::after { content:""; position:absolute; inset:0; background:linear-gradient(155deg, rgba(255,255,255,0.18) 0%, transparent 35%); }
        .cozy-mini-lbl { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; color: var(--cp-ink); }
        .cozy-col-center { position: relative; }
        .cozy-big-image {
          width: 100%; aspect-ratio: 1 / 0.95; border-radius: 28px;
          background: radial-gradient(circle at 25% 30%, rgba(216,161,93,0.8) 0%, transparent 40%), radial-gradient(circle at 70% 25%, rgba(201,123,80,0.7) 0%, transparent 40%), radial-gradient(circle at 75% 75%, rgba(196,168,130,0.7) 0%, transparent 40%), radial-gradient(circle at 25% 80%, rgba(142,59,70,0.7) 0%, transparent 40%), radial-gradient(circle at 55% 50%, rgba(111,128,104,0.5) 0%, transparent 40%), radial-gradient(circle at 85% 50%, rgba(240,230,214,0.5) 0%, transparent 40%), linear-gradient(160deg, #c4a882 0%, #5A3825 100%);
          box-shadow: 0 40px 70px -20px rgba(34,23,19,0.5), 0 18px 32px -10px rgba(34,23,19,0.28), inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -4px 8px rgba(34,23,19,0.3);
          position: relative; overflow: hidden; transition: box-shadow 0.5s; will-change: transform;
        }
        .cozy-big-image::before { content:""; position:absolute; inset:0; background:radial-gradient(ellipse at 35% 25%, rgba(255,255,255,0.2), transparent 30%); pointer-events:none; }
        .cozy-big-image::after { content:""; position:absolute; inset:0; background:linear-gradient(155deg, rgba(255,255,255,0.12) 0%, transparent 30%, transparent 70%, rgba(34,23,19,0.25) 100%); pointer-events:none; }
        .cozy-sphere { border-radius: 50%; will-change: transform; }
        .cozy-sphere::after { content:""; position:absolute; inset:0; border-radius:inherit; background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.6) 0%, transparent 35%); }
        .cozy-play-btn { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:64px; height:64px; border-radius:50%; background:rgba(34,23,19,0.6); backdrop-filter:blur(8px); border:1.5px solid rgba(255,255,255,0.2); display:flex; align-items:center; justify-content:center; color:#f0e6d6; cursor:pointer; z-index:4; text-decoration:none; transition:transform 0.4s cubic-bezier(0.6,0,0.2,1); }
        .cozy-play-btn:hover { transform:translate(-50%,-50%) scale(1.1); }
        .cozy-col-right { display:flex; flex-direction:column; gap:36px; padding-top:80px; }
        .cozy-experts { display:flex; align-items:center; gap:14px; }
        .cozy-avatar-stack { display:inline-flex; }
        .cozy-avatar-stack > * { width:38px; height:38px; border-radius:50%; border:2px solid var(--cp-bg); margin-left:-10px; background-size:cover; background-position:center; box-shadow:0 4px 10px rgba(20,10,5,0.12); }
        .cozy-avatar-stack > *:first-child { margin-left:0; }
        .cozy-ex-txt { font-size:13px; font-weight:500; line-height:1.3; color:var(--cp-ink); }
        .cozy-stat-block { text-align:left; display:flex; flex-direction:column; gap:6px; }
        .cozy-stat-num { font-weight:800; font-size:36px; letter-spacing:-0.04em; color:var(--cp-ink); display:flex; align-items:baseline; gap:4px; }
        .cozy-stat-num small { font-size:0.55em; color:var(--cp-ink-soft); font-weight:700; }
        .cozy-stat-block p { font-size:13px; line-height:1.45; color:var(--cp-ink-soft); max-width:200px; }
        .cozy-figurine-card { border-radius:26px; padding:14px; background:var(--cp-bg2); box-shadow:0 14px 24px -10px rgba(40,30,10,0.18), inset 0 1px 0 rgba(255,255,255,0.6); align-self:flex-start; }
        .dark .cozy-figurine-card { box-shadow:0 14px 24px -10px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
        .cozy-figurine-img { width:100px; height:130px; border-radius:60px; position:relative; overflow:hidden; box-shadow:inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -2px 4px rgba(60,30,10,0.2); background:radial-gradient(ellipse at 30% 40%, #D8A15D 0%, transparent 55%), radial-gradient(ellipse at 65% 65%, #5A3825 0%, transparent 55%), linear-gradient(180deg, #f0e6d6, #c4a882); }
        .cozy-figurine-img::before { content:""; position:absolute; width:50%; height:60%; left:25%; top:20%; background:radial-gradient(ellipse at 40% 30%, #c97b50 0%, #8E3B46 40%, transparent 70%); border-radius:50%; filter:blur(1.5px); }
        .cozy-figurine-img::after { content:""; position:absolute; inset:0; background:linear-gradient(155deg, rgba(255,255,255,0.18) 0%, transparent 35%); }
        .cozy-features { padding:80px 40px 60px; position:relative; z-index:5; max-width:1400px; margin:0 auto; }
        .cozy-feat-head { margin-bottom:50px; display:flex; justify-content:space-between; align-items:flex-end; gap:40px; flex-wrap:wrap; }
        .cozy-eyebrow { display:inline-flex; align-items:center; gap:10px; font-size:11px; letter-spacing:0.28em; text-transform:uppercase; color:var(--cp-mute); font-weight:500; margin-bottom:14px; }
        .cozy-eyebrow::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--cp-amber-dark); box-shadow:0 0 0 3px rgba(90,56,37,0.2); }
        .dark .cozy-eyebrow::before { background:var(--cp-amber); box-shadow:0 0 0 3px rgba(201,123,80,0.25); }
        .cozy-feat-head h2 { font-weight:700; font-size:clamp(32px,4vw,56px); line-height:1; letter-spacing:-0.03em; max-width:700px; color:var(--cp-ink); }
        .cozy-feat-head p { font-size:15px; line-height:1.55; color:var(--cp-ink-soft); max-width:340px; }
        .cozy-features-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:22px; }
        .cozy-feat-card { background:var(--cp-card); border-radius:26px; padding:28px; box-shadow:0 22px 40px -16px rgba(34,23,19,0.16), 0 8px 16px -4px rgba(34,23,19,0.08), inset 0 1px 0 rgba(255,255,255,0.7); display:flex; flex-direction:column; gap:16px; transition:transform 0.5s cubic-bezier(0.6,0,0.2,1); border:1px solid rgba(34,23,19,0.06); }
        .dark .cozy-feat-card { box-shadow:0 22px 40px -16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); border-color:rgba(255,253,248,0.06); }
        .cozy-feat-card:hover { transform:translateY(-8px); }
        .cozy-feat-icon { width:64px; height:64px; border-radius:16px; position:relative; overflow:hidden; box-shadow:0 12px 22px -6px rgba(34,23,19,0.25), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 4px rgba(34,23,19,0.2); }
        .ic-amber { background:radial-gradient(circle at 30% 30%, #f7e1b4 0%, #D8A15D 60%, #5A3825); }
        .ic-sage  { background:radial-gradient(circle at 30% 30%, #c8d8b8 0%, #6F8068 60%, #2f5010); }
        .ic-berry { background:radial-gradient(circle at 30% 30%, #f4b8c0 0%, #8E3B46 60%, #4a1520); }
        .cozy-feat-icon::after { content:""; position:absolute; inset:0; background:linear-gradient(155deg, rgba(255,255,255,0.2) 0%, transparent 35%); }
        .cozy-feat-card h3 { font-weight:700; font-size:22px; letter-spacing:-0.025em; color:var(--cp-ink); }
        .cozy-feat-card p { font-size:14px; line-height:1.55; color:var(--cp-ink-soft); flex:1; }
        .cozy-feat-link { color:var(--cp-ink); text-decoration:none; font-size:12px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; display:inline-flex; align-items:center; gap:8px; transition:gap 0.3s; }
        .cozy-feat-link:hover { gap:12px; }
        .cozy-cta-section { padding:80px 40px 140px; position:relative; z-index:5; }
        .cozy-cta-inner { max-width:1280px; margin:0 auto; background:var(--cp-ink); border-radius:36px; padding:80px 60px; color:var(--cp-bg); display:grid; grid-template-columns:1.5fr 1fr; gap:50px; align-items:center; position:relative; overflow:hidden; box-shadow:0 40px 80px -30px rgba(20,12,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08); }
        .dark .cozy-cta-inner { background:var(--cp-bg2); box-shadow:0 40px 80px -30px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04); }
        .cozy-cta-inner::before { content:""; position:absolute; width:500px; height:500px; border-radius:50%; background:radial-gradient(circle, rgba(216,161,93,0.2), transparent 65%); top:-200px; left:-100px; filter:blur(30px); }
        .cozy-cta-inner::after { content:""; position:absolute; width:400px; height:400px; border-radius:50%; background:radial-gradient(circle, rgba(142,59,70,0.15), transparent 65%); bottom:-180px; right:-80px; filter:blur(30px); }
        .cozy-cta-inner h2 { font-weight:800; font-size:clamp(32px,4vw,60px); line-height:1; letter-spacing:-0.035em; position:relative; z-index:1; }
        .cozy-cta-inner h2 em { font-style:italic; font-weight:700; background:linear-gradient(135deg, #D8A15D, #c97b50); -webkit-background-clip:text; background-clip:text; color:transparent; }
        .cozy-cta-right { position:relative; z-index:1; }
        .cozy-cta-right p { font-size:15px; line-height:1.55; color:rgba(240,230,214,0.65); margin-bottom:24px; }
        .dark .cozy-cta-right p { color:rgba(255,253,248,0.55); }
        .cozy-cta-btn { background:var(--cp-bg); color:var(--cp-ink); border:none; padding:14px 32px; border-radius:999px; font-family:inherit; font-size:14px; font-weight:600; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:12px; box-shadow:0 16px 26px -10px rgba(0,0,0,0.4), 0 5px 10px -2px rgba(0,0,0,0.18); transition:transform 0.4s cubic-bezier(0.6,0,0.2,1); }
        .cozy-cta-btn:hover { transform:translateY(-3px) scale(1.02); }
        @media (max-width:1000px) {
          .cozy-below { grid-template-columns:1fr; gap:40px; }
          .cozy-col-left, .cozy-col-right { padding-top:0; }
          .cozy-cta-inner { grid-template-columns:1fr; padding:50px 30px; }
          .cozy-features-grid { grid-template-columns:1fr 1fr; }
        }
        @media (max-width:700px) {
          .cozy-hero-section { padding:110px 18px 24px; }
          .cozy-headline { font-size: clamp(42px, 14vw, 72px); }
          .cozy-line { gap:10px; flex-wrap:wrap; }
          .cozy-inline-img { width: min(38vw, 150px); height: min(21vw, 78px); }
          .cozy-idea-pill { max-width: 100%; padding-left: 14px; }
          .cozy-pill-txt { font-size: 11px; }
          .cozy-below { padding:30px 18px 60px; }
          .cozy-features { padding:40px 18px; }
          .cozy-features-grid { grid-template-columns:1fr; }
          .cozy-cta-section { padding:20px 18px 60px; }
        }
      `}</style>
    </div>
  );
}
