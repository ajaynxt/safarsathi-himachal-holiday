import { useCallback, useEffect, useState } from 'react';
import { COMPANY_INFO } from './data/travelData';
import { TopBanner } from './components/TopBanner';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TrustBar } from './components/TrustBar';
import { PopularDestinations } from './components/PopularDestinations';
import { TripPlans } from './components/TripPlans';
import { HoneymoonPackages } from './components/HoneymoonPackages';
import { VehicleFleet } from './components/VehicleFleet';
import { HotelShowcase } from './components/HotelShowcase';
import { BentoExperience } from './components/BentoExperience';
import { WhyChooseUs } from './components/WhyChooseUs';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { AdventureBanner } from './components/AdventureBanner';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { StickyMobileBar } from './components/StickyMobileBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { IntroLoader } from './components/IntroLoader';


const featuredOffers = [
  { title: 'Shimla Manali Couple Tour', category: 'Couple', duration: '5 Nights / 6 Days', guests: '2 Adults', image: 'https://images.pexels.com/photos/2140513/pexels-photo-2140513.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/destinations/manali.jpg', fallbackAlt: 'Manali mountain landscape in Himachal Pradesh', alt: 'Couple holding hands on a bridge in Manali, India', source: 'https://www.pexels.com/photo/man-and-woman-standing-outdoor-2140513/', photoLocation: 'Manali', highlights: ['5 nights hotel accommodation', 'Taxi service', 'Chandigarh pickup & drop', 'Breakfast & dinner', 'One candlelight dinner', 'One bonfire evening', 'Complimentary cake', 'Welcome drink'], price: 32500, unit: 'couple' },
  { title: 'Manali & Shimla Honeymoon', category: 'Honeymoon', duration: '5 Nights / 6 Days', guests: '2 Adults', image: 'https://images.pexels.com/photos/31601254/pexels-photo-31601254.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/destinations/manali.jpg', fallbackAlt: 'Mountain scenery in Manali', alt: 'Couple in a snowy mountain landscape in Manali, India', source: 'https://www.pexels.com/photo/romantic-couple-in-snowy-mountain-landscape-31601254/', photoLocation: 'Manali', highlights: ['4 nights Manali + 1 night Shimla', 'Ask for confirmed hotel and honeymoon inclusions'], price: null, unit: 'couple' },
  { title: 'Amritsar Honeymoon Escape', category: 'Honeymoon', duration: '1 Day', guests: '2 Adults', image: 'https://images.pexels.com/photos/15669533/pexels-photo-15669533.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/hotels/amritsar/amritsar_01.jpeg', fallbackAlt: 'Amritsar hotel reference photo', alt: 'Golden Temple at sunrise in Amritsar, India', source: 'https://www.pexels.com/photo/the-golden-temple-in-amritsar-india-15669533/', photoLocation: 'Amritsar', highlights: ['Golden Temple, Attari Border & Jallianwala Bagh', 'Hotel, breakfast & dinner', 'Pickup: Amritsar'], price: 12000, unit: 'couple' },
  { title: 'Shimla Romantic Getaway', category: 'Honeymoon', duration: '2 Nights / 3 Days', guests: '2 Adults', image: 'https://images.pexels.com/photos/29302803/pexels-photo-29302803.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/destinations/shimla_night.jpg', fallbackAlt: 'Shimla at night', alt: 'Couple relaxing in a Himachal Pradesh forest, India', source: 'https://www.pexels.com/photo/couple-relaxing-in-himachal-pradesh-forest-29302803/', photoLocation: 'Himachal Pradesh', highlights: ['Breakfast, dinner & taxi', 'Pickup and drop: Shimla Railway Station, ISBT or MC Parking'], price: 9500, unit: 'couple' },
  { title: 'Shimla Solo Escape', category: 'Solo travel', duration: '2 Nights / 3 Days', guests: '1 Adult', image: 'https://images.pexels.com/photos/842155/pexels-photo-842155.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/destinations/shimla.jpg', fallbackAlt: 'Scenic Shimla hillside', alt: 'Backpacker looking at snowy mountains in Shimla, India', source: 'https://www.pexels.com/photo/photography-of-man-in-black-hooded-jacket-and-red-backpack-facing-snow-covered-mountain-842155/', photoLocation: 'Shimla', highlights: ['Sharing-basis hotel and taxi', 'Breakfast, dinner & local sightseeing', 'Pickup: Shimla Railway Station or ISBT'], price: 6000, unit: 'person' },
  { title: 'Manali Solo Adventure', category: 'Solo travel', duration: '3 Nights / 4 Days', guests: '1 Adult', image: 'https://images.pexels.com/photos/32112820/pexels-photo-32112820.jpeg?auto=compress&cs=tinysrgb&w=1000', fallbackImage: '/images/destinations/manali.jpg', fallbackAlt: 'Manali mountain landscape', alt: 'Traveller with a backpack enjoying the mountains in Manali, India', source: 'https://www.pexels.com/photo/serene-mountain-view-in-manali-india-32112820/', photoLocation: 'Manali', highlights: ['Sharing-basis hotel and taxi', 'Breakfast, dinner & local sightseeing', 'Pickup: Manali Bus Stand'], price: 9500, unit: 'person' },
];


