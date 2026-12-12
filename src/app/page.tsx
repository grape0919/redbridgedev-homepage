"use client";

import { useEffect, useRef } from "react";
import Navigation from "@/components/ui/Navigation";
// import LoadingScreen from "@/components/ui/LoadingScreen";
import Hero from "@/components/sections/Hero";
import AX from "@/components/sections/AX";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import Process from "@/components/sections/Process";
import Portfolio from "@/components/sections/Portfolio";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const container = main.current;
    const contact = document.getElementById("contact");
    const requestedContact = window.location.hash === "#contact" ||
      new URLSearchParams(window.location.search).get("section") === "contact";
    if (!requestedContact || !container || !contact) return;

    // Pinned sections change the document height as the landing page initializes.
    const align = () => contact.scrollIntoView({ behavior: "instant", block: "start" });
    const observer = new ResizeObserver(align);
    const stop = () => {
      observer.disconnect();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("hashchange", stop);
    };
    observer.observe(container);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("hashchange", stop);
    align();
    return stop;
  }, []);

  return (
    <>
      {/* <LoadingScreen /> */}
      <main ref={main} className="relative">
        <Navigation />
        {/* 설득 흐름: 가치 제안 → AI 업무 자동화(AX) → 무엇을 → 증거 → 어떻게 → 왜 우리 → 궁금증 → 문의 */}
        <Hero />
        <AX />
        <Services />
        <Portfolio />
        <Process />
        <About />
        <FAQ />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
