import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { weddingData } from "../data/weddingData";

const heroImages = [
  { src: "/images/2.jpeg", objectPosition: "object-[center_55%]" },
  { src: "/images/bride.png", objectPosition: "object-[35%_72%]" },
];

export const HeroSection: React.FC = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    // Crossfade through the 3 hero images every 4 seconds
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section id="hero" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#FAF7F2] py-12 px-4">
      {/* Container Card */}
      <div className="relative w-full max-w-5xl rounded-lg overflow-hidden border border-[#C5A059]/30 shadow-2xl bg-[#FDFBF7]">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
          {/* Couple Image Column (7 cols) - Fixed frame container */}
          <div className="lg:col-span-7 relative min-h-[400px] lg:min-h-[600px] w-full h-full overflow-hidden group">
            {/* 3-Image Smooth Crossfade Carousel */}
            {heroImages.map((image, index) => (
              <motion.img
                key={image.src}
                src={image.src}
                alt={`${weddingData.couple.groom} & ${weddingData.couple.bride}`}
                initial={false}
                animate={{
                  opacity: currentImageIndex === index ? 1 : 0,
                }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className={`absolute inset-0 w-full h-full object-cover ${image.objectPosition} transition-transform duration-1000 group-hover:scale-105`}
              />
            ))}

            {/* Subtle Bottom Shadow Overlay for Mobile Only (Crisp & Clear on Desktop) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C221E]/50 via-transparent to-transparent lg:hidden pointer-events-none z-10" />
          </div>

          {/* Typography Column (5 cols) */}
          <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center text-left bg-[#FDFBF7] relative z-10">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="text-left"
            >
              <p className="text-xs tracking-[0.3em] font-semibold text-[#C5A059] uppercase mb-4 text-left">
                Are Getting Married
              </p>
              
              <div className="inline-flex flex-col items-start">
                <h1 className="font-serif text-3xl sm:text-5xl text-[#3A2E2B] font-medium leading-tight tracking-wide text-left">
                  {weddingData.couple.groom}
                </h1>
                
                <div className="w-full flex justify-center my-1.5 sm:my-2">
                  <span className="font-serif text-2xl sm:text-3xl text-[#C5A059] font-normal">
                    &amp;
                  </span>
                </div>
                
                <h1 className="font-serif text-3xl sm:text-5xl text-[#3A2E2B] font-medium leading-tight tracking-wide text-left">
                  {weddingData.couple.bride}
                </h1>
              </div>

              <div className="w-16 h-[1px] bg-[#C5A059] my-6" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
