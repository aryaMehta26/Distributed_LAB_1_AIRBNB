import { useRef, useState, useEffect } from "react";

export default function ScrollRail({ children, title, showArrows = true }) {
  const railRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollability = () => {
    if (railRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = railRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScrollability();
    const rail = railRef.current;
    if (rail) {
      rail.addEventListener("scroll", checkScrollability);
      return () => rail.removeEventListener("scroll", checkScrollability);
    }
  }, [children]);

  const scrollRail = (direction) => {
    if (railRef.current) {
      const scrollAmount = railRef.current.clientWidth * 0.8;
      const newScrollLeft = railRef.current.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount);
      railRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth"
      });
    }
  };

  const handleKeyDown = (e, direction) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      scrollRail(direction);
    }
  };

  return (
    <section className="mb-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
          {showArrows && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollRail("left")}
                onKeyDown={(e) => handleKeyDown(e, "left")}
                disabled={!canScrollLeft}
                className={`icon-btn ${!canScrollLeft ? "opacity-50 cursor-not-allowed" : ""}`}
                aria-label="Scroll left"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={() => scrollRail("right")}
                onKeyDown={(e) => handleKeyDown(e, "right")}
                disabled={!canScrollRight}
                className={`icon-btn ${!canScrollRight ? "opacity-50 cursor-not-allowed" : ""}`}
                aria-label="Scroll right"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
        
        <div className="relative group">
          <div
            ref={railRef}
            className="rail pb-4"
            style={{
              scrollSnapType: "x mandatory"
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
