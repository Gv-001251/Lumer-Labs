'use client';

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import heroImg from "../images/hero_img.png";
import { BlurText } from "./BlurText";
import Galaxy from "./Galaxy";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bustRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isCursorActive, setIsCursorActive] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.clearScrollMemory();

    // Reveal global Header immediately since the Hero zoom mask has been removed
    gsap.to("header", {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: 0.7,
      delay: 0.15,
      ease: "power2.out",
    });

    const section = sectionRef.current;
    const bust = bustRef.current;
    if (!section || !bust) return;

    const ctx = gsap.context(() => {
      // Smooth mount rise for the foreground cosmic statue
      gsap.fromTo(
        bust,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          delay: 0.15,
          ease: "power3.out",
        }
      );

      // Subtle scroll depth shift
      gsap.fromTo(
        bust,
        { yPercent: 0 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Custom spinning "Scroll" cursor scoped strictly to the Hero section on fine-pointer devices
  useEffect(() => {
    const section = sectionRef.current;
    const cursorEl = cursorRef.current;
    if (!section || !cursorEl || typeof window === "undefined") return;

    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointerQuery.matches) return;

    let rafId = 0;
    let active = false;
    let hasPosition = false;
    const pointerClient = { x: 0, y: 0 };
    const targetLocal = { x: 0, y: 0 };
    const currentLocal = { x: 0, y: 0 };

    const syncVisibility = (nextActive: boolean) => {
      if (active === nextActive) return;
      active = nextActive;
      setIsCursorActive(nextActive);
      cursorEl.style.opacity = nextActive ? "1" : "0";
    };

    const updateFromClient = (clientX: number, clientY: number, eventTarget?: EventTarget | null) => {
      pointerClient.x = clientX;
      pointerClient.y = clientY;

      const overHeaderAction =
        eventTarget instanceof Element && Boolean(eventTarget.closest("header a, header button"));

      const rect = section.getBoundingClientRect();
      const insideHero =
        !overHeaderAction &&
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (!insideHero) {
        syncVisibility(false);
        return;
      }

      targetLocal.x = clientX - rect.left;
      targetLocal.y = clientY - rect.top;

      if (!hasPosition) {
        currentLocal.x = targetLocal.x;
        currentLocal.y = targetLocal.y;
        hasPosition = true;
      }

      syncVisibility(true);
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const tick = () => {
      rafId = 0;
      currentLocal.x += (targetLocal.x - currentLocal.x) * 0.32;
      currentLocal.y += (targetLocal.y - currentLocal.y) * 0.32;

      cursorEl.style.transform = `translate3d(${currentLocal.x}px, ${currentLocal.y}px, 0) translate(-50%, -50%)`;

      const dx = Math.abs(targetLocal.x - currentLocal.x);
      const dy = Math.abs(targetLocal.y - currentLocal.y);
      if (active || dx > 0.2 || dy > 0.2) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") {
        syncVisibility(false);
        return;
      }
      updateFromClient(e.clientX, e.clientY, e.target);
    };

    const handleScroll = () => {
      if (!hasPosition) return;
      const topEl = document.elementFromPoint(pointerClient.x, pointerClient.y);
      updateFromClient(pointerClient.x, pointerClient.y, topEl);
    };

    const handleLeave = () => {
      syncVisibility(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={`relative w-full h-[100dvh] min-h-[640px] bg-black text-white overflow-hidden select-none flex flex-col justify-end items-center ${
        isCursorActive ? "cursor-none" : ""
      }`}
    >
      {/* Interactive Galaxy WebGL Background */}
      <div className="absolute inset-0 w-full h-full z-0">
        <Galaxy
          density={2.3}
          glowIntensity={0.17}
          flareIntensity={0.3}
          starSpeed={0.05}
          mouseRepulsion
          clickWarp
          hueShift={73}
          starSize={0.65}
          speed={0}
          rotationSpeed={0.02}
          repulsionStrength={0.4}
        />
      </div>

      {/* Unified Headline + Bust Composition so alignment holds on Mobile, iPad & Desktop */}
      <div className="relative z-10 w-full h-full flex flex-col justify-end items-center pt-24 sm:pt-28 md:pt-32">
        {/* Hero Display Headline (sits slightly behind top crown of the foreground bust) */}
        <div className="relative z-10 w-full flex flex-col items-center text-center px-4 sm:px-6 pointer-events-none -mb-2 sm:-mb-3 md:-mb-5 lg:-mb-6">
          <h1 className="w-full max-w-5xl flex flex-col items-center justify-center">
            <BlurText
              text="Beyond Ordinary."
              effect="focus"
              animateBy="letters"
              direction="top"
              staggerFrom="center"
              trigger="load"
              delay={30}
              stepDuration={0.45}
              blur={12}
              distance={0}
              flexWrap="nowrap"
              className="font-primary font-bold text-white justify-center whitespace-nowrap tracking-normal"
              style={{
                fontFamily: "'Thunder', var(--font-primary), sans-serif",
                fontSize: "clamp(38px, 7.6vw, 94px)",
                lineHeight: 0.94,
              }}
            />
            <BlurText
              text="Built to Move You Forward"
              effect="focus"
              animateBy="letters"
              direction="top"
              staggerFrom="center"
              trigger="load"
              delay={30}
              stepDuration={0.45}
              blur={12}
              distance={0}
              flexWrap="nowrap"
              className="font-primary font-bold text-white justify-center whitespace-nowrap tracking-normal mt-1"
              style={{
                fontFamily: "'Thunder', var(--font-primary), sans-serif",
                fontSize: "clamp(38px, 7.6vw, 94px)",
                lineHeight: 0.94,
              }}
            />
          </h1>
        </div>

        {/* Foreground Cosmic Marble Statue anchored at bottom-center */}
        <div
          ref={bustRef}
          className="relative z-20 w-full flex justify-center items-end pointer-events-none will-change-transform"
          style={{ opacity: 0 }}
        >
          <img
            src={heroImg.src}
            alt="Cosmic marble sculpture"
            className="block h-[min(54dvh,96vw)] sm:h-[min(58dvh,72vw)] md:h-[min(60dvh,66vw)] lg:h-[min(66dvh,60vw)] min-h-[320px] w-auto max-w-none object-contain object-bottom select-none pointer-events-none"
          />
        </div>
      </div>

      {/* Subtle bottom vignette into pure black About section */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none z-30" />

      {/* Touch / Mobile & iPad Scroll-Down Cue (hidden on desktop fine-pointer viewports) */}
      <button
        type="button"
        onClick={() => {
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
        }}
        aria-label="Scroll down to About section"
        className="xl:hidden [@media(hover:none)]:flex absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-white/85 hover:text-white transition-colors cursor-pointer select-none"
      >
        <span
          className="text-[10px] sm:text-[11px] font-delight font-medium uppercase tracking-[0.2em] leading-none"
          style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
        >
          Scroll Down
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse motion-reduce:animate-none" />
      </button>

      {/* Custom Hero-Only Spinning "Scroll" Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-40 w-24 h-24 flex items-center justify-center transition-opacity duration-200 will-change-transform"
        style={{ opacity: 0 }}
      >
        {/* Center solid white dot */}
        <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]" />

        {/* Spinning circular "Scroll" typography ring */}
        <svg
          viewBox="0 0 120 120"
          className="absolute inset-0 w-full h-full animate-[spin_9s_linear_infinite] motion-reduce:animate-none"
        >
          <defs>
            <path
              id="heroScrollCursorRing"
              d="M 60, 60 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
            />
          </defs>
          <text
            fill="#FFFFFF"
            fontSize="15.5"
            fontWeight="600"
            letterSpacing="0.04em"
            style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
          >
            <textPath href="#heroScrollCursorRing" startOffset="12.5%" textAnchor="middle">
              Scroll
            </textPath>
            <textPath href="#heroScrollCursorRing" startOffset="37.5%" textAnchor="middle">
              Scroll
            </textPath>
            <textPath href="#heroScrollCursorRing" startOffset="62.5%" textAnchor="middle">
              Scroll
            </textPath>
            <textPath href="#heroScrollCursorRing" startOffset="87.5%" textAnchor="middle">
              Scroll
            </textPath>
          </text>
        </svg>
      </div>
    </section>
  );
}

export default Hero;
