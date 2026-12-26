'use client';

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight, X, FileText, CheckCircle, Upload, Trash2, ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LenisProvider } from "@/components/LenisProvider";
import { HoverRevealText } from "@/components/HoverRevealText";

/**
 * Resize and encode an uploaded image file to a JPEG data URI so payloads stay
 * compact and remain compatible with @react-pdf/renderer (even from iOS HEIC/WebP).
 */
function compressImageToDataUri(file: File, maxDimension = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Could not process image."));
          return;
        }

        // Fill dark background for transparent PNGs converted to JPEG
        ctx.fillStyle = "#070708";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUri = canvas.toDataURL("image/jpeg", quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUri);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read image "${file.name}". Please use PNG or JPG.`));
    };

    img.src = objectUrl;
  });
}

const logoTypeOptions = [
  "Wordmark (Logotype)",
  "Lettermark",
  "Combination Mark",
  "Symbol/Icon",
  "Emblem",
  "Mascot",
  "Not sure"
];

const categorySections = [
  { id: "contact-details", label: "Contact Details" },
  { id: "brand-overview", label: "Brand Overview" },
  { id: "brand-strategy", label: "Brand Strategy" },
  { id: "target-audience", label: "Target Audience" },
  { id: "personality-perception", label: "Personality & Tone" },
  { id: "logo-goals", label: "Logo Goals" },
  { id: "design-preferences", label: "Design Preferences" },
  { id: "competitor-inspiration", label: "Competitors & Inspiration" }
];

export function LogoBriefClient() {
  const curtainRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("contact-details");

  // Client & Brand State
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [brandName, setBrandName] = useState("");
  const [brandServices, setBrandServices] = useState("");
  const [motivation, setMotivation] = useState("");
  const [slogan, setSlogan] = useState("");

  // Strategy State
  const [missionStatement, setMissionStatement] = useState("");
  const [mission, setMission] = useState("");
  const [vision, setVision] = useState("");
  const [values, setValues] = useState("");
  const [strengths, setStrengths] = useState("");

  // Audience State
  const [targetAudience, setTargetAudience] = useState("");
  const [targetAge, setTargetAge] = useState("");
  const [targetAttract, setTargetAttract] = useState("");

  // Personality State
  const [emotions, setEmotions] = useState("");
  const [keywords, setKeywords] = useState("");
  const [style, setStyle] = useState(""); // Traditional or Modern
  const [tone, setTone] = useState(""); // Friendly or Corporate
  const [audienceType, setAudienceType] = useState(""); // B2C or B2B

  // Goals State
  const [logoGoals, setLogoGoals] = useState("");
  const [logoSuccess, setLogoSuccess] = useState("");

  // Preferences State
  const [colors, setColors] = useState("");
  const [colorPrefs, setColorPrefs] = useState("");
  const [typoPrefs, setTypoPrefs] = useState("");
  const [logoType, setLogoType] = useState(""); // wordmark, lettermark...

  // Competitor State
  const [competitors, setCompetitors] = useState("");
  const [inspiration, setInspiration] = useState("");
  const [links, setLinks] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  // Base64 logo uploads array
  const [uploadedLogos, setUploadedLogos] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Status & Download Modal States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
  const [submittedBrandName, setSubmittedBrandName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. Initial mounting check (bypass if visited, lock scroll if not)
  useEffect(() => {
    // Page transition curtain animation (slides up/out of the top)
    if (curtainRef.current) {
      gsap.fromTo(
        curtainRef.current,
        { yPercent: 0 },
        {
          yPercent: -100,
          duration: 0.8,
          ease: "power3.inOut",
        }
      );
    }

    // Animate global Header into view
    gsap.to("header", {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: 0.6,
      delay: 0.3,
      ease: "power2.out",
    });

    // Content reveal animation
    gsap.fromTo(
      ".reveal-up",
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }
    );
  }, []);

  // 2. Draft Persistence: Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedBrief = localStorage.getItem("lumerlabs_logo_brief_draft");
      if (savedBrief) {
        try {
          const draft = JSON.parse(savedBrief);
          setClientName(draft.clientName || "");
          setClientEmail(draft.clientEmail || "");
          setBrandName(draft.brandName || "");
          setBrandServices(draft.brandServices || "");
          setMotivation(draft.motivation || "");
          setSlogan(draft.slogan || "");
          setMissionStatement(draft.missionStatement || "");
          setMission(draft.mission || "");
          setVision(draft.vision || "");
          setValues(draft.values || "");
          setStrengths(draft.strengths || "");
          setTargetAudience(draft.targetAudience || "");
          setTargetAge(draft.targetAge || "");
          setTargetAttract(draft.targetAttract || "");
          setEmotions(draft.emotions || "");
          setKeywords(draft.keywords || "");
          setStyle(draft.style || "");
          setTone(draft.tone || "");
          setAudienceType(draft.audienceType || "");
          setLogoGoals(draft.logoGoals || "");
          setLogoSuccess(draft.logoSuccess || "");
          setColors(draft.colors || "");
          setColorPrefs(draft.colorPrefs || "");
          setTypoPrefs(draft.typoPrefs || "");
          setLogoType(draft.logoType || "");
          setCompetitors(draft.competitors || "");
          setInspiration(draft.inspiration || "");
          setLinks(draft.links || "");
          setAdditionalInfo(draft.additionalInfo || "");
          setUploadedLogos(draft.uploadedLogos || []);
        } catch (e) {
          console.error("Failed to parse brief questionnaire draft:", e);
        }
      }
    }
  }, []);

  // 3. Draft Persistence: Save values on change
  useEffect(() => {
    if (typeof window !== "undefined") {
      const draft = {
        clientName,
        clientEmail,
        brandName,
        brandServices,
        motivation,
        slogan,
        missionStatement,
        mission,
        vision,
        values,
        strengths,
        targetAudience,
        targetAge,
        targetAttract,
        emotions,
        keywords,
        style,
        tone,
        audienceType,
        logoGoals,
        logoSuccess,
        colors,
        colorPrefs,
        typoPrefs,
        logoType,
        competitors,
        inspiration,
        links,
        additionalInfo,
        uploadedLogos
      };
      try {
        localStorage.setItem("lumerlabs_logo_brief_draft", JSON.stringify(draft));
      } catch (err) {
        console.warn("Unable to persist logo brief draft locally:", err);
      }
    }
  }, [
    clientName, clientEmail, brandName, brandServices, motivation, slogan,
    missionStatement, mission, vision, values, strengths,
    targetAudience, targetAge, targetAttract,
    emotions, keywords, style, tone, audienceType,
    logoGoals, logoSuccess,
    colors, colorPrefs, typoPrefs, logoType,
    competitors, inspiration, links, additionalInfo, uploadedLogos
  ]);

  // Section Tracking Scroll Observer
  useEffect(() => {
    const handleScroll = () => {
      const offsets = categorySections.map((sec) => {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          return { id: sec.id, top: Math.abs(rect.top - 120) };
        }
        return { id: sec.id, top: Infinity };
      });

      const closest = offsets.reduce((prev, curr) => (curr.top < prev.top ? curr : prev));
      if (closest.id && closest.top < 300) {
        setActiveSection(closest.id);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Drag and Drop Upload logic
  const processFiles = async (files: FileList) => {
    const fileArray = Array.from(files);

    if (uploadedLogos.length + fileArray.length > 3) {
      alert("You can upload a maximum of 3 reference images.");
      return;
    }

    const processed: string[] = [];
    for (const file of fileArray) {
      if (!file.type.startsWith("image/") && !/\.(png|jpe?g|webp|heic|heif)$/i.test(file.name)) {
        alert("Please upload only image files.");
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert(`File ${file.name} exceeds the 10MB size limit.`);
        continue;
      }

      try {
        const compressedUri = await compressImageToDataUri(file);
        processed.push(compressedUri);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : `Could not process ${file.name}.`;
        alert(msg);
      }
    }

    if (processed.length > 0) {
      setUploadedLogos((prev) => [...prev, ...processed].slice(0, 3));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const removeLogo = (index: number) => {
    const newLogos = [...uploadedLogos];
    newLogos.splice(index, 1);
    setUploadedLogos(newLogos);
  };

  // Form Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!clientName || !clientEmail || !brandName) {
      setSubmitError("Please fill out all required fields: Contact Name, Email, and Brand Name.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const briefData = {
        clientName,
        clientEmail,
        brandName,
        brandServices,
        motivation,
        slogan,
        missionStatement,
        mission,
        vision,
        values,
        strengths,
        targetAudience,
        targetAge,
        targetAttract,
        emotions,
        keywords,
        style,
        tone,
        audienceType,
        logoGoals,
        logoSuccess,
        colors,
        colorPrefs,
        typoPrefs,
        logoType,
        competitors,
        inspiration,
        links,
        additionalInfo,
        uploadedLogos
      };

      const response = await fetch("/api/logo-brief", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(briefData),
      });

      if (response.status === 413) {
        setSubmitError("Uploaded reference images are too large to send. Please remove or use smaller images.");
        return;
      }

      let result: { success?: boolean; pdfBase64?: string; error?: string } | null = null;
      try {
        result = await response.json();
      } catch {
        setSubmitError(`Server error (${response.status}). Please try again in a moment.`);
        return;
      }

      if (response.ok && result?.success && result.pdfBase64) {
        setSubmittedBrandName(brandName);
        setPdfBase64(result.pdfBase64);
        setIsModalOpen(true);

        // Reset local draft storage & form inputs
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("lumerlabs_logo_brief_draft");
          } catch {}
        }
        setClientName("");
        setClientEmail("");
        setBrandName("");
        setBrandServices("");
        setMotivation("");
        setSlogan("");
        setMissionStatement("");
        setMission("");
        setVision("");
        setValues("");
        setStrengths("");
        setTargetAudience("");
        setTargetAge("");
        setTargetAttract("");
        setEmotions("");
        setKeywords("");
        setStyle("");
        setTone("");
        setAudienceType("");
        setLogoGoals("");
        setLogoSuccess("");
        setColors("");
        setColorPrefs("");
        setTypoPrefs("");
        setLogoType("");
        setCompetitors("");
        setInspiration("");
        setLinks("");
        setAdditionalInfo("");
        setUploadedLogos([]);
      } else {
        setSubmitError(result?.error || "Failed to submit logo brief. Please check your data.");
      }
    } catch (err: unknown) {
      console.error("Logo brief submit error:", err);
      setSubmitError("Unable to reach the server. Please check your internet connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfBase64) return;
    const byteCharacters = atob(pdfBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const nameForFile = submittedBrandName || brandName;
    link.download = `logo_brief_${nameForFile ? nameForFile.toLowerCase().replace(/[^a-z0-9]+/g, '_') : 'draft'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <LenisProvider>
      <div className="relative min-h-screen bg-[#070708] text-[#F5F5F7] antialiased">
        <Header />

        <main ref={containerRef} className="w-full relative z-10 pt-32 pb-24">
          <div className="max-w-6xl mx-auto px-8 md:px-16 flex flex-col gap-8 reveal-up">

            {/* Page Header Titles */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 border-b border-[#1c1c1e] pb-10">
              <div className="text-left">
                <h1 className="text-4xl md:text-5xl font-primary font-bold text-white tracking-tight">
                  Logo Brief Questionnaire
                </h1>
                <p className="text-white/60 font-sans font-light text-sm max-w-2xl mt-4 leading-relaxed">
                  The following questions are designed to help us clearly understand your business, strategy, and design preferences. Give as much information as you can to ensure we design the perfect logo representing your brand values.
                </p>
              </div>
              <div className="flex shrink-0">
                <a
                  href="/services"
                  className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-[#ffffff] hover:text-white uppercase transition-all duration-300"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Services</span>
                </a>
              </div>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-8 items-start">

              {/* Sticky Progress List Left */}
              <div className="hidden lg:block lg:col-span-3 shrink-0 sticky top-28 self-start">
                <div className="bg-[#0b0b0d]/50 backdrop-blur-md rounded-2xl p-6 border border-[#1c1c1e]/50 text-left">
                  <h3 className="font-primary text-[10px] font-bold uppercase tracking-widest text-white/50 mb-6">
                    Categories
                  </h3>
                  <ul className="flex flex-col gap-4">
                    {categorySections.map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          onClick={(e) => handleScrollTo(e, sec.id)}
                          className={`text-[11px] uppercase tracking-wider transition-all duration-300 ${activeSection === sec.id
                              ? "text-white font-semibold"
                              : "text-[#ffffff] hover:text-white"
                            }`}
                        >
                          {sec.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Questionnaire Form Right */}
              <div className="lg:col-span-9 w-full">
                <form onSubmit={handleSubmit} className="flex flex-col gap-16 text-left">

                  {/* Category: Contact Details */}
                  <div id="contact-details" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      Contact Details
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        disabled={isSubmitting}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        disabled={isSubmitting}
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Category: Company & Brand Overview */}
                  <div id="brand-overview" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      1. Company & Brand Overview
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        1. What is your brand name and the meaning of the name? *
                      </label>
                      <input
                        type="text"
                        required
                        disabled={isSubmitting}
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        2. What services or products does your brand provide?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={brandServices}
                        onChange={(e) => setBrandServices(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        3. Why was your company started and what was the motivation?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={motivation}
                        onChange={(e) => setMotivation(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        4. Do you have a strapline or slogan that goes along with your logo?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={slogan}
                        onChange={(e) => setSlogan(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Category: Brand Strategy */}
                  <div id="brand-strategy" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      2. Brand Strategy
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        5. What is your brand's mission statement?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={missionStatement}
                        onChange={(e) => setMissionStatement(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        6. What is your brand's mission?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={mission}
                        onChange={(e) => setMission(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        7. What is your vision for the company?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={vision}
                        onChange={(e) => setVision(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        8. What are your brand values?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={values}
                        onChange={(e) => setValues(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        9. What are the strengths of your brand?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={strengths}
                        onChange={(e) => setStrengths(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Category: Target Audience */}
                  <div id="target-audience" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      3. Target Audience
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        10. Who is your primary target audience?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        11. What’s your target audience age group?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={targetAge}
                        onChange={(e) => setTargetAge(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        12. What is it about your brand that attracts your target audience?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={targetAttract}
                        onChange={(e) => setTargetAttract(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Category: Brand Personality & Perception */}
                  <div id="personality-perception" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      4. Brand Personality & Perception
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        13. What emotions should your brand evoke?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={emotions}
                        onChange={(e) => setEmotions(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        14. What three words would you like your target audience to think of when they look at your logo?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    {/* Personality choices: Pills */}
                    <div className="flex flex-col gap-4 mt-2">
                      {/* Choice 1: Traditional vs Modern */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                          15. Traditional or Modern?
                        </span>
                        <div className="flex gap-3">
                          {["Traditional", "Modern"].map((val) => (
                            <button
                              key={val}
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => setStyle(val)}
                              className={`px-6 py-2 rounded-full border text-xs font-sans tracking-wide transition-all duration-300 disabled:opacity-50 ${style === val
                                  ? "bg-white text-black border-white font-semibold cursor-pointer"
                                  : "border-[#1c1c1e] text-[#ffffff] hover:border-white/30 hover:text-white cursor-pointer"
                                }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Choice 2: Friendly or Corporate */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                          16. Friendly or Corporate?
                        </span>
                        <div className="flex gap-3">
                          {["Friendly", "Corporate"].map((val) => (
                            <button
                              key={val}
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => setTone(val)}
                              className={`px-6 py-2 rounded-full border text-xs font-sans tracking-wide transition-all duration-300 disabled:opacity-50 ${tone === val
                                  ? "bg-white text-black border-white font-semibold cursor-pointer"
                                  : "border-[#1c1c1e] text-[#ffffff] hover:border-white/30 hover:text-white cursor-pointer"
                                }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Choice 3: B2C or B2B */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                          17. Consumer (B2C) or Trade (B2B)?
                        </span>
                        <div className="flex gap-3">
                          {["Consumer (B2C)", "Trade (B2B)"].map((val) => (
                            <button
                              key={val}
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => setAudienceType(val)}
                              className={`px-6 py-2 rounded-full border text-xs font-sans tracking-wide transition-all duration-300 disabled:opacity-50 ${audienceType === val
                                  ? "bg-white text-black border-white font-semibold cursor-pointer"
                                  : "border-[#1c1c1e] text-[#ffffff] hover:border-white/30 hover:text-white cursor-pointer"
                                }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Category: Logo Goals */}
                  <div id="logo-goals" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      5. Logo Goals
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        18. What do you want the logo to accomplish?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={logoGoals}
                        onChange={(e) => setLogoGoals(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        19. In your opinion, what defines a successful logo?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={logoSuccess}
                        onChange={(e) => setLogoSuccess(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Category: Logo Design Preferences */}
                  <div id="design-preferences" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      6. Logo Design Preferences
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        20. Do you have any colors in mind for your logo?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={colors}
                        onChange={(e) => setColors(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        21. What are your color preferences?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={colorPrefs}
                        onChange={(e) => setColorPrefs(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        22. What are your typography preferences?
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={typoPrefs}
                        onChange={(e) => setTypoPrefs(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    {/* Logo type pills choices */}
                    <div className="flex flex-col gap-3">
                      <span className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        23. Are you looking for an icon or typeface as your logo?
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {logoTypeOptions.map((opt) => {
                          const isSelected = logoType === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => setLogoType(opt)}
                              className={`px-4 py-2 rounded-full border text-xs font-sans tracking-wide transition-all duration-300 disabled:opacity-50 ${isSelected
                                  ? "bg-white text-black border-white font-semibold cursor-pointer"
                                  : "border-[#1c1c1e] text-[#ffffff] hover:border-white/30 hover:text-white cursor-pointer"
                                }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Category: Competitor & Inspiration */}
                  <div id="competitor-inspiration" className="scroll-mt-32 flex flex-col gap-6">
                    <h2 className="text-xl font-primary font-bold text-white uppercase tracking-wider border-b border-[#1c1c1e]/50 pb-2">
                      7. Competitor & Inspiration
                    </h2>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        24. Who are your competitors?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={competitors}
                        onChange={(e) => setCompetitors(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        25. When looking at other brands' logos, which do you like and why?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={inspiration}
                        onChange={(e) => setInspiration(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[80px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>

                    {/* Logo references drag and drop files upload */}
                    <div className="flex flex-col gap-3">
                      <span className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        Upload logos you like (Max 3, up to 10MB each)
                      </span>

                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`w-full py-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${isDragging ? "border-white bg-[#0b0b0d]/80" : "border-[#1c1c1e] bg-[#0b0b0d]/30"
                          }`}
                      >
                        <Upload className="w-8 h-8 text-[#ffffff]" />
                        <div className="flex flex-col gap-1 text-center">
                          <p className="text-xs text-white">Drag & drop files or click to browse</p>
                          <p className="text-[10px] text-[#ffffff]">Supports PNG, JPG, JPEG, WebP up to 10MB (auto-optimized)</p>
                        </div>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          disabled={isSubmitting}
                          onChange={handleFileUpload}
                          className="hidden"
                          id="logo-upload-input"
                        />
                        <label
                          htmlFor="logo-upload-input"
                          className="px-5 py-2 rounded-full border border-[#1c1c1e] hover:border-white/50 text-[10px] uppercase font-mono font-medium tracking-wider text-[#ffffff] hover:text-white cursor-pointer transition-colors"
                        >
                          Choose Files
                        </label>
                      </div>

                      {/* Display thumbnail previews of uploaded base64 images */}
                      {uploadedLogos.length > 0 && (
                        <div className="grid grid-cols-3 gap-4 mt-3">
                          {uploadedLogos.map((logo, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#1c1c1e] bg-[#0b0b0d] group">
                              <img src={logo} alt={`Preview ${idx + 1}`} className="w-full h-full object-contain p-2" />
                              <button
                                type="button"
                                onClick={() => removeLogo(idx)}
                                disabled={isSubmitting}
                                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-rose-600/90 text-white transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 mt-3">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        Paste Pinterest, Behance, or Dribbble links
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={links}
                        onChange={(e) => setLinks(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Additional Info Section */}
                  <div className="flex flex-col gap-6 border-t border-[#1c1c1e]/40 pt-10">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs uppercase tracking-widest text-[#ffffff] font-mono">
                        Is there anything else you'd like us to know about your brand or logo?
                      </label>
                      <textarea
                        disabled={isSubmitting}
                        value={additionalInfo}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        className="w-full bg-transparent border-b border-[#1c1c1e] py-3 text-white font-sans text-sm focus:border-white outline-none transition-colors min-h-[100px] resize-y disabled:opacity-50"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Error display */}
                  {submitError && (
                    <div className="text-rose-400 text-xs font-mono font-medium tracking-wide text-left p-4 border border-rose-500/20 bg-rose-500/5 rounded-2xl">
                      {submitError}
                    </div>
                  )}

                  {/* Submit Button Row */}
                  <div className="w-full pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-4 rounded-full font-sans font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 transform active:scale-[0.99] ${isSubmitting
                          ? "bg-neutral-800 text-neutral-500 border border-neutral-700 cursor-not-allowed"
                          : "bg-white hover:bg-neutral-200 text-black hover:scale-[1.01] cursor-pointer"
                        }`}
                    >
                      {isSubmitting ? (
                        <span className="font-mono text-xs tracking-widest uppercase">Submitting Brief...</span>
                      ) : (
                        <>
                          <HoverRevealText
                            text="Submit Logo Brief"
                            className="tracking-wide"
                          />
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>

            </div>
          </div>
        </main>

        <Footer />

        {/* Modal Popup for download */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center px-4">
            {/* Dark blur overlay */}
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal Box */}
            <div className="relative bg-[#0b0b0d] border border-[#1c1c1e] rounded-[32px] p-8 max-w-md w-full text-center flex flex-col gap-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <CheckCircle className="w-8 h-8 animate-bounce" />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-2xl font-primary font-bold text-white uppercase tracking-tight">
                  Brief Submitted!
                </h3>
                <p className="text-sm font-sans font-light leading-relaxed text-[#ffffff]">
                  Your logo questionnaire details have been compiled and sent to the Lumer Labs creative team. You can download a copy of your PDF brief below.
                </p>
              </div>

              <div className="flex flex-col gap-3 mt-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full py-4 rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-bold text-sm tracking-wide transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                >
                  <FileText className="w-4 h-4" />
                  <span>Make a Copy</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    window.location.href = "/services";
                  }}
                  className="w-full py-4 rounded-full border border-[#1c1c1e] hover:border-white/50 hover:bg-[#121214]/50 text-xs font-mono uppercase tracking-widest text-[#ffffff] hover:text-white transition-all duration-300 cursor-pointer"
                >
                  Return to Services
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Transition Curtain */}
        <div
          ref={curtainRef}
          id="page-transition-curtain"
          className="fixed inset-0 w-full h-full bg-[#070708] z-[99999] pointer-events-none transform translate-y-0"
        />
      </div>
    </LenisProvider>
  );
}
