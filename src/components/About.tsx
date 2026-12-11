'use client';

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aboutImg from "../images/G1T553YWEAACtH2.jpg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const INTRO_LINES = [
  "We are a creative digital agency helping",
  "businesses build powerful brands, modern",
  "websites, and meaningful digital experiences.",
];

export function About() {
  const textRef = useRef<HTMLHeadingElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const textEl = textRef.current;
    const image = imageRef.current;
    const imageWrapper = imageWrapperRef.current;

    if (!textEl) return;

    const ctx = gsap.context(() => {
      // 1. Staggered description text scroll-highlight animation
      const words = textEl.querySelectorAll(".highlight-word");
      if (words.length > 0) {
        gsap.timeline({
          scrollTrigger: {
            trigger: textEl,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.5,
          },
        }).fromTo(
          words,
          { color: "rgba(255, 255, 255, 0.2)" },
          {
            color: "rgba(255, 255, 255, 1)",
            stagger: 0.1,
            ease: "none",
          }
        );
      }

      // 2. Parallax scroll effect for the wide banner image
      if (image && imageWrapper) {
        gsap.fromTo(
          image,
          { yPercent: -15 },
          {
            yPercent: 15,
            ease: "none",
            scrollTrigger: {
              trigger: imageWrapper,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="relative w-full bg-black text-white flex flex-col items-center overflow-hidden z-30"
      id="about"
    >
      {/* 1440 x 1024 Reference Canvas Container */}
      <div className="relative w-full max-w-[1440px] lg:h-[1024px] flex flex-col justify-between items-center box-border pt-16 sm:pt-24 lg:pt-[159.676px] pb-6 lg:pb-[18px]">
        {/* Intro Statement: Position x: 214.434px, y: 159.676px | Dimensions: 1011.133 x 138px */}
        <div className="w-full flex justify-center px-4 sm:px-6">
          <h2
            ref={textRef}
            className="w-full max-w-[1011.133px] font-delight font-semibold text-[22px] sm:text-[28px] md:text-[32px] lg:text-[36px] leading-[1.3] lg:leading-[46px] text-center select-none"
            style={{
              fontFamily: "'Delight', var(--font-delight), sans-serif",
              letterSpacing: "0px",
            }}
          >
            {INTRO_LINES.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {line.split(" ").map((word, wordIdx) => (
                  <React.Fragment key={wordIdx}>
                    <span
                      className="highlight-word inline-block"
                      style={{ color: "rgba(255, 255, 255, 0.2)" }}
                    >
                      {word}
                    </span>
                    {" "}
                  </React.Fragment>
                ))}
                {lineIdx < INTRO_LINES.length - 1 && (
                  <br className="hidden md:inline" />
                )}
              </React.Fragment>
            ))}
          </h2>
        </div>

        {/* Bottom Area: Brand & Copyright Row + Large Image Container */}
        <div className="w-full flex flex-col items-center mt-12 sm:mt-16 lg:mt-[110.47px]">
          {/* Brand & Copyright Row: y: 408.146px */}
          <div className="w-full max-w-[1440px] flex justify-between items-end px-4 sm:px-6 md:px-10 lg:pl-[61.184px] lg:pr-[65.516px] mb-3 lg:mb-[13.854px]">
            {/* Brand text + trademark: x: 61.184px, box: 137 x 33px | ™ mark: x: 194.852px, y: 403px, 14 x 13px */}
            <div className="flex items-start select-none">
              <span
                className="font-delight font-semibold text-xl sm:text-[22px] lg:text-[20px] text-white leading-tight lg:leading-[33px] tracking-normal"
                style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
              >
                LumerLabs
              </span>
              <span
                className="font-delight font-semibold text-[10px] sm:text-[11px] lg:text-[13px] text-white leading-none -mt-[2px] ml-[1.5px] select-none"
                style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
                aria-label="trademark"
              >
                ™
              </span>
            </div>

            {/* Copyright text: x: 1195.484px, box: 179 x 29px */}
            <div
              className="font-delight font-semibold text-sm sm:text-base lg:text-[20px] text-white leading-tight lg:leading-[29px] tracking-normal select-none"
              style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
            >
              ©2025 - 2026
            </div>
          </div>

          {/* Large Image Container: x: 23px, y: 455px, size: 1394 x 551px, border radius: 41px */}
          <div className="w-full flex justify-center px-3 sm:px-4 lg:px-[23px]">
            <div
              ref={imageWrapperRef}
              className="relative w-full max-w-[1394px] h-[280px] sm:h-[380px] md:h-[460px] lg:h-[551px] rounded-[24px] sm:rounded-[32px] lg:rounded-[41px] overflow-hidden bg-black"
            >
              {/* Original crop: left: -17.5px; top: -8.75px; width: 1429px; height: 800.868px */}
              <img
                ref={imageRef}
                src={aboutImg.src}
                alt="Lumer Labs Universe"
                className="absolute select-none pointer-events-none max-w-none will-change-transform"
                style={{
                  left: "-1.25538%",
                  top: "-1.58802%",
                  width: "102.51076%",
                  height: "145.3481%",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
