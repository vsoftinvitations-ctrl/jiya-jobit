import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";

const galleryPhotos = [
  {
    src: "/images/639235E5-FE20-4235-98A4-0FA0E85795B7.jpeg",
    alt: "Jobit & Jiya - Hand in Hand",
    caption: "Hand in Hand",
    tag: "01",
    objectPosition: "object-[center_55%]",
  },
  {
    src: "/images/0221CF51-A399-4BDA-94DA-B7A304FA9128.jpeg",
    alt: "Jobit & Jiya - Nature Portrait",
    caption: "Cherished Moments",
    tag: "02",
    objectPosition: "object-[center_72%]",
  },
  {
    src: "/images/92178A34-DD87-4C44-9411-463FE1750CB8.jpeg",
    alt: "Jobit & Jiya - Dance of Love",
    caption: "Joy in Every Step",
    tag: "03",
    objectPosition: "object-[center_60%]",
  },
  {
    src: "/images/09D79C5D-389C-448A-B8A9-783952CB996C.jpeg",
    alt: "Jobit & Jiya - Moments of Joy",
    caption: "The Journey Begins",
    tag: "04",
    objectPosition: "object-[center_62%]",
  },
  {
    src: "/images/B073DE83-81A6-49F3-973F-35DC5AD0C31B.jpeg",
    alt: "Jobit & Jiya - Forever Together",
    caption: "Forever Together",
    tag: "05",
    objectPosition: "object-[center_52%]",
  },
];

