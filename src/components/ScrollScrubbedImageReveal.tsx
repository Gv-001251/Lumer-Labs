'use client';

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ScrollScrubbedImageRevealProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Scroll-scrubbed editorial image reveal.
 * Expands container width, sharpens border-radius from 24px to 0px,
 * and reverse-zooms the inner cover image from scale(1.18) to scale(1)
 * as the top of the frame travels from viewport bottom to viewport center.
 */
export function ScrollScrubbedImageReveal({
  src,
  alt,
  className = "",
}: ScrollScrubbedImageRevealProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const triggerEl = triggerRef.current;
    const wrapperEl = wrapperRef.current;
    const imageEl = imageRef.current;

    if (!triggerEl || !wrapperEl || !imageEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: "top bottom",
          end: "top center",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        wrapperEl,
        {
          width: "82%",
          maxWidth: "900px",
          borderRadius: "24px",
        },
        {
          width: "96%",
          maxWidth: "1280px",
          borderRadius: "0px",
          ease: "none",
        },
        0
      ).fromTo(
        imageEl,
        { scale: 1.18 },
        {
          scale: 1,
          ease: "none",
        },
        0
      );
    }, triggerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={triggerRef}
      className={`w-full flex justify-center ${className}`}
    >
      {/* Outer clipped editorial wrapper (fixed responsive height prevents mid-scroll layout shift) */}
      <div
        ref={wrapperRef}
        className="relative overflow-hidden bg-black h-[260px] sm:h-[360px] md:h-[460px] lg:h-[551px] mx-auto will-change-[width,max-width,border-radius]"
        style={{
          width: "82%",
          maxWidth: "900px",
          borderRadius: "24px",
        }}
      >
        {/* High-resolution full-bleed cover image */}
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          className="block w-full h-full object-cover object-center select-none pointer-events-none will-change-transform"
          style={{ transform: "scale(1.18)" }}
        />
      </div>
    </div>
  );
}

export default ScrollScrubbedImageReveal;