function BudgetPlanner({onEnquire}: {onEnquire:(name:string)=>void}) {
  const [budget,setBudget]=useState(35000);
  const [party,setParty]=useState('2 Adults');
  const matches=featuredOffers.filter(o=>o.guests===party && o.price!==null && o.price<=budget);
  return <section id="budget-planner" className="bg-[#e4efe8] px-4 py-12 sm:py-16">
    <div className="mx-auto max-w-6xl rounded-[28px] border border-white bg-white/80 p-5 shadow-lg backdrop-blur-md sm:p-9">
      <p className="text-xs font-bold uppercase tracking-widest text-[#146348]">Your trip, your budget</p>
      <h2 className="mt-2 text-3xl font-bold text-[#123d35]">Find a holiday within your budget</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <label className="block font-semibold" htmlFor="budget-party">Travellers</label>
          <select id="budget-party" className="w-full rounded-xl border border-slate-300 bg-white p-3" value={party} onChange={e=>setParty(e.target.value)}><option>2 Adults</option><option>1 Adult</option></select>
          <label className="block font-semibold" htmlFor="trip-budget">Total budget: ₹{budget.toLocaleString('en-IN')}</label>
          <input id="trip-budget" type="range" min={5000} max={100000} step={500} value={budget} onChange={e=>setBudget(Number(e.target.value))} className="w-full accent-[#146348]" />
          <p className="text-sm text-slate-600">Compare listed package prices. Final rates, dates, availability and extras require confirmation.</p>
        </div>
        <div aria-live="polite" className="space-y-3">
          {matches.length===0 && <p className="text-slate-700">No listed offer matches this budget. Request a custom quotation.</p>}
          {matches.map(o=><div key={o.title} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white bg-[#f5f8f6] p-4"><div><h3 className="font-bold text-[#123d35]">{o.title}</h3><p className="text-sm text-slate-600">{o.duration}</p><p className="font-bold text-[#146348]">₹{o.price?.toLocaleString('en-IN')} / {o.unit}</p></div><button type="button" onClick={()=>onEnquire(o.title+' | Budget ₹'+budget+' | '+party)} className="rounded-full bg-[#f47b20] px-4 py-2 text-sm font-bold text-slate-950">Enquire</button></div>)}
          <button type="button" onClick={()=>onEnquire('Custom holiday | Budget ₹'+budget+' | '+party)} className="w-full rounded-full bg-[#146348] px-5 py-3 font-bold text-white">Request custom trip</button>
        </div>
      </div>
    </div>
  </section>;
}

function FeaturedOffers() {
  const [filter, setFilter] = useState('All');
  const [roomDecoration, setRoomDecoration] = useState(false);
  const filters = ['All', 'Honeymoon', 'Couple', 'Solo travel'];
  return (
    <section id="featured-offers" aria-labelledby="featured-offers-title" className="bg-[#fbf8f4] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#80572c]">Safar Sathi travel offers</p>
        <h2 id="featured-offers-title" className="mt-2 font-serif-title text-3xl font-bold text-[#421e29] sm:text-5xl">Find your perfect getaway</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Couple escapes and sharing-basis solo holidays. Choose your package and request availability and a confirmed quotation directly from our team.</p>
        <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Filter travel offers">
          {filters.map(option => <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${filter === option ? 'border-[#421e29] bg-[#421e29] text-white' : 'border-slate-300 bg-white text-slate-700'}`}>{option}</button>)}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredOffers.filter(offer => filter === 'All' || offer.category === filter || (filter === 'Honeymoon' && offer.title === 'Shimla Manali Couple Tour')).map(offer => {
            const hasDecoration = offer.title === 'Shimla Manali Couple Tour';
            const rate = offer.price === null ? 'Request quotation' : '₹' + offer.price.toLocaleString('en-IN') + ' / ' + offer.unit;
            const message = ['Hello Safar Sathi, I am interested in this package:', offer.title, offer.duration, offer.guests, ...offer.highlights, 'Rate: ' + rate, ...(hasDecoration ? [roomDecoration ? 'Optional room decoration for 1 day: requested (from ₹2,000 extra); estimated total from ₹34,500' : 'Optional room decoration: not selected'] : []), 'Please confirm availability, final price, exact inclusions and booking terms.'].join('\n');
            return (
              <article key={offer.title} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e9dfd5] bg-white shadow-sm transition-shadow hover:shadow-xl">
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img src={offer.image} alt={offer.alt} loading="lazy" decoding="async" className="h-full w-full object-cover object-center transition-transform duration-500 motion-safe:group-hover:scale-[1.025]" onError={e => { const img = e.currentTarget; if (!img.dataset.fallback) { img.dataset.fallback = '1'; img.src = offer.fallbackImage; img.alt = offer.fallbackAlt; } }} />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#421e29]">{offer.category}</span>
                  <span className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-3 py-2 text-sm font-extrabold text-emerald-800 shadow-sm">{rate}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-xl font-bold text-[#421e29]">{offer.title}</h3>
                  <p className="mt-1 text-[10px] text-slate-500"><a className="underline" href={offer.source} target="_blank" rel="noopener noreferrer">Stock photo</a> · {offer.photoLocation}, India</p>
                  <p className="mt-2 text-sm font-semibold text-slate-600">{offer.duration} · {offer.guests}</p>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-slate-500">Package highlights</p>
                  <ul className="mb-4 mt-2 space-y-2 text-sm leading-5 text-slate-600">
                    {offer.highlights.map(detail => <li key={detail} className="flex gap-2"><span aria-hidden="true" className="font-bold text-emerald-700">✓</span><span>{detail}</span></li>)}
                  </ul>
                  {hasDecoration && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-rose-800">Optional honeymoon add-on</p>
                    <label className="mt-2 flex cursor-pointer items-start gap-3 text-sm font-semibold text-slate-800">
                      <input type="checkbox" checked={roomDecoration} onChange={e => setRoomDecoration(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-rose-700" />
                      <span>Room decoration (1 day)<span className="block text-rose-800">From ₹2,000 extra</span></span>
                    </label>
                    <p className="mt-2 text-xs text-slate-600">Not included in the base package. Final decoration quote depends on your requirements.</p>
                  </div>}
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <p className="text-xl font-extrabold text-emerald-800">{rate}</p>
                    {hasDecoration && roomDecoration && <p role="status" className="mt-2 text-sm font-bold text-rose-800">Estimated total with decoration: from ₹34,500 / couple</p>}
                    <p className="mt-1 text-xs text-slate-500">Subject to dates, availability and final quotation.</p>
                    <a href={COMPANY_INFO.whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="mt-4 flex w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800">Enquire on WhatsApp</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-500">Stock photos were selected from Indian locations and illustrate the trip experience, not actual Safar Sathi guests or guaranteed properties. Confirm exact stays, transport, sightseeing, applicable taxes and any additional charges before booking.</p>
      </div>
    </section>
  );
}

const INTRO_SESSION_KEY = 'safar-sathi-intro-seen';

function shouldShowIntro() {
  if (typeof window === 'undefined') return false;

  try {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !prefersReducedMotion && window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    // If session persistence is unavailable, skip the intro rather than replay it on every visit.
    return false;
  }
}

export function App() {
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingType, setBookingType] = useState<'package' | 'cab' | 'hotel' | 'volvo' | 'ticket'>('package');
  const [selectedItemName, setSelectedItemName] = useState('');

  useEffect(() => {
    if (!showIntro) return;

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      setShowIntro(false);
    }
  }, [showIntro]);

  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window)) return;
    const selector = 'main section[id] h2, #destinations .group, #packages article, #hotels .group';
    const targets = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const observer = new IntersectionObserver(entries => {
      let stagger = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        if (preference.matches) return;
        element.style.setProperty('--safar-motion-delay', Math.min(stagger++ * 55, 165) + 'ms');
        element.classList.add('safar-editorial-enter');
      });
    }, { threshold: 0.12 });
    targets.forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight * 0.9) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const handleOpenBooking = (type: 'package' | 'cab' | 'hotel' | 'volvo' | 'ticket' = 'package', itemName = '') => {
    setBookingType(type);
    setSelectedItemName(itemName);
    setIsBookingOpen(true);
  };

  const handleDestinationSelect = (destName: string) => {
    handleOpenBooking('package', `${destName} Tour Enquiry`);
  };

  return (
    <div className="safar-glass min-h-screen flex flex-col bg-white">
      {showIntro && <IntroLoader onComplete={handleIntroComplete} />}
      <style>{"@keyframes safarEditorialEnter{from{translate:0 15px;opacity:.78}to{translate:0 0;opacity:1}}\n@keyframes safarMountainDrift{from{scale:1}to{scale:1.035}}\n@media(prefers-reduced-motion:no-preference){.safar-editorial-enter{animation:safarEditorialEnter .68s cubic-bezier(.2,.75,.2,1) var(--safar-motion-delay,0ms) both}main>section:first-child>div:first-child>img{animation:safarMountainDrift 7s ease-out both}}\n@media(prefers-reduced-motion:reduce){.safar-editorial-enter,main>section:first-child>div:first-child>img{animation:none!important}}\n"}</style>
      <TopBanner />
      <Navbar onOpenBooking={(type, item) => handleOpenBooking(type || 'package', item || '')} />
      <main className="flex-1">
        <Hero
          onOpenBooking={(type, item) => handleOpenBooking(type || 'package', item || '')}
          onSearchPackages={(dest) => handleOpenBooking('package', dest)}
        />
        <TrustBar />
        <BudgetPlanner onEnquire={(name) => handleOpenBooking('package', name)} />
        <FeaturedOffers />
        <PopularDestinations onSelectDestination={handleDestinationSelect} />
        <HoneymoonPackages onEnquire={(itemName) => handleOpenBooking('package', itemName)} />
        <TripPlans onBookTrip={(tripName) => handleOpenBooking('package', tripName)} />
        <VehicleFleet onBookCab={(carName) => handleOpenBooking('cab', carName)} />
        <HotelShowcase onBookHotel={(hotelName) => handleOpenBooking('hotel', hotelName)} />
        <BentoExperience onOpenBooking={handleOpenBooking} />
        <WhyChooseUs />
        <ReviewsSection />
        <FaqSection />
        <AdventureBanner />
        <section aria-labelledby="travel-booking-guide" className="bg-[#fbf8f4] py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="travel-booking-guide" className="font-serif-title text-2xl font-bold text-[#421e29] sm:text-3xl">Plan your Himachal holiday and taxi booking</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <article className="rounded-xl border border-[#e9dfd5] bg-white p-5"><h3 className="text-lg font-bold text-[#421e29]">Shimla and Manali holidays</h3><p className="mt-2 text-sm leading-6 text-slate-600">Compare couple holidays, family trips and custom itineraries with hotel options, sightseeing and private transport. Tell us your arrival point, travel dates, guest count and preferred stay category so we can prepare a route and quotation.</p><a href="/shimla-manali-tour/" className="mt-3 inline-block text-sm font-semibold text-[#80572c] underline">Explore Shimla–Manali tours ↗</a></article>
              <article className="rounded-xl border border-[#e9dfd5] bg-white p-5"><h3 className="text-lg font-bold text-[#421e29]">Private taxi bookings in Himachal</h3><p className="mt-2 text-sm leading-6 text-slate-600">Request a cab for local sightseeing, Chandigarh pickup and drop or an agreed outstation itinerary. Compare vehicle capacity and route fares before booking. The final fare depends on route, distance, vehicle, dates and applicable charges.</p><a href="/himachal-taxi-service/" className="mt-3 inline-block text-sm font-semibold text-[#80572c] underline">Compare taxi services ↗</a></article>
              <article className="rounded-xl border border-[#e9dfd5] bg-white p-5"><h3 className="text-lg font-bold text-[#421e29]">Hotels and tailored travel plans</h3><p className="mt-2 text-sm leading-6 text-slate-600">Browse hotel options in Shimla, Manali, Amritsar and Srinagar. Confirm room availability, meal plans, transport, optional activities and exclusions in writing. For family, solo or honeymoon trips, share your budget and preferences before confirming a booking.</p><a href="/hotels/" className="mt-3 inline-block text-sm font-semibold text-[#80572c] underline">Explore hotels ↗</a></article>
            </div>
            <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-[#80572c]"><a href="/shimla-taxi-service/" className="underline">Shimla taxi</a><a href="/manali-taxi-service/" className="underline">Manali taxi</a><a href="/chandigarh-taxi-service/" className="underline">Chandigarh taxi</a></p>
          </div>
        </section>
        <ContactSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <StickyMobileBar onOpenBooking={() => handleOpenBooking('package', 'Custom India Tour Enquiry')} />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialType={bookingType}
        itemName={selectedItemName}
      />
    </div>
  );
}

export default App;
