'use client';

import React, { useRef, useEffect, useState, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HoverRevealText } from "./HoverRevealText";
import FlexCarousel, { type FlexCarouselItem } from "./FlexCarousel";

import aiAutomationImg from "@/images/ai_automation.png";
import appDevImg from "@/images/Futuristic Visor Portrait.png";
import brandingImg from "@/images/branding.jpg";
import graphicImg from "@/images/graphic_designing.png";
import seoImg from "@/images/seo.jpg";
import videoImg from "@/images/videography.jpg";
import webDevImg from "@/images/web_development.jpg";

gsap.registerPlugin(ScrollTrigger);

interface ServiceEntry {
  title: string;
  subtitle: string;
  desc: string;
  src: string;
  alt: string;
}

const services: ServiceEntry[] = [
  {
    title: "AI Business Automation",
    subtitle: "Workflows & Intelligent Systems",
    desc: "Reduce manual work and improve efficiency with intelligent automation solutions. We connect your tools, automate repetitive tasks, and create workflows that help your business operate more efficiently.",
    src: aiAutomationImg.src,
    alt: "AI Business Automation visual",
  },
  {
    title: "App Development",
    subtitle: "Mobile & Cross-Platform Apps",
    desc: "Develop powerful mobile applications that deliver a smooth user experience across devices. We create scalable apps designed to improve customer engagement, streamline operations, and support business growth.",
    src: appDevImg.src,
    alt: "App Development visual",
  },
  {
    title: "Brand Identity Design",
    subtitle: "Logos & Brand Guidelines",
    desc: "Build a brand that looks professional, memorable, and consistent across every customer touchpoint. From logo creation to complete brand guidelines, we design visual identities that help your business stand out and build trust.",
    src: brandingImg.src,
    alt: "Brand Identity Design visual",
  },
  {
    title: "Graphic Designing",
    subtitle: "Visual Collateral & Print Assets",
    desc: "Create stunning visual assets that command attention and communicate your brand's message effectively. From brand guidelines to modern marketing collateral, we shape cohesive visual experiences across all touchpoints.",
    src: graphicImg.src,
    alt: "Graphic Designing visual",
  },
  {
    title: "SEO and Growth",
    subtitle: "Search Visibility & Qualified Traffic",
    desc: "Help more customers discover your business online through proven search optimization strategies. We improve your visibility, attract qualified traffic, and support sustainable growth.",
    src: seoImg.src,
    alt: "SEO and Growth visual",
  },
  {
    title: "Video and Media",
    subtitle: "Visual Storytelling & Film",
    desc: "Through still images or moving media, tell your story visually. From the first frame through the edited video, we capture and highlight your brand's vision with professional cinematic output.",
    src: videoImg.src,
    alt: "Video and Media visual",
  },
  {
    title: "Web Development",
    subtitle: "Fast, Scalable Web Platforms",
    desc: "Build fast, secure, and scalable websites tailored to your business needs. Whether you're launching a company website, customer portal, or e-commerce platform, we develop solutions that perform reliably and support long-term growth.",
    src: webDevImg.src,
    alt: "Web Development visual",
  },
];

