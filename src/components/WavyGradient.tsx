'use client';

import React from 'react';

export function WavyGradient() {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#06050a] pointer-events-none select-none">
      {/* Wave Layer 1: Sweeping vibrant diagonal wave band (Hot Pink -> Neon Violet -> Indigo Blue) */}
      <div
        className="absolute -bottom-[25%] -left-[15%] w-[130%] h-[95%] opacity-90 blur-[60px] md:blur-[80px] pointer-events-none transform-gpu"
        style={{
          background: 'linear-gradient(135deg, #ff007f 0%, #d946ef 25%, #8b5cf6 50%, #4f46e5 75%, #2563eb 100%)',
          borderRadius: '42% 58% 65% 35% / 45% 45% 55% 55%',
          animation: 'wavyRibbon1 14s ease-in-out infinite alternate',
        }}
      />

      {/* Wave Layer 2: Secondary undulating crest with hot magenta and radiant purple */}
      <div
        className="absolute -bottom-[15%] left-[5%] w-[110%] h-[80%] opacity-80 blur-[50px] md:blur-[70px] pointer-events-none transform-gpu"
        style={{
          background: 'radial-gradient(ellipse at 30% 70%, #ff137d 0%, #a855f7 45%, #3b82f6 80%, transparent 100%)',
          borderRadius: '60% 40% 45% 55% / 50% 60% 40% 50%',
          animation: 'wavyRibbon2 18s ease-in-out infinite alternate',
        }}
      />

      {/* Wave Layer 3: Deep cobalt/indigo ocean flank on the right */}
      <div
        className="absolute bottom-[-10%] right-[-15%] w-[85vw] h-[75vh] max-w-[1000px] opacity-75 blur-[70px] md:blur-[95px] pointer-events-none transform-gpu"
        style={{
          background: 'radial-gradient(circle at 65% 65%, #3b82f6 0%, #6366f1 40%, #7c3aed 70%, transparent 100%)',
          borderRadius: '50% 50% 60% 40% / 40% 50% 50% 60%',
          animation: 'wavyRibbon3 16s ease-in-out infinite alternate',
        }}
      />

      {/* Wave Layer 4: Fiery crimson/magenta core glow at the bottom-left edge */}
      <div
        className="absolute -bottom-[20%] -left-[10%] w-[65vw] h-[65vw] max-w-[750px] opacity-85 blur-[65px] pointer-events-none transform-gpu"
        style={{
          background: 'radial-gradient(circle at center, #ff006e 0%, #e11d74 40%, transparent 75%)',
          animation: 'wavyRibbon4 10s ease-in-out infinite alternate',
        }}
      />

      {/* Subtle tactile film grain noise overlay */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.045] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="hero-grain-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-grain-noise)" />
      </svg>

      {/* Soft vignette along outer edges to focus gaze toward center */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(6, 5, 10, 0.5) 100%)'
        }}
      />

      {/* CSS Animations */}
      <style>{`
        @keyframes wavyRibbon1 {
          0% {
            transform: translate3d(0, 0, 0) rotate(-6deg) scale(1, 1);
            border-radius: 42% 58% 65% 35% / 45% 45% 55% 55%;
          }
          33% {
            transform: translate3d(4%, -6%, 0) rotate(2deg) scale(1.08, 0.95);
            border-radius: 55% 45% 40% 60% / 60% 50% 50% 40%;
          }
          66% {
            transform: translate3d(-3%, 5%, 0) rotate(-3deg) scale(0.96, 1.05);
            border-radius: 38% 62% 55% 45% / 48% 58% 42% 52%;
          }
          100% {
            transform: translate3d(5%, 3%, 0) rotate(5deg) scale(1.04, 0.98);
            border-radius: 50% 50% 70% 30% / 40% 40% 60% 60%;
          }
        }
        @keyframes wavyRibbon2 {
          0% {
            transform: translate3d(0, 0, 0) rotate(12deg) scale(1);
          }
          50% {
            transform: translate3d(-6%, 8%, 0) rotate(22deg) scale(1.12, 0.9);
          }
          100% {
            transform: translate3d(5%, -5%, 0) rotate(6deg) scale(0.92, 1.1);
          }
        }
        @keyframes wavyRibbon3 {
          0% {
            transform: translate3d(0, 0, 0) rotate(-15deg) scale(1);
          }
          50% {
            transform: translate3d(5%, 6%, 0) rotate(-5deg) scale(1.08);
          }
          100% {
            transform: translate3d(-7%, -4%, 0) rotate(-20deg) scale(0.95);
          }
        }
        @keyframes wavyRibbon4 {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(6%, -7%, 0) scale(1.15);
          }
          100% {
            transform: translate3d(-4%, 3%, 0) scale(0.95);
          }
        }
      `}</style>
    </div>
  );
}
export default WavyGradient;
