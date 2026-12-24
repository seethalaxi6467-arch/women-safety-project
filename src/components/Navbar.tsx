import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "Studio", href: "#studio" },
  { label: "Planner", href: "#planner" },
  { label: "Wellness", href: "#wellness" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const id = href.replace("#", "");
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#06080F]/85 backdrop-blur-xl border-b border-[#D4AF6A]/15 py-3"
          : "bg-transparent border-b border-transparent py-4"
      }`}
    >
      <div className="mx-auto max-w-[1240px] px-6 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 text-[#F4F1EA] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF6A] rounded"
          aria-label="MINDMATE home"
        >
          <BrandMark className="h-7 w-7" />
          <span className="font-display text-xl font-semibold tracking-[0.14em] text-[#F4F1EA]">
            MINDMATE
          </span>
        </a>

        {/* Zone 2: 5 concise single-line anchor links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.href);
              }}
              className="group relative text-sm font-medium text-[#B5B2A8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 py-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF6A] rounded"
            >
              {item.label}
              <span className="absolute left-0 bottom-0 h-[1px] w-0 bg-[#D4AF6A] transition-all duration-200 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#studio");
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#D4AF6A] px-5 py-2 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E7CCA0]"
          >
            Get Started
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-[#D4AF6A]/25 text-[#F4F1EA] hover:border-[#D4AF6A]/60 transition-colors"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <nav
          className="md:hidden bg-[#06080F]/96 backdrop-blur-2xl border-b border-[#D4AF6A]/20 px-6 py-5 mt-3"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="py-2 text-base font-medium text-[#E8E4DA] border-b border-white/5 hover:text-[#D4AF6A] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#join"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("#join");
              }}
              className="mt-2 inline-flex items-center justify-center rounded-md bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors"
            >
              Get Started
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
