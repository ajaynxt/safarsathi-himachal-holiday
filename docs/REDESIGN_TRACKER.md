# Redesign tracker

Inventory taken on 24 December 2026 from `main`, every other branch, the live sitemap and all folders. Total website pages found: 20. No other branch holds an extra page. Three pages were added.

"Tested" means: rendered in Chrome at 320, 360, 390, 430, 768, 1024, 1280 and 1920 px with no sideways overflow or script error, automated WCAG 2 A/AA check with no violations, all internal links and section links open, one H1, title, description and canonical present. Safari, Firefox and real phones have not been tested.

| Page | URL | Component in `src/pages.tsx` | Redesigned | Tested |
|---|---|---|---|---|
| Homepage | `/` | `Home` | Yes | Yes |
| Himachal tours | `/himachal-tour-packages/` | `Himachal` | Yes | Yes |
| Shimla Manali | `/shimla-manali-tour/` | `ShimlaManali` | Yes | Yes |
| Spiti Valley | `/spiti-valley-tour/` | `Spiti` | Yes | Yes |
| Ladakh | `/ladakh-tour-packages/` | `Ladakh` | Yes | Yes |
| Kashmir | `/kashmir-tour-packages/` | `Kashmir` | Yes | Yes |
| Kerala | `/kerala-tour-packages/` | `Kerala` | Yes | Yes |
| Destinations | `/destinations/` | `Destinations` | Yes | Yes |
| India tours | `/india-tour-packages/` | `India` | Yes | Yes |
| Hotels | `/hotels/` | `Hotels` | Yes | Yes |
| Shimla hotels | `/shimla-hotels/` | `CityHotel` | Yes | Yes |
| Manali hotels | `/manali-hotels/` | `CityHotel` | Yes | Yes |
| Amritsar hotels | `/amritsar-hotels/` | `CityHotel` | Yes | Yes |
| Srinagar hotels | `/srinagar-hotels/` | `CityHotel` | Yes | Yes |
| Himachal taxi | `/himachal-taxi-service/` | `TaxiHub` | Yes | Yes |
| Shimla taxi | `/shimla-taxi-service/` | `CityTaxi` | Yes | Yes |
| Chandigarh taxi | `/chandigarh-taxi-service/` | `CityTaxi` | Yes | Yes |
| Manali taxi | `/manali-taxi-service/` | `CityTaxi` | Yes | Yes |
| Privacy | `/privacy/` | `Privacy` | Yes | Yes |
| 404 | `/404.html` | `NotFound` | Yes | Yes |
| Trip planner (new) | `/plan-my-trip/` | `PlanPage` | Yes | Yes |
| Honeymoon (new) | `/honeymoon-packages/` | `Honeymoon` | Yes | Yes |
| Contact (new) | `/contact/` | `Contact` | Yes | Yes |

## Live check, 24 December 2026

Published through pull requests 5 and 6. Opened on https://safarsathi.in after publishing: homepage, Spiti Valley, privacy and the 404 page. The other pages come from the same published build, which passed the link and page checks, but were not opened one by one on the live site.

## Open items

- GitHub Pages source needs to be switched to "GitHub Actions" by the owner, then `_config.yml` deleted.
- Done 25 December 2026: the website address is now New Bus Stand, Tutikandi, Shimla 171004, the same as the Google listing (confirmed by the owner).

- Live Google reviews need a Google API key. The site links to the Google listing instead.
- Done 28 December 2026: trips by state, moods, a 2D and 3D route map, planning on WhatsApp and a page for each trip. The map is our own drawing, so it needs no map provider.
- Photos are still needed for Kasol, Jibhi, Dharamshala, Dalhousie, the Devi temples, Rishikesh and Haridwar. Their cards show the route map until then.
- Automatic price estimates need confirmed rates for stays, vehicles, meals and activities.
- Terms, cancellation and refund pages need the owner's rules.
- Reels need genuine videos.
- Hotel photos stay as they are (owner's own). A few show a hotel name or watermark.
- The owner will supply new location and vehicle photos.
- Rajasthan, Goa, North East, Delhi and Uttarakhand photos still load from Wikimedia and Unsplash.
