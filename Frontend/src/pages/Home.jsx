import React from "react";

import Hero from "../components/Hero";
import FeaturedCars from "../components/FeaturedCars";
import SalesCircularsSection from "../components/SalesCircularsSection";
import HeroGraphic from "../components/HeroGraphic";
import LatestNewsSection from "../components/LatestNewsSection";

// =====================================================
// Home
//
// Stable version:
// - No React.lazy
// - No nested Suspense
// - No IntersectionObserver wrapper
// - No LazySection dependency
//
// Hero itself remains performance optimized.
// =====================================================

const Home = () => {
  return (
    <main
      className="
        w-full
        overflow-x-hidden
        bg-[#030303]
      "
    >
      {/* 01 — Hero */}
      <Hero />

      {/* 02 — Featured Cars */}
      <FeaturedCars />

      {/* 03 — Sales Circulars */}
      <SalesCircularsSection />

      {/* 04 — Hero Graphic */}
      <HeroGraphic />

      {/* 05 — Latest Blog News */}
      <LatestNewsSection />
    </main>
  );
};

export default Home;
