"use client";

import Image from "next/image";
import GlitchTitle from "../components/glitch-title";
import { PortfolioReturnLink } from "../components/portfolio-return-transition";

export default function AdobeAcrobatRedesign() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-[1200px] mx-auto px-8 md:px-16 py-16">
        <PortfolioReturnLink href="/" scroll={false} className="inline-block mb-16 hover:opacity-70 transition-opacity">
          ← Back
        </PortfolioReturnLink>

        <GlitchTitle text="Adobe Acrobat • Redesign" className="text-4xl font-normal mb-16" />

        <div className="space-y-16">
          <section className="space-y-4">
            <h2 className="text-2xl font-normal">The brief</h2>
            <p className="text-lg leading-relaxed">
              <em>&quot;How can opening a PDF feel exciting?&quot;</em>
            </p>
            <p className="text-lg leading-relaxed">
              That question became the starting point for my exploration. I wanted Acrobat to spark curiosity and create a sense of partnership.
            </p>
            <p className="text-lg leading-relaxed">
              It should feel less like a passive tool and more like an intelligent companion: alive, supportive, and ready to surface helpful information proactively.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-normal">A little visual glimpse</h2>
            <div className="space-y-4">
              <div className="w-full">
                <Image
                  src="/adobe-acrobat-redesign-1.jpg"
                  alt="Adobe Acrobat redesign visual 1"
                  width={6558}
                  height={3837}
                  className="w-full h-auto"
                  priority
                />
              </div>
              <div className="w-full">
                <Image
                  src="/adobe-acrobat-redesign-2.jpg"
                  alt="Adobe Acrobat redesign visual 2"
                  width={6558}
                  height={3837}
                  className="w-full h-auto"
                />
              </div>
              <div className="w-full">
                <Image
                  src="/adobe-acrobat-redesign-3.jpg"
                  alt="Adobe Acrobat redesign visual 3"
                  width={6558}
                  height={3837}
                  className="w-full h-auto"
                />
              </div>
              <div className="w-full">
                <Image
                  src="/adobe-acrobat-redesign-4.jpg"
                  alt="Adobe Acrobat redesign visual 4"
                  width={6558}
                  height={3837}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-normal">Deliverables</h2>
            <ul className="text-lg leading-relaxed space-y-2 list-disc pl-6">
              <li>A new color and gradient system to refresh Acrobat&apos;s visual language.</li>
              <li>A new bento-box component style to bring more structure, flexibility, and personality to the interface.</li>
              <li>A new homepage concept that introduces Acrobat as a collaborative partner, not just a utility.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-normal">Learnings</h2>
            <ul className="text-lg leading-relaxed space-y-2 list-disc pl-6">
              <li>A redesign at this scale takes a village. It requires alignment across teams, disciplines, and perspectives.</li>
              <li><strong>Feeling and metaphor</strong> are powerful design tools. They help shape not just how a product looks, but how it should feel to use.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-normal">Results</h2>
            <ul className="text-lg leading-relaxed space-y-2 list-disc pl-6">
              <li>This work has not shipped yet, but parts of the direction, especially around color and overall feel, have started to influence teams across the product.</li>
              <li>We are also continuing to experiment with onboarding and proactive tool suggestions to make Acrobat feel more supportive from the start.</li>
            </ul>
          </section>

          <section className="mb-32">
            <p className="text-lg leading-relaxed">
              <a
                href="mailto:hirooaoy@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-70 transition-opacity underline"
              >
                Email me
              </a>
              {" "}to learn more about work and design decisions.{" "}
              <button
                onClick={scrollToTop}
                className="hover:opacity-70 transition-opacity cursor-pointer underline"
              >
                Back to top
              </button>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
