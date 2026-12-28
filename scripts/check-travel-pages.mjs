import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const sitemap=readFileSync('dist/sitemap.xml','utf8');
for(const [,url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){const path=new URL(url).pathname;const file='dist'+path+'index.html';assert(existsSync(file),file+' missing');const html=readFileSync(file,'utf8');assert(html.includes(url),'Canonical missing '+url);assert(/<h1[ >]/i.test(html),'H1 missing '+url);for(const [,src] of html.matchAll(/src="(\/images\/[^"]+)"/g)){assert(existsSync('dist'+src),'Image missing '+src);}}
assert(readFileSync('dist/robots.txt','utf8').includes('https://safarsathi.in/sitemap.xml'));
console.log('Sitemap, public HTML, robots and referenced local images validated');

const errorPage=readFileSync('dist/404.html','utf8');assert(errorPage.includes('noindex,follow'));assert(!sitemap.includes('/404.html'));for(const [,href] of errorPage.matchAll(/href="(\/[^"]*)"/g)){const target=href.endsWith('/')?href+'index.html':href;assert(existsSync('dist'+target),'Broken 404 link '+href);}console.log('Custom 404 page and links validated');

const variantsFile='dist/images/optimized/manifest.json';if(existsSync(variantsFile)){const manifest=JSON.parse(readFileSync(variantsFile,'utf8'));assert(Object.keys(manifest).length>=90,'Missing photo variants');for(const items of Object.values(manifest)){assert(items.length>0);for(const item of items)assert(existsSync('dist'+item.src),'Missing WebP '+item.src);}const home=readFileSync('dist/index.html','utf8');assert(home.includes('imagesrcset='),'Missing responsive hero preload');const gallery=readFileSync('dist/shimla-hotels/index.html','utf8');assert(gallery.includes('srcset=')&&gallery.includes('/images/optimized/'),'Static hotel WebP sources missing');console.log('Responsive WebP variants, hero preload and hotel images validated');}

for(const [,url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){const html=readFileSync('dist'+new URL(url).pathname+'index.html','utf8');assert(html.includes('src="/measurement.js"')||html.includes('src="./measurement.js"'),'Missing measurement script '+url);assert(!html.includes('trackSafarConversion'),'Legacy conversion handler '+url);assert(!html.includes('gtm.js?id=GTM-WFW2KCVS'),'Unreviewed GTM '+url);}
assert(existsSync('dist/measurement.js'));assert(existsSync('dist/privacy/index.html'));console.log('Privacy notice and shared lead measurement validated');

// Every internal link on every page must open a page, and page-section links must have a target.
{const {readdirSync}=await import('node:fs');const walk=d=>readdirSync('dist'+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):e.name==='index.html'?[d]:[]);const pages=walk('/');const read=p=>readFileSync('dist'+p+'index.html','utf8');
for(const p of pages){const html=read(p);assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'One H1 expected '+p);assert(/<title>[^<]{10,}/.test(html)&&/name="description"/.test(html),'Metadata missing '+p);
for(const [,href] of html.matchAll(/href="([\/#][^"]*)"/g)){const [path,hash]=href.split('#');const target=(path||p).split('?')[0];const file='dist'+(target.endsWith('/')?target+'index.html':target);assert(existsSync(file),'Broken link '+href+' on '+p);if(hash&&target.endsWith('/'))assert(read(target).includes('id="'+hash+'"'),'Missing section '+href+' on '+p);}}
console.log('Links, headings and metadata validated on '+pages.length+' pages');}
await import('./check-seo.mjs');

// Guard against misleading whole-destination prices and unapproved package rates.
const himachal=readFileSync('dist/himachal-tour-packages/index.html','utf8');
assert(!/<h1[^>]*>[^<]*₹/.test(himachal),'Himachal H1 must not advertise a fixed package price');
assert(himachal.includes('Shimla group, 2N/3D')&&himachal.includes('From ₹6,000 per person')&&himachal.includes('Triple sharing (3 people)'),'Shimla triple-sharing offer missing');
for(const p of ['/','/himachal-tour-packages/','/shimla-manali-tour/','/honeymoon-packages/','/shimla-manali-package-from-mumbai/','/shimla-manali-package-from-bengaluru/','/shimla-manali-package-from-ahmedabad/','/about/','/blog/himachal-trip-budget/']){
 const html=readFileSync('dist'+p+'index.html','utf8');assert(!/₹(?:32,500|9,500|12,000)/.test(html),'Old package rate on '+p);
}
console.log('Customized package pricing and separate Shimla group rate validated');

// Customer-facing copy must not expose internal sales language or legacy mixed-language labels.
const aboutCopy=readFileSync('dist/about/index.html','utf8');
assert(aboutCopy.includes('Vehicle Categories')&&aboutCopy.includes('Accommodation Options')&&aboutCopy.includes('Trip Duration'),'Professional About categories missing');
for(const p of ['/','/about/','/himachal-tour-packages/','/shimla-manali-tour/','/honeymoon-packages/']){const html=readFileSync('dist'+p+'index.html','utf8');assert(!/Koi lead khona nahi hai|Gaadi category|Kam budget:|Rate date ke hisab se confirm hoga|Kya milega \(included\)|Kya nahi milega \(not included\)/i.test(html),'Legacy customer-facing copy on '+p);}
console.log('Professional customer-facing wording validated');

// Keep booking, cancellation and refund terms consistent across the public policy pages.
for(const path of ['terms','cancellation-policy','refund-policy']) {const html=readFileSync('dist/'+path+'/index.html','utf8');assert(html.includes('90 days')&&html.includes('consumer rights')||html.includes('90 days')&&html.includes('consumer protection law'),'Date-change and consumer rights missing on '+path);assert(html.includes('28 December 2026'),'Policy update date missing on '+path);}
const bookingTerms=readFileSync('dist/terms/index.html','utf8');assert(bookingTerms.includes('30% advance')&&bookingTerms.includes('remaining 70%')&&bookingTerms.includes('7 days before departure'),'Booking payment schedule missing');
const cancellation=readFileSync('dist/cancellation-policy/index.html','utf8');for(const label of ['15 days or more','8–14 days','4–7 days','0–3 days / no-show','Up to 10%','Up to 25%','Up to 40%'])assert(cancellation.includes(label),'Vehicle charge schedule missing: '+label);
const refundPolicy=readFileSync('dist/refund-policy/index.html','utf8');assert(refundPolicy.includes('7–10 working days')&&refundPolicy.includes('advance is not automatically non-refundable'),'Refund processing terms missing');
console.log('Booking, cancellation and refund terms validated');
