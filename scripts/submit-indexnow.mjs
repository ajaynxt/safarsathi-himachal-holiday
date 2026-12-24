// Tells Bing and the other IndexNow search engines about the pages in the live sitemap. Google does not take part in IndexNow.
// The key is public by design: it only proves that whoever sends the list can also publish files on safarsathi.in.
const SITE = 'https://safarsathi.in', key = 'fe67824c98dc1d557dca852e59e5855a';
const file = await fetch(`${SITE}/${key}.txt`); if (!file.ok || (await file.text()).trim() !== key) { console.error('The key file is not live yet'); process.exit(1); }
const urlList = [...(await (await fetch(SITE + '/sitemap.xml?t=' + Date.now())).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
for (const host of ['www.bing.com', 'api.indexnow.org']) {
  const r = await fetch(`https://${host}/indexnow`, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'safarsathi.in', key, keyLocation: `${SITE}/${key}.txt`, urlList }) });
  console.log(`IndexNow ${host}: HTTP ${r.status} for ${urlList.length} pages at ${new Date().toISOString()} ${(await r.text()).slice(0, 160)}`);
}