export const Gallery: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Exact responsive geometry calculations
  const [dimensions, setDimensions] = useState({
    cardWidth: 460,
    gap: 32,
    paddingSide: 64,
    totalDistance: 500,
    containerHeight: 1600,
    dwellFraction: 0.75,
  });

  useEffect(() => {
    const updateDimensions = () => {
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;

      const cardWidth = isMobile
        ? Math.min(window.innerWidth * 0.78, 310)
        : isTablet
        ? Math.min(window.innerWidth * 0.44, 420)
        : Math.min(window.innerWidth * 0.38, 480);

      const gap = isMobile ? 18 : 28;
      const paddingSide = isMobile ? 24 : 64;

      const trackWidth = paddingSide * 2 + galleryPhotos.length * cardWidth + (galleryPhotos.length - 1) * gap;
      const totalDistance = Math.max(0, trackWidth - window.innerWidth);

      // Travel distance for vertical scroll
      const extraDwell = isMobile ? 180 : 260;
      const scrollDistance = Math.max(totalDistance, 400) + extraDwell;
      const containerHeight = window.innerHeight + scrollDistance;
      const dwellFraction = scrollDistance > 0 ? totalDistance / scrollDistance : 1;

      setDimensions({
        cardWidth,
        gap,
        paddingSide,
        totalDistance,
        containerHeight,
        dwellFraction: Math.min(0.85, Math.max(0.65, dwellFraction)),
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Framer Motion scroll tracking
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, dimensions.dwellFraction, 1],
    ["0px", `-${dimensions.totalDistance}px`, `-${dimensions.totalDistance}px`]
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const fraction = Math.min(1, latest / dimensions.dwellFraction);
    const maxIndex = Math.max(1, galleryPhotos.length - 1);
    const index = Math.min(
      galleryPhotos.length - 1,
      Math.max(0, Math.round(fraction * maxIndex))
    );
    setActiveIndex(index);
  });

  // Prevent background scroll while lightbox modal is active
  useEffect(() => {
    if (selectedImage) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedImage]);

  // Smooth scroll window when clicking navigation arrows
  const scrollToSlide = (index: number) => {
    if (!containerRef.current) return;
    const containerTop = containerRef.current.getBoundingClientRect().top + window.scrollY;
    const scrollableRange = dimensions.containerHeight - window.innerHeight;
    const maxIndex = Math.max(1, galleryPhotos.length - 1);
    const fraction = (index / maxIndex) * dimensions.dwellFraction;
    const targetY = containerTop + fraction * scrollableRange;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={containerRef}
      id="gallery"
      className="relative bg-[#FAF7F2] w-full"
      style={{ height: `${dimensions.containerHeight}px` }}
    >
      {/* STICKY CONTAINER - Pins at top without spacers or blank white space */}
      <div className="sticky top-0 h-screen max-h-[100dvh] w-full flex flex-col justify-between py-6 sm:py-8 pb-8 sm:pb-12 bg-[#FAF7F2] overflow-hidden select-none">
        {/* Section Header */}
        <div className="text-center shrink-0 pt-2 sm:pt-4 px-4">
          <p className="text-[11px] sm:text-xs tracking-[0.3em] text-[#C5A059] font-medium uppercase mb-1 sm:mb-2">
            Moments &amp; Memories
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl text-[#3A2E2B] font-semibold tracking-wide">
            WEDDING GALLERY
          </h2>
          <div className="w-14 sm:w-20 h-[1px] bg-[#C5A059] mx-auto mt-2 sm:mt-3" />
        </div>

        {/* Center Horizontal Reel */}
        <div className="relative w-full my-auto py-2 overflow-hidden flex items-center">
          {/* Previous Arrow Button */}
          <button
            onClick={() => scrollToSlide(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous photo"
            className={`hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 border border-[#C5A059]/40 items-center justify-center text-[#3A2E2B] shadow-lg hover:bg-[#C5A059] hover:text-white transition-all cursor-pointer active:scale-95 ${
              activeIndex === 0 ? "opacity-30 pointer-events-none" : "opacity-100"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Next Arrow Button */}
          <button
            onClick={() => scrollToSlide(Math.min(galleryPhotos.length - 1, activeIndex + 1))}
            disabled={activeIndex === galleryPhotos.length - 1}
            aria-label="Next photo"
            className={`hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 border border-[#C5A059]/40 items-center justify-center text-[#3A2E2B] shadow-lg hover:bg-[#C5A059] hover:text-white transition-all cursor-pointer active:scale-95 ${
              activeIndex === galleryPhotos.length - 1 ? "opacity-30 pointer-events-none" : "opacity-100"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Smooth Scroll-Driven Track */}
          <motion.div
            style={{
              x,
              gap: `${dimensions.gap}px`,
              paddingLeft: `${dimensions.paddingSide}px`,
              paddingRight: `${dimensions.paddingSide}px`,
            }}
            className="flex flex-row items-center will-change-transform"
          >
            {galleryPhotos.map((photo, index) => (
              <div
                key={index}
                style={{ width: `${dimensions.cardWidth}px` }}
                onClick={() => setSelectedImage(photo.src)}
                className="shrink-0 aspect-[4/5] max-h-[60vh] sm:max-h-[66vh] rounded-2xl overflow-hidden border border-[#C5A059]/40 shadow-xl group/card cursor-pointer bg-[#FDFBF7] relative transition-transform duration-500 hover:scale-[1.02]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className={`w-full h-full object-cover ${photo.objectPosition} transition-transform duration-700 group-hover/card:scale-105`}
                />

                {/* Top Badge: Zoom Icon (Reveals only on hover) */}
                <div className="absolute top-3 right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/85 backdrop-blur-sm border border-[#C5A059]/30 flex items-center justify-center text-[#3A2E2B] shadow-md opacity-0 group-hover/card:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>

                {/* Bottom Card Caption Vignette */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 sm:p-6 pt-10 text-white flex items-end justify-between">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-[#C5A059] font-medium uppercase block mb-0.5">
                      Photo {photo.tag}
                    </span>
                    <p className="font-serif text-lg sm:text-xl font-normal leading-tight text-white drop-shadow-sm">
                      {photo.caption}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 bg-black/95 p-4 sm:p-8 flex items-center justify-center backdrop-blur-md cursor-zoom-out"
          >
            <button
              onClick={() => setSelectedImage(null)}
              aria-label="Close enlarged photo"
              className="absolute top-5 right-5 text-white/80 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer z-50"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={selectedImage}
              alt="Enlarged photo"
              className="max-w-full max-h-[88vh] object-contain rounded-xl shadow-2xl border border-white/15"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};