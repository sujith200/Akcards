"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";

type HeroSlide = {
  id: string;
  label: string;
  image: string;
  imageAlt: string;
  kind: "original" | "empty";
};

const slides: HeroSlide[] = [
  {
    id: "slide-1",
    label: "AK CARDS introduction",
    kind: "original",
    image: "/images/17.jpg",
    imageAlt: "AK CARDS wedding invitation banner",
  },
  {
    id: "slide-2",
    label: "Future hero content, slide 2",
    kind: "empty",
    image: "/images/banner1.png",
    imageAlt: "AK CARDS invitation banner",
  },
  {
    id: "slide-3",
    label: "Future hero content, slide 3",
    kind: "empty",
    image: "/images/banner1.png",
    imageAlt: "AK CARDS invitation banner",
  },
];

const AUTOPLAY_MS = 5000;

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const touchStart = useRef<number | null>(null);

  const goToNext = useCallback(() => {
    setActive((current) => (current + 1) % slides.length);
  }, []);

  const goToPrevious = useCallback(() => {
    setActive(
      (current) => (current - 1 + slides.length) % slides.length
    );
  }, []);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const sync = () => setReducedMotion(media.matches);

    sync();
    media.addEventListener("change", sync);

    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStart.current === null) return;

    const distance =
      event.changedTouches[0].clientX - touchStart.current;

    if (Math.abs(distance) > 36) {
      if (distance < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }

    touchStart.current = null;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNext();
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPrevious();
    }
  };

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="AK CARDS featured banners"
      aria-live="polite"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "1920 / 900",
        overflow: "hidden",
        maxWidth: "100%",
        borderRadius: "24px",
        height: "auto",
        minHeight: "auto",
        padding: "0.25rem",
      }}
    >
      <div
        className="hero-carousel-slides"
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "24px",
          overflow: "hidden",
        }}
      >
        {slides.map((slide, index) => {
          const isActive = index === active;

          return (
            <article
              key={slide.id}
              className={`hero-carousel-slide ${
                isActive ? "is-active" : ""
              }`}
              aria-hidden={!isActive}
              style={{
                display: isActive ? "flex" : "none",
                width: "100%",
                height: "100%",
                minHeight: "unset",
                borderRadius: "24px",
                overflow: "hidden",
                backgroundImage: `url("${slide.image}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            >
              {/* No overlay copy for this slide */}
            </article>
          );
        })}
      </div>

      <button
        type="button"
        className="hero-carousel-arrow hero-carousel-arrow-prev"
        onClick={goToPrevious}
        aria-label="Previous hero slide"
        style={{ left: "1rem" }}
      >
        ←
      </button>

      <button
        type="button"
        className="hero-carousel-arrow hero-carousel-arrow-next"
        onClick={goToNext}
        aria-label="Next hero slide"
        style={{ right: "1rem" }}
      >
        →
      </button>

      <div
        className="hero-carousel-dots"
        role="tablist"
        aria-label="Choose hero slide"
        style={{ display: "flex", justifyContent: "center", gap: "0.5rem", paddingBottom: "1rem" }}
      >
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-label={`Show ${slide.label}`}
            aria-selected={index === active}
            className={`hero-carousel-dot ${
              index === active ? "is-active" : ""
            }`}
            onClick={() => setActive(index)}
            style={{
              width: index === active ? "1.5rem" : "0.7rem",
              height: "0.7rem",
              borderRadius: "999px",
              border: "none",
              background: index === active ? "#fff" : "rgba(255,255,255,0.5)",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          />
        ))}
      </div>

    </section>
  );
}
