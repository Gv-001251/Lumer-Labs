'use client';

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GlassCoins from "@/components/GlassCoins";

gsap.registerPlugin(ScrollTrigger);

const logoSrc = "/lumer_labs_logo_svg.svg";

export function Showcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftTextRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const rightTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const leftText = leftTextRef.current;
    const logo = logoRef.current;
    const rightText = rightTextRef.current;

    if (!section || !leftText || !logo || !rightText) return;

    // Co-ordinated GSAP reveal animation on viewport entry
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
        once: true,
      },
    });

    tl.fromTo(
      logo,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "power3.out",
      }
    )
    .fromTo(
      leftText,
      { x: -50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.0,
        ease: "power3.out",
      },
      "-=0.8"
    )
    .fromTo(
      rightText,
      { x: 50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.0,
        ease: "power3.out",
      },
      "-=0.8"
    );

    return () => {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen md:h-screen bg-[#0A0A0A] text-[#F5F5F7] flex items-center justify-center overflow-hidden border-t border-[#1c1c1e]/40 z-30"
      id="showcase"
    >
      {/* Background Glass Coins WebGL Canvas (Full Section Overlay Background) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 opacity-80">
        <GlassCoins
          pattern="stream"
          colors={["#5227FF", "#7444ee"]}
          backgroundColor="#0A0A0A"
          count={10}
          size={0.36}
          thickness={0.22}
          bevel={0.16}
          spacing={1.00}
          speed={1.00}
          turn={90}
          spin={0}
          twist={0.00}
          rock={42}
          ripple={0.22}
          drift={1}
          sway={1.00}
          depth={1.00}
          tilt={12}
          angle={0}
          pitch={0}
          yaw={0}
          centerX={0.00}
          centerY={0.00}
          ior={1.45}
          dispersion={0.50}
          density={0.40}
          frost={0.20}
          glow={1.00}
          intensity={1.00}
          lightAngle={0}
          flick={1.00}
          pulse={1.00}
          parallax={0.50}
          quality={1.00}
          interactive={false}
          paused={false}
          className="w-full h-full"
        />
      </div>

      {/* Soft gradient edge vignette transitions */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070708] via-[#070708]/60 to-transparent pointer-events-none z-10" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070708] via-[#070708]/60 to-transparent pointer-events-none z-10" />

      {/* Overlay Content: Words & Logo overlaid directly across the Glass Coins */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-8 md:px-16 grid grid-cols-1 md:grid-cols-3 items-center justify-between gap-8 md:gap-16 select-none pointer-events-auto">
        
        {/* Left Side: Brand Name */}
        <div className="flex justify-center md:justify-start">
          <div
            ref={leftTextRef}
            className="text-4xl md:text-5xl lg:text-[3.2vw] lg:leading-none font-delight font-semibold text-white tracking-tight opacity-0 select-none drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]"
          >
            LumerLabs
          </div>
        </div>

        {/* Center: Brand SVG Logo */}
        <div className="flex justify-center items-center">
          <img
            ref={logoRef}
            src={logoSrc}
            alt="LumerLabs Brand Logo"
            className="w-24 h-24 md:w-32 md:h-32 lg:w-36 lg:h-36 object-contain opacity-0 pointer-events-none drop-shadow-[0_0_40px_rgba(82,39,255,0.45)]"
          />
        </div>

        {/* Right Side: Growth and Creative Agency Subtext */}
        <div className="flex justify-center md:justify-end">
          <div
            ref={rightTextRef}
            className="flex flex-col items-center md:items-end text-center md:text-right leading-tight opacity-0 select-none drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]"
          >
            <span className="text-xl md:text-2xl lg:text-[2vw] lg:leading-tight font-delight font-semibold text-white tracking-tight whitespace-nowrap">
              Growth and
            </span>
            <span className="text-xl md:text-2xl lg:text-[2vw] lg:leading-tight font-delight font-semibold text-white tracking-tight whitespace-nowrap">
              Creative Agency
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Showcase;
