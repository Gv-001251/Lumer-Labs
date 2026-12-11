'use client';

import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LUMERLABS_PATH_DATA } from "../../logoData";
import heroBg from "../images/hero-back.png";
import { BlurText } from "./BlurText";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoContainerRef = useRef<HTMLDivElement>(null);
  const logoMaskRef = useRef<SVGPathElement>(null);
  const whiteLogoRef = useRef<SVGPathElement>(null);
  const svgOverlayRef = useRef<HTMLDivElement>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const centerContentRef = useRef<HTMLDivElement>(null);

  const [animKey, setAnimKey] = useState(0);
  const isRevealedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const logoContainer = logoContainerRef.current;
    const logoMask = logoMaskRef.current;
    const whiteLogo = whiteLogoRef.current;
    const svgOverlay = svgOverlayRef.current;
    const cardWrapper = cardWrapperRef.current;
    const centerContent = centerContentRef.current;

    if (
      !container ||
      !logoContainer ||
      !logoMask ||
      !whiteLogo ||
      !svgOverlay ||
      !cardWrapper ||
      !centerContent
    ) {
      return;
    }

    // Force scroll to top on mount to ensure clean ScrollTrigger initialization (unless we have a hash)
    if (typeof window !== "undefined" && !window.location.hash) {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.clearScrollMemory();

    // Layout calculation for starting LumerLabs logo text
    const calculateLogoLayout = () => {
      logoMask.setAttribute("d", LUMERLABS_PATH_DATA);
      whiteLogo.setAttribute("d", LUMERLABS_PATH_DATA);

      const logoDimensions = logoContainer.getBoundingClientRect();
      const logoBoundingBox = logoMask.getBBox();

      if (logoBoundingBox.width === 0 || logoBoundingBox.height === 0) return;

      const horizontalScaleRatio = logoDimensions.width / logoBoundingBox.width;
      const verticalScaleRatio = logoDimensions.height / logoBoundingBox.height;
      const logoScaleFactor = Math.min(horizontalScaleRatio, verticalScaleRatio);

      const logoHorizontalPosition =
        logoDimensions.left +
        (logoDimensions.width - logoBoundingBox.width * logoScaleFactor) / 2 -
        logoBoundingBox.x * logoScaleFactor;

      const logoVerticalPosition =
        logoDimensions.top +
        (logoDimensions.height - logoBoundingBox.height * logoScaleFactor) / 2 -
        logoBoundingBox.y * logoScaleFactor;

      const transformStr = `translate(${logoHorizontalPosition}, ${logoVerticalPosition}) scale(${logoScaleFactor})`;
      
      logoMask.setAttribute("transform", transformStr);
      whiteLogo.setAttribute("transform", transformStr);
    };

    // Calculate layout initially
    calculateLogoLayout();
    const rafId = requestAnimationFrame(() => {
      calculateLogoLayout();
    });

    // Responsive border radius
    const getTargetBorderRadius = () => {
      return window.innerWidth < 768 ? "24px" : "40px";
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top top",
        end: "+=1800", // Scroll length for the cinematic zoom sequence
        scrub: 1,      // Smooth scrubbing linked to scroll speed
        pin: true,     // Pin the hero section during the transition
        anticipatePin: 1,
        onUpdate: (self) => {
          const scrollProgress = self.progress;
          // Zoom transition completes in 85% of total scroll distance
          const normalizedProgress = Math.min(1, scrollProgress / 0.85);

          // Exponential scale from 1 up to 950 zooming through the LumerLabs logo
          const overlayScale = Math.pow(950, normalizedProgress);
          gsap.set(svgOverlay, { scale: overlayScale });

          // Fade out the solid white logo path
          gsap.set(whiteLogo, { opacity: 1 - normalizedProgress });

          // Trigger BlurText focus animation when scrolling into reveal zone
          if (scrollProgress >= 0.82 && scrollProgress <= 1.05 && !isRevealedRef.current) {
            isRevealedRef.current = true;
            setAnimKey((prev) => prev + 1);
          } else if ((scrollProgress <= 0.6 || scrollProgress >= 1.25) && isRevealedRef.current) {
            // Re-arm when scrolled out of hero zone (either up towards starting logo or down into other sections)
            isRevealedRef.current = false;
          }
        }
      },
    });

    // Shrink the hero card wrapper and round corners at zoom completion (0.85 to 1.0)
    tl.to(cardWrapper, {
      scale: 0.95,
      borderRadius: getTargetBorderRadius(),
      duration: 0.15,
      ease: "power2.inOut",
    }, 0.85);

    // Fade in center text and keep it permanently visible (never fades out on scroll)
    tl.to(centerContent, {
      opacity: 1,
      duration: 0.15,
      ease: "power2.out",
    }, 0.85);

    // Fade in global header navigation
    tl.to("header", {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: 0.15,
      ease: "power2.out",
    }, 0.85);

    // Recalculate ScrollTrigger and layout on window resize
    const handleResize = () => {
      calculateLogoLayout();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    // Delayed ScrollTrigger refresh on mount to align animation trigger heights
    const refreshTimeout = setTimeout(() => {
      calculateLogoLayout();
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      clearTimeout(refreshTimeout);
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-black select-none"
      id="hero"
    >
      {/* Hero card wrapper that shrinks and rounds */}
      <div
        ref={cardWrapperRef}
        className="absolute inset-0 w-full h-full overflow-hidden origin-center bg-black"
      >
        {/* Hero Background Image */}
        <img
          src={heroBg.src}
          alt="Lumer Labs Hero Background"
          className="absolute inset-0 w-full h-full object-cover origin-center select-none pointer-events-none"
        />

        {/* Ambient overlay to enhance text readability over the background */}
        <div className="absolute inset-0 bg-black/30 pointer-events-none z-10" />

        {/* Center Text with Blurry Text Focus Reveal */}
        <div
          ref={centerContentRef}
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20 px-4 sm:px-6 md:px-8 text-center"
          style={{ opacity: 0 }}
        >
          <div className="w-full max-w-full flex flex-col items-center justify-center select-none">
            <BlurText
              key={`line1-${animKey}`}
              text="YOUR JOURNEY BEYOND"
              effect="focus"
              animateBy="letters"
              direction="top"
              staggerFrom="center"
              trigger="load"
              delay={35}
              stepDuration={0.45}
              blur={14}
              distance={0}
              flexWrap="nowrap"
              className="font-primary font-bold text-white justify-center whitespace-nowrap"
              style={{
                fontFamily: "'Thunder', var(--font-primary), sans-serif",
                fontSize: "clamp(24px, 7.5vw, 130px)",
                lineHeight: 0.92,
              }}
            />
            <BlurText
              key={`line2-${animKey}`}
              text="ORDINARY STARTS HERE"
              effect="focus"
              animateBy="letters"
              direction="top"
              staggerFrom="center"
              trigger="load"
              delay={35}
              stepDuration={0.45}
              blur={14}
              distance={0}
              flexWrap="nowrap"
              className="font-primary font-bold text-white justify-center whitespace-nowrap mt-1 sm:mt-1.5 md:mt-2"
              style={{
                fontFamily: "'Thunder', var(--font-primary), sans-serif",
                fontSize: "clamp(24px, 7.5vw, 130px)",
                lineHeight: 0.92,
              }}
            />
          </div>
        </div>

        {/* Ambient shadow gradient at the bottom for typography & indicator visibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none z-10" />
      </div>

      {/* SVG Mask Overlay for the starting LumerLabs logo zoom */}
      <div
        ref={svgOverlayRef}
        className="absolute inset-0 w-full h-full z-30 pointer-events-none"
        style={{ transformOrigin: "50% 50%" }}
      >
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <mask id="logoRevealMask">
              {/* Fill white to draw background rect everywhere */}
              <rect width="100%" height="100%" fill="white" />
              {/* Logo shape cuts a hole in the white mask */}
              <path ref={logoMaskRef} fill="black" />
            </mask>
          </defs>
          {/* Dark solid overlay everywhere EXCEPT the logo path */}
          <rect width="100%" height="100%" fill="#111117" mask="url(#logoRevealMask)" />
          {/* Solid white logo path rendered on top that fades out as user scrolls */}
          <path ref={whiteLogoRef} fill="white" className="opacity-100" />
        </svg>
      </div>

      {/* Anchor container for measuring dimensions */}
      <div
        ref={logoContainerRef}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[380px] md:w-[480px] h-[150px] z-20 pointer-events-none opacity-0"
      />
    </div>
  );
}

export default Hero;
