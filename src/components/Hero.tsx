import { responsiveImage } from '../data/responsiveImage';
import React, { useEffect, useState } from 'react';
import { MapPin, CalendarDays, Users, Search, ChevronDown, ArrowRight, Building2, Car } from 'lucide-react';

interface HeroProps {
  onOpenBooking: (type?: 'package' | 'cab' | 'hotel' | 'volvo', item?: string) => void;
  onSearchPackages?: (destination: string) => void;
}

type HeroPhoto = {src: string; alt: string; label: string; position: string; credit?: string; source?: string; license?: 'by' | 'cc0' | 'by-sa'; fallbackIndex?: number};
const heroImages: HeroPhoto[] = [
  { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Pangong_lake_scenic.jpg/1280px-Pangong_lake_scenic.jpg', alt: 'Blue Pangong Lake and mountain landscape in Ladakh', label: 'Ladakh · Pangong Lake', position: '50% 50%', credit: 'Harry 27', source: 'https://commons.wikimedia.org/wiki/File:Pangong_lake_scenic.jpg', license: 'by-sa' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Sunset_at_Dal_Lake%2C_Srinagar.jpg/1280px-Sunset_at_Dal_Lake%2C_Srinagar.jpg', alt: 'Sunset over Dal Lake in Srinagar', label: 'Kashmir · Dal Lake', position: '50% 50%', credit: 'Pradeepkjoshi', source: 'https://commons.wikimedia.org/wiki/File:Sunset_at_Dal_Lake,_Srinagar.jpg', license: 'by-sa' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Shimla%2C_India%2C_Panoramic_view_of_Shimla_hills.jpg/1280px-Shimla%2C_India%2C_Panoramic_view_of_Shimla_hills.jpg', alt: 'Wide panoramic view of the hills of Shimla', label: 'Shimla · Panoramic hills', position: '50% 45%', credit: '© Vyacheslav Argenberg / vascoplanet.com', source: 'https://commons.wikimedia.org/wiki/File:Shimla,_India,_Panoramic_view_of_Shimla_hills.jpg', license: 'by' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Lush_green_meadows_of_Gulmarg%2C_J%26K%2C_India.jpg/1280px-Lush_green_meadows_of_Gulmarg%2C_J%26K%2C_India.jpg', alt: 'Green meadows in Gulmarg', label: 'Kashmir · Gulmarg', position: '50% 45%', credit: 'Mr. Debapriya Hore', source: 'https://commons.wikimedia.org/wiki/File:Lush_green_meadows_of_Gulmarg,_J%26K,_India.jpg', license: 'cc0' },
];

export const HeroPhotoCredits = () => (
  <details className="mt-5 text-xs leading-5 text-slate-400">
    <summary className="w-fit cursor-pointer font-semibold hover:text-white">Photo credits</summary>
    <ul className="mt-3 space-y-2">
      {heroImages.filter(photo => photo.credit).map(photo => (
        <li key={photo.src}>
          {photo.label} — <a className="underline" href={photo.source} target="_blank" rel="noopener noreferrer">{photo.credit}</a> · <a className="underline" href={photo.license === 'cc0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : photo.license === 'by' ? 'https://creativecommons.org/licenses/by/4.0/' : 'https://creativecommons.org/licenses/by-sa/4.0/'} target="_blank" rel="noopener noreferrer">{photo.license === 'cc0' ? 'CC0 1.0' : photo.license === 'by' ? 'CC BY 4.0' : 'CC BY-SA 4.0'}</a> · cropped to fit
        </li>
      ))}
    </ul>
  </details>
);

export const Hero: React.FC<HeroProps> = ({ onOpenBooking, onSearchPackages }) => {
  const [activeTab, setActiveTab] = useState<'package' | 'hotel' | 'cab'>('package');
  const [destination, setDestination] = useState('Shimla & Manali (Himachal)');
  const [travelDate, setTravelDate] = useState('Pick a Date');
  const [travellers, setTravellers] = useState('2 Adults');
  const [hotelCity, setHotelCity] = useState('Shimla (Near Mall Road)');
  const [hotelCategory, setHotelCategory] = useState('3-Star Deluxe Room');
  const [cabRoute, setCabRoute] = useState('Chandigarh to Shimla / Manali');
  const [cabVehicle, setCabVehicle] = useState('Toyota Innova Crysta');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [heroImageIndex, setHeroImageIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const availablePhotos = heroImages.filter(image => !failedImages.includes(image.src));
  const slideCount = availablePhotos.length;
  const photo = availablePhotos[heroImageIndex % Math.max(1, slideCount)] ?? heroImages[0];


  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);
    updateMotionPreference();
    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || paused || slideCount < 2) return;

    // Keep the slideshow still while the tab is in the background.
    // This avoids unnecessary image swaps and lets visitors return to the
    // same destination photo they were viewing.
    if (document.visibilityState === 'hidden') return;

    const rotation = window.setInterval(() => {
      setHeroImageIndex((current) => (current + 1) % slideCount);
    }, 7000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        window.clearInterval(rotation);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(rotation);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [prefersReducedMotion, paused, slideCount]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'hotel') {
      onOpenBooking('hotel', `${hotelCity} | Category: ${hotelCategory} | Travel dates: ${travelDate}`);
    } else if (activeTab === 'cab') {
      onOpenBooking('cab', `${cabRoute} | Vehicle: ${cabVehicle} | Travel dates: ${travelDate}`);
    } else {
      const enquiryDetails = `${destination} | Travel date: ${travelDate} | Travellers: ${travellers}`;
      if (onSearchPackages) onSearchPackages(enquiryDetails);
      else onOpenBooking('package', enquiryDetails);
    }
  };

  return (
    <>
      <section className="relative isolate flex h-[calc(100svh-4.5rem)] min-h-[620px] max-h-[860px] items-end overflow-hidden bg-slate-950 pb-28 pt-20 sm:min-h-[680px] sm:pb-32 lg:min-h-[720px]">
        <div className="absolute inset-0 -z-20">
          {slideCount > 0 && <img
            key={photo.src}
            {...responsiveImage(photo.src, '100vw', 1280)}
            alt={photo.alt}
            onError={() => setFailedImages(previous => previous.includes(photo.src) ? previous : [...previous, photo.src])}
            style={{objectPosition: photo.position}}
            fetchPriority={heroImageIndex === 0 ? "high" : "auto"}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover"
          />}
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/10 via-transparent to-slate-950/80" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/10 via-transparent to-slate-950/10" />

        {slideCount > 0 && <div className="absolute inset-x-4 top-24 z-10 flex flex-wrap items-start justify-between gap-3 sm:inset-x-8">
          <div className="rounded-lg bg-slate-950/50 px-3 py-2 text-xs font-semibold text-white">{photo.label}</div>
          <div className="flex items-center gap-2 rounded-full bg-slate-950/60 p-1.5">
            <button type="button" aria-label="Previous destination photo" onClick={() => setHeroImageIndex(i => (i + slideCount - 1) % slideCount)} className="grid h-9 w-9 place-items-center rounded-full text-xl text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">‹</button>
            <span className="text-xs font-semibold text-white">{(heroImageIndex % slideCount) + 1} / {slideCount}</span>
            <button type="button" aria-label="Next destination photo" onClick={() => setHeroImageIndex(i => (i + 1) % slideCount)} className="grid h-9 w-9 place-items-center rounded-full text-xl text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">›</button>
            {!prefersReducedMotion && <button type="button" onClick={() => setPaused(v => !v)} aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'} className="grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">{paused ? '▶' : 'Ⅱ'}</button>}
          </div>
        </div>}

        <div className="mx-auto w-full max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-white">
            <p className="hero-enter inline-flex items-center rounded-full border border-white/30 bg-slate-950/25 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-sm sm:text-xs">
              Himachal Holidays <span className="mx-2 text-amber-300">•</span> India Tours <span className="mx-2 text-amber-300">•</span> Hotels & Stays <span className="mx-2 text-amber-300">•</span> Private Cabs
            </p>

            <h1 className="hero-enter mt-5 font-serif-title text-[2.65rem] font-bold leading-[1.04] tracking-tight drop-shadow-[0_4px_22px_rgba(0,0,0,.55)] sm:text-6xl lg:text-7xl">
              Discover Himachal. <span className="text-amber-300">Explore India.</span>
            </h1>

            <p className="hero-enter mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/90 drop-shadow sm:text-base sm:leading-7">
              Private cabs, hotel options, personalised tour plans and travel assistance across Himachal and India.
            </p>

            <a
              href="#hero-trip-search"
              className="hero-enter mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-8 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Plan Your Trip <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <div className="relative z-20 -mt-16 px-4 pb-9 sm:-mt-20 sm:px-6 lg:px-8">
        {/* Service Selector Tabs */}
        <div role="group" aria-label="Choose a travel service" className="mx-auto mb-2 flex max-w-5xl flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('package')}
            aria-pressed={activeTab === 'package'}
            className={`inline-flex min-w-[88px] flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-bold leading-tight transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:flex-none sm:px-3.5 sm:py-1.5 sm:text-xs ${
              activeTab === 'package'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-slate-900/70 text-white/90 backdrop-blur-md hover:bg-slate-800'
            }`}
          >
            <span className="whitespace-normal text-center leading-tight">🏔️ Tour Packages</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hotel')}
            aria-pressed={activeTab === 'hotel'}
            className={`inline-flex min-w-[88px] flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-bold leading-tight transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:flex-none sm:px-3.5 sm:py-1.5 sm:text-xs ${
              activeTab === 'hotel'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-slate-900/70 text-white/90 backdrop-blur-md hover:bg-slate-800'
            }`}
          >
            <span className="whitespace-normal text-center leading-tight">🏨 Verified Hotels</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cab')}
            aria-pressed={activeTab === 'cab'}
            className={`inline-flex min-w-[88px] flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-bold leading-tight transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:flex-none sm:px-3.5 sm:py-1.5 sm:text-xs ${
              activeTab === 'cab'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-slate-900/70 text-white/90 backdrop-blur-md hover:bg-slate-800'
            }`}
          >
            <span className="whitespace-normal text-center leading-tight">🚖 Taxi &amp; Cabs</span>
          </button>
        </div>

        <form
          id="hero-trip-search"
          onSubmit={handleSearch}
          className="hero-enter mx-auto grid max-w-5xl grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white/95 p-3 text-left shadow-[0_24px_70px_rgba(15,23,42,.22)] backdrop-blur-xl sm:grid-cols-[1.25fr_1fr_1fr_auto] sm:items-center sm:gap-0 sm:p-3"
        >
          {activeTab === 'hotel' ? (
            <>
              <div className="min-w-0 px-3 py-2 sm:px-4">
                <label htmlFor="hero-hotel-city" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Hotel City / Destination</label>
                <div className="mt-1 flex items-center gap-2">
                  <Building2 className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-hotel-city" value={hotelCity} onChange={(e) => setHotelCity(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Shimla (39 Real Photos Available)">Shimla (Near Mall Road)</option>
                    <option value="Manali (22 Real Photos Available)">Manali (Riverside Cottages)</option>
                    <option value="Kasol (Parvati Valley)">Kasol (Alpine Retreat)</option>
                    <option value="Amritsar (Near Golden Temple)">Amritsar (Heritage Boutique)</option>
                    <option value="Srinagar (Dal Lake Houseboat & Resort)">Srinagar (Dal Lake &amp; Houseboat)</option>
                    <option value="Dharamshala & McLeodganj">Dharamshala &amp; McLeodganj</option>
                    <option value="Dalhousie Hill Stays">Dalhousie</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-hotel-date" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Check-in dates</label>
                <div className="mt-1 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-hotel-date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Pick a Date">Any date</option>
                    <option value="This Week (Immediate)">This week</option>
                    <option value="Next 30 Days">Next 30 days</option>
                    <option value="Summer Season">Summer season</option>
                    <option value="Winter & Snow Season">Winter &amp; snow</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-hotel-cat" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Room / Stay Category</label>
                <div className="mt-1 flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-hotel-cat" value={hotelCategory} onChange={(e) => setHotelCategory(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="3-Star Deluxe Room">3-Star Deluxe Room</option>
                    <option value="4-Star Luxury Resort">4-Star Luxury Resort</option>
                    <option value="Riverside Cottage / Swiss Camp">Riverside Cottage / Camp</option>
                    <option value="Family Suite (2 Rooms)">Family Suite (2 Rooms)</option>
                    <option value="Honeymoon Special Room">Honeymoon Special Room</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="pt-1 sm:pl-2 sm:pt-0">
                <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-900/15 transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 active:scale-[.98] sm:w-auto">
                  <Search className="h-4 w-4" /> Find Hotels
                </button>
              </div>
            </>
          ) : activeTab === 'cab' ? (
            <>
              <div className="min-w-0 px-3 py-2 sm:px-4">
                <label htmlFor="hero-cab-route" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Pickup &amp; Route</label>
                <div className="mt-1 flex items-center gap-2">
                  <Car className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-cab-route" value={cabRoute} onChange={(e) => setCabRoute(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Chandigarh to Shimla / Manali">Chandigarh to Shimla / Manali</option>
                    <option value="Manali local sightseeing">Manali Local</option>
                    <option value="Shimla local sightseeing">Shimla Local</option>
                    <option value="Shimla to Chandigarh">Shimla to Chandigarh</option>
                    <option value="Shimla to Manali">Shimla to Manali</option>
                    <option value="Manali to Shimla">Manali to Shimla</option>
                    <option value="Manali to Chandigarh">Manali to Chandigarh</option>
                    <option value="Chandigarh local sightseeing">Chandigarh Local</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-cab-date" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Travel dates</label>
                <div className="mt-1 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-cab-date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Pick a Date">Any date</option>
                    <option value="This Week (Immediate)">This week</option>
                    <option value="Next 30 Days">Next 30 days</option>
                    <option value="Summer Season">Summer season</option>
                    <option value="Winter & Snow Season">Winter &amp; snow</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-cab-vehicle" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Vehicle Type</label>
                <div className="mt-1 flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-cab-vehicle" value={cabVehicle} onChange={(e) => setCabVehicle(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Swift Dzire / Etios (Sedan)">Swift Dzire / Etios (Sedan)</option>
                    <option value="Maruti Ertiga (6-Seater MUV)">Maruti Ertiga (6-Seater MUV)</option>
                    <option value="Toyota Innova Crysta (Luxury SUV)">Toyota Innova Crysta (SUV)</option>
                    <option value="Tempo Traveller (12-16 Seater)">Tempo Traveller (Group)</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="pt-1 sm:pl-2 sm:pt-0">
                <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-900/15 transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 active:scale-[.98] sm:w-auto">
                  <Search className="h-4 w-4" /> Find Cabs
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0 px-3 py-2 sm:px-4">
                <label htmlFor="hero-destination" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Destination</label>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-destination" value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Shimla & Manali (Himachal)">Shimla &amp; Manali</option>
                    <option value="Spiti Valley Expedition">Spiti Valley</option>
                    <option value="Leh Ladakh Nubra & Pangong">Leh Ladakh</option>
                    <option value="Jammu & Kashmir Paradise">Jammu &amp; Kashmir</option>
                    <option value="Kerala Backwaters">Kerala</option>
                    <option value="Uttarakhand">Uttarakhand</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Goa">Goa</option>
                    <option value="North East India">North East India</option>
                    <option value="Custom India Tour">Custom India Tour</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-travel-date" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Travel dates</label>
                <div className="mt-1 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-travel-date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="Pick a Date">Any date</option>
                    <option value="This Week (Immediate)">This week</option>
                    <option value="Next 30 Days">Next 30 days</option>
                    <option value="Summer Season">Summer season</option>
                    <option value="Winter & Snow Season">Winter &amp; snow</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="min-w-0 border-t border-slate-100 px-3 py-2 sm:border-l sm:border-t-0 sm:px-4">
                <label htmlFor="hero-travellers" className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Travellers</label>
                <div className="mt-1 flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-amber-600" />
                  <select id="hero-travellers" value={travellers} onChange={(e) => setTravellers(e.target.value)} className="w-full min-w-0 appearance-none rounded-sm bg-transparent text-sm font-bold text-slate-800 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">
                    <option value="1 Traveller (Solo)">1 Traveller (Solo)</option>
                    <option value="2 Adults">2 Adults</option>
                    <option value="Family (3-4 Persons)">Family (3–4)</option>
                    <option value="Group (5-8 Persons)">Group (5–8)</option>
                    <option value="Large Group (Tempo / Bus)">9+ travellers</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
              </div>

              <div className="pt-1 sm:pl-2 sm:pt-0">
                <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-900/15 transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 active:scale-[.98] sm:w-auto">
                  <Search className="h-4 w-4" /> Find my trip
                </button>
              </div>
            </>
          )}
        </form>

        <p className="mt-4 text-center text-[10px] font-medium tracking-wide text-slate-500 sm:text-xs">
          Shimla <span className="mx-1 text-amber-600">·</span> Manali <span className="mx-1 text-amber-600">·</span> Spiti <span className="mx-1 text-amber-600">·</span> Ladakh <span className="mx-1 text-amber-600">·</span> Kashmir <span className="mx-1 text-amber-600">·</span> Kerala <span className="mx-1 text-amber-600">·</span> Tours across India
        </p>
      </div>
    </>
  );
};
