import { responsiveImage } from '../data/responsiveImage';
import React, { useState, useEffect, useRef } from 'react';
import { Phone, Menu, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/travelData';

interface NavbarProps {
  onOpenBooking: (initialType?: 'package' | 'cab' | 'hotel' | 'volvo' | 'ticket', itemName?: string) => void;
  }

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const drawer = document.getElementById('mobile-navigation');
    const getFocusableItems = () => drawer?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    getFocusableItems()?.[0]?.focus();

    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const items = getFocusableItems();
      if (!items?.length) return;

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    // Keep the page behind the mobile drawer stationary while its own links remain scrollable.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const handleEnquireClick = () => {
    setMobileMenuOpen(false);
    onOpenBooking('package', 'Custom India Tour Enquiry');
  };

  return (
    <header className={`fixed top-[34px] left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md py-2.5' : 'bg-gradient-to-b from-black/70 via-black/40 to-transparent py-3.5 sm:py-4'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Official SafarSathi Logo — transparent, no backing */}
          <a href="#" className="flex items-center gap-2 group">
            <div className="h-10 sm:h-12 flex items-center transition-transform group-hover:scale-105">
              <img 
                {...responsiveImage(`${import.meta.env.BASE_URL}images/logo.png`, '160px', 320)} 
                alt="SafarSathi - Your Journey Our Responsibility" 
                className="h-7 sm:h-9 w-auto object-contain logo-reveal"
              />
            </div>
          </a>

          {/* Desktop Nav Links matching Reference 1: Home, Destinations, Routes, About Us, Contact Us */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center space-x-5">
            <a 
              href="#" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Home
            </a>
            <a 
              href="#destinations" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Destinations
            </a>
            <a 
              href="#packages" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Packages
            </a>
            <a
              href="#honeymoon"
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Honeymoon Packages
            </a>
            <a 
              href="#cabs" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Taxi &amp; Cabs
            </a>
            <a 
              href="#hotels" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Hotels
            </a>
            <a 
              href="#why-us" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              About Us
            </a>
            <a 
              href="#contact" 
              className={`text-sm font-semibold transition-colors hover:text-amber-400 ${
                isScrolled ? 'text-slate-800' : 'text-white drop-shadow'
              }`}
            >
              Contact Us
            </a>
          </nav>

          {/* Right Header Actions matching Reference 1 */}
          <div className="hidden sm:flex items-center space-x-3.5">
            {/* Phone Pill */}
            <a 
              href={`tel:${COMPANY_INFO.phone}`}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-bold transition-all ${
                isScrolled
                  ? 'border-slate-300 text-slate-800 hover:border-amber-500 hover:text-amber-600'
                  : 'border-white/30 text-white hover:border-white hover:bg-white/10 backdrop-blur-sm'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>{COMPANY_INFO.phoneDisplay}</span>
            </a>

            {/* Golden Enquire Now Pill Button */}
            <button
              onClick={handleEnquireClick}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-slate-950 font-extrabold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all transform active:scale-95"
            >
              Enquire Now
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={handleEnquireClick}
              className="px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-bold sm:hidden"
            >
              Enquire
            </button>

            <button 
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl transition-colors ${
                isScrolled ? 'text-slate-800 hover:bg-slate-100' : 'text-white hover:bg-white/10'
              }`}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div id="mobile-navigation" className="lg:hidden max-h-[calc(100svh-7rem)] overflow-y-auto overscroll-contain bg-slate-950/95 backdrop-blur-xl border-b border-white/10 text-white px-5 py-5 space-y-4 animate-fade-in shadow-2xl">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-3 font-semibold text-sm">
            <a 
              href="#" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Home
            </a>
            <a 
              href="#destinations" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Popular Destinations (Shimla, Manali, Spiti, Ladakh)
            </a>
            <a 
              href="#packages" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Trip Plans
            </a>
            <a
              href="#honeymoon"
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Honeymoon Packages
            </a>
            <a 
              href="#cabs" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              White Taxi Fleet
            </a>
            <a 
              href="#hotels" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Verified Hotels &amp; Stays
            </a>
            <a 
              href="#why-us" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              About Us
            </a>
            <a 
              href="#contact" 
              onClick={closeMobileMenu}
              className="text-white hover:text-amber-400 py-1"
            >
              Contact &amp; 24x7 Online Desk
            </a>
          </nav>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleEnquireClick();
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm text-center shadow-md"
            >
              Enquire Now
            </button>

            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="w-full py-2.5 rounded-xl border border-white/20 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Call: {COMPANY_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
