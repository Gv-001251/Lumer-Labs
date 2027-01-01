'use client';

import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HugeiconsIcon } from "@hugeicons/react";
import { InstagramIcon, NewTwitterIcon, Linkedin02Icon } from "@hugeicons/core-free-icons";
import { usePathname, useRouter } from "next/navigation";
import { HoverRevealText } from "./HoverRevealText";
import { ContactSlide } from "./ContactSlide";
import { FooterLogo3D } from "./FooterLogo3D";

gsap.registerPlugin(ScrollTrigger);

const menuItems = [
  { label: "Home", index: "01", targetId: "hero" },
  { label: "About us", index: "02", targetId: "about" },
  { label: "Services", index: "03", targetId: "services" },
  { label: "How do we do", index: "04", targetId: "about" },
  { label: "Contact", index: "05", targetId: "work-together" },
];

export function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;

    if (!section || !content) return;

    const tween = gsap.fromTo(
      content,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      }
    );

    return () => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (id === "work-together") {
      setIsContactOpen(true);
      return;
    }

    if (pathname === "/") {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      if (id === "hero") {
        router.push("/");
      } else {
        router.push(`/#${id}`);
      }
    }
  };

  return (
    <footer
      ref={sectionRef}
      className={`relative w-full min-h-[100dvh] bg-black text-[#F5F5F7] pt-16 sm:pt-20 md:pt-24 pb-5 flex flex-col justify-between overflow-x-clip transition-all duration-300 ${
        isContactOpen ? "z-[9999]" : "z-30"
      }`}
      id="contact"
    >
      {/* Interactive 3D GLB Logo spanning full footer canvas so edges never clip */}
      <FooterLogo3D className="absolute inset-0 w-full h-full z-0" />

      {/* Main Content Area */}
      <div
        ref={contentRef}
        className="relative z-10 w-full flex-grow flex flex-col justify-between gap-8 md:gap-10 min-h-0"
      >
        {/* Top Info & Navigation Row */}
        <div className="w-full px-6 sm:px-8 md:px-14 flex flex-col md:flex-row justify-between items-start gap-8">
          {/* Left Column: Contact details and social icons */}
          <div className="flex flex-col items-start text-left">
            <a
              href="mailto:lumerlabs@gmail.com"
              className="text-2xl sm:text-3xl lg:text-[32px] font-delight font-medium text-white hover:opacity-80 transition-opacity duration-300 tracking-tight leading-tight"
              style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
            >
              lumerlabs@gmail.com
            </a>

            <a
              href="tel:+919025507436"
              className="text-xs sm:text-sm font-mono text-[#D1D1D6] hover:text-white tracking-wider mt-3 transition-colors duration-300"
            >
              +91 9025507436
            </a>

            <div className="text-xs sm:text-sm font-mono text-[#A1A1AA] leading-relaxed mt-3">
              Coimbatore,
              <br />
              Tamil Nadu, India
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-4 text-[#F5F5F7] mt-4">
              <a
                href="https://www.instagram.com/lumer_labs/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="hover:opacity-70 transition-opacity duration-300"
              >
                <HugeiconsIcon icon={InstagramIcon} size={18} />
              </a>
              <a
                href="https://x.com/lumerlabs"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="hover:opacity-70 transition-opacity duration-300"
              >
                <HugeiconsIcon icon={NewTwitterIcon} size={18} />
              </a>
              <a
                href="https://www.linkedin.com/in/lumerlabsglh/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="hover:opacity-70 transition-opacity duration-300"
              >
                <HugeiconsIcon icon={Linkedin02Icon} size={18} />
              </a>
            </div>
          </div>

          {/* Right Column: Monospace aligned Navigation Menu */}
          <div className="w-full md:w-auto flex md:justify-end">
            <nav className="flex flex-col gap-2.5 w-full md:w-[270px] font-mono">
              {menuItems.map((item, idx) => (
                <a
                  key={idx}
                  href={`#${item.targetId}`}
                  onClick={(e) => handleNavClick(e, item.targetId)}
                  className="flex justify-between items-center w-full py-0.5 text-sm sm:text-base font-normal text-[#F5F5F7] hover:text-white/70 transition-colors duration-300 group"
                >
                  <HoverRevealText text={item.label} className="tracking-normal" />
                  <span className="font-mono text-sm sm:text-base text-[#F5F5F7] tracking-wider group-hover:translate-x-1 transition-transform duration-300">
                    {item.index}
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom Area: Massive Full-Width Wordmark + Metadata */}
        <div className="w-full flex flex-col gap-3 mt-auto">
          {/* Gigantic LumerLabs Wordmark with Circled TM */}
          <div className="w-full px-3 sm:px-6 md:px-10 select-none overflow-x-clip flex justify-center">
            <div
              className="relative inline-flex items-start font-delight font-medium text-white leading-[0.95] tracking-[-0.03em] text-[14vw] sm:text-[13.5vw] lg:text-[min(13.5vw,195px)]"
              style={{ fontFamily: "'Delight', var(--font-delight), sans-serif" }}
            >
              <span>LumerLabs</span>
              <span
                className="mt-[1.1vw] ml-[0.4vw] w-[2.1vw] h-[2.1vw] max-w-[30px] max-h-[30px] min-w-[14px] min-h-[14px] rounded-full border border-white/85 flex items-center justify-center text-[0.75vw] font-delight font-medium leading-none tracking-tight select-none"
                aria-label="trademark"
              >
                TM
              </span>
            </div>
          </div>

          {/* Metadata Footer Row */}
          <div className="w-full px-6 sm:px-8 md:px-14 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#8E8E93]/70 font-mono tracking-wider pt-3 border-t border-white/10">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                const curtain = document.getElementById("page-transition-curtain");
                if (curtain) {
                  curtain.style.pointerEvents = "auto";
                  gsap.set(curtain, { yPercent: 100 });
                  gsap.to(curtain, {
                    yPercent: -100,
                    duration: 0.8,
                    ease: "power3.inOut",
                    onComplete: () => {
                      router.push("/privacy");
                    },
                  });
                } else {
                  router.push("/privacy");
                }
              }}
              className="hover:text-white transition-colors duration-300"
            >
              Privacy
            </a>

            <div>2026 © All rights reserved</div>

            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                const curtain = document.getElementById("page-transition-curtain");
                if (curtain) {
                  curtain.style.pointerEvents = "auto";
                  gsap.set(curtain, { yPercent: 100 });
                  gsap.to(curtain, {
                    yPercent: -100,
                    duration: 0.8,
                    ease: "power3.inOut",
                    onComplete: () => {
                      router.push("/terms");
                    },
                  });
                } else {
                  router.push("/terms");
                }
              }}
              className="hover:text-white transition-colors duration-300"
            >
              Terms and Conditions
            </a>
          </div>
        </div>
      </div>

      {/* Contact Drawer Slide Overlay */}
      <ContactSlide isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
    </footer>
  );
}
export default Footer;
