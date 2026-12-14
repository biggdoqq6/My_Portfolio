"use client";

import { Brand } from "./brand";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PortfolioContent, SectionId } from "@/data/portfolio";

export function Navigation({
  brand,
  items,
}: {
  brand: string;
  items: PortfolioContent["navigation"];
}) {
  const [active, setActive] = useState<SectionId>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const desktopItems = items.filter((item) => item.id !== "contact");
  const activeIndex = desktopItems.findIndex((item) => item.id === active);

  useEffect(() => {
    let frame = 0;
    const updateSection = () => {
      frame = 0;
      let current: SectionId = "home";
      for (const item of items) {
        if (
          (document.getElementById(item.id)?.getBoundingClientRect().top ??
            Infinity) <=
          window.innerHeight * 0.3
        )
          current = item.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateSection);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1100) setMenuOpen(false);
    };
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="site-header">
      <div className="container header-inner">
        <a
          href="#home"
          className="brand"
          aria-label={`${brand} — Portfolio home`}
          onClick={() => setMenuOpen(false)}
        >
          <Brand name={brand} />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <span
            className="nav-indicator"
            aria-hidden="true"
            style={{
              width: `calc((100% - 10px) / ${desktopItems.length})`,
              transform: `translateX(${(activeIndex < 0 ? desktopItems.length - 1 : activeIndex) * 100}%)`,
              opacity: activeIndex < 0 ? 0 : 1,
            }}
          />
          {desktopItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="nav-link"
              aria-current={active === item.id ? "location" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>
      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        ))}
      </nav>
    </header>
  );
}
