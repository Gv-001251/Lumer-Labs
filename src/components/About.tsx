'use client';

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aboutImg from "../images/G1T553YWEAACtH2.jpg";
import { ScrollScrubbedImageReveal } from "./ScrollScrubbedImageReveal";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ABOUT_PARAGRAPHS = [
  "At Lumer Labs, we turn ideas into impactful digital experiences.",
  "We are a creative technology and digital solutions company driven by innovation, creativity, and a passion for building things that make a difference.",
  "From crafting powerful brand identities and engaging digital content to developing intelligent software, AI-powered solutions, and scalable digital platforms, we help businesses transform their ideas into reality.",
];

export function About() {
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const textEl = textRef.current;

    if (!textEl) return;

    const ctx = gsap.context(() => {
      // Staggered description text scroll-highlight animation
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
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="relative w-full bg-black text-white flex flex-col items-center z-30"
      id="about"
    >
      {/* About Us Editorial Copy */}
      <div className="w-full max-w-[1440px] px-4 sm:px-6 pt-24 sm:pt-32 lg:pt-40 pb-20 sm:pb-28 lg:pb-36 flex justify-center">
        <div
          ref={textRef}
          className="w-full max-w-[1011.133px] flex flex-col gap-5 sm:gap-6 lg:gap-7 font-delight font-semibold text-[18px] sm:text-[22px] md:text-[24px] lg:text-[27px] leading-[1.35] lg:leading-[1.33] text-left select-none"
          style={{
            fontFamily: "'Delight', var(--font-delight), sans-serif",
            letterSpacing: "0px",
          }}
        >
          {ABOUT_PARAGRAPHS.map((paragraph, pIdx) => (
            <p key={pIdx} className="m-0">
              {paragraph.split(" ").map((word, wordIdx) => (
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
            </p>
          ))}
        </div>
      </div>

      {/* Dedicated Full-Width Spacer + Scroll-Scrubbed Image Reveal */}
      <div className="w-full mt-8 sm:mt-14 lg:mt-20 pb-20 sm:pb-28 lg:pb-36">
        <ScrollScrubbedImageReveal
          src={aboutImg.src}
          alt="Lumer Labs Universe"
        />
      </div>
    </section>
  );
}

export default About;
