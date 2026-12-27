import { srcset } from './ui';

const DIR = '/images/travel-hero/';
const photo = (desktop: string, mobile: string, position = '50% 50%') => ({ desktop: DIR + desktop + '.webp', mobile: DIR + mobile + '.webp', position });
export const HOME_SLIDES = [
  photo('kashmir-shikara', 'kashmir-winter'),
  photo('spiti-monastery', 'spiti-monastery-mobile'),
  photo('golden-himalayas', 'golden-himalayas-mobile'),
  photo('snow-trekking', 'snow-trekking-mobile'),
  photo('kashmir-winter', 'kashmir-shikara-mobile', '50% 55%'),
];
const responsive = (path: string) => srcset(path) || path;
export function HomeHeroPhotos() {
  const slides = HOME_SLIDES.map(s => ({ ...s, desktopSet: responsive(s.desktop), mobileSet: responsive(s.mobile) }));
  const first = slides[0];
  return <>
    <div className="hero-photo-stage" data-home-photos={JSON.stringify(slides)} aria-hidden="true">
      <picture className="hero-photo is-current">
        <source media="(max-width: 700px)" srcSet={first.mobileSet} sizes="100vw" />
        <img src={first.desktop} srcSet={first.desktopSet} sizes="100vw" alt="" loading="eager" {...{ fetchpriority: 'high' }} decoding="async" style={{ objectPosition: first.position }} />
      </picture>
    </div>
    <button className="hero-photo-toggle" type="button" data-hero-toggle hidden aria-label="Pause background slideshow" title="Pause background slideshow">Ⅱ</button>
  </>;
}