export function Services() {
  const router = useRouter();
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [displayedIndex, setDisplayedIndex] = useState<number | null>(null);

  const carouselItems: FlexCarouselItem[] = useMemo(
    () =>
      services.map((service) => ({
        src: service.src,
        alt: service.alt,
        title: service.title,
        subtitle: service.subtitle,
      })),
    []
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const headingWords = section.querySelectorAll(".word-inner-heading");
    const headingTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 80%",
        once: true,
      },
    });

    headingTl.fromTo(
      headingWords,
      { y: "115%", rotate: 2 },
      {
        y: "0%",
        rotate: 0,
        duration: 1.0,
        ease: "power4.out",
        stagger: 0.08,
      }
    );

    return () => {
      if (headingTl.scrollTrigger) headingTl.scrollTrigger.kill();
      headingTl.kill();
    };
  }, []);

  // Smooth GSAP reveal / dismiss choreography for clicked service description
  useEffect(() => {
    const panel = detailRef.current;
    if (!panel) return;

    gsap.killTweensOf(panel);

    if (selectedIndex !== null) {
      setDisplayedIndex(selectedIndex);
      gsap.fromTo(
        panel,
        { opacity: 0, y: 14, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.65,
          ease: "power3.out",
          overwrite: true,
        }
      );
    } else {
      gsap.to(panel, {
        opacity: 0,
        y: 10,
        filter: "blur(4px)",
        duration: 0.38,
        ease: "power2.inOut",
        overwrite: true,
        onComplete: () => setDisplayedIndex(null),
      });
    }
  }, [selectedIndex]);

  const navigateToServices = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    const curtain = document.getElementById("page-transition-curtain");
    if (curtain) {
      curtain.style.pointerEvents = "auto";
      gsap.to(curtain, {
        yPercent: -100,
        duration: 0.8,
        ease: "power3.inOut",
        onComplete: () => {
          router.push("/services");
        },
      });
    } else {
      router.push("/services");
    }
  };

  const titleText = "OUR SERVICES";
  const displayedService = displayedIndex !== null ? services[displayedIndex] : null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-black text-[#F5F5F7] px-6 sm:px-8 md:px-16 pt-20 pb-12 md:pt-24 md:pb-16 flex flex-col justify-between overflow-hidden border-t border-[#1c1c1e]/40 z-30"
      id="services"
    >
      <div className="w-full flex flex-col justify-between h-full max-w-7xl mx-auto flex-grow gap-4">
        {/* Top Header Row */}
        <div className="w-full flex justify-between items-end pb-4 border-b border-[#1c1c1e]/15">
          <h2
            ref={headingRef}
            className="text-4xl md:text-6xl font-primary font-semibold tracking-tight uppercase select-none text-left"
          >
            {titleText.split(" ").map((word, idx) => (
              <span
                key={idx}
                className="word-mask mr-[0.25em] py-[0.1em] -my-[0.1em] inline-block overflow-hidden"
              >
                <span className="word-inner-heading word-inner inline-block transform origin-left">
                  {word}
                </span>
              </span>
            ))}
          </h2>

          <Link
            href="/services"
            onClick={navigateToServices}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-[#1c1c1e] text-xs font-sans uppercase tracking-widest text-[#8E8E93] hover:text-white hover:border-white/50 hover:bg-[#121214]/50 transition-all duration-300 transform active:scale-95 select-none shrink-0 cursor-pointer mb-2"
          >
            <HoverRevealText text="Know More" className="tracking-wide" />
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* FlexCarousel Showcase */}
        <div className="w-full relative flex-grow flex flex-col justify-center">
          <div className="w-full h-[420px] sm:h-[490px] md:h-[530px] relative">
            <FlexCarousel
              items={carouselItems}
              preset="liquid"
              intro="rise"
              cardHeight={0.5}
              gap={12}
              radius={12}
              squeeze={0.2}
              focusOnClick
              captions
              lensWidth={0.83}
              roundness={0.4}
              captureWheel={false}
              onFocusChange={(focused, index) => {
                setSelectedIndex(focused && index >= 0 ? index : null);
              }}
              onSelect={(index) => {
                setSelectedIndex(index);
              }}
            />
          </div>

          {/* Minimal Editorial Description & Redirect Action */}
          <div className="w-full min-h-[96px] flex items-center justify-center pt-2">
            <div
              ref={detailRef}
              className="w-full max-w-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 sm:gap-8 opacity-0"
              style={{
                pointerEvents: selectedIndex !== null ? "auto" : "none",
              }}
            >
              {displayedService && (
                <>
                  <p className="font-delight font-normal text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#D1D1D6] text-left border-l border-white/15 pl-4 sm:pl-5 max-w-xl">
                    {displayedService.desc}
                  </p>

                  <Link
                    href="/services"
                    onClick={navigateToServices}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-sans font-semibold text-xs uppercase tracking-wider hover:bg-neutral-200 transition-all duration-300 transform hover:scale-[1.03] active:scale-95 shrink-0 cursor-pointer"
                  >
                    <HoverRevealText text="View Service" className="tracking-wide" />
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export default Services;
