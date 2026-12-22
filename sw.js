// Keeps a copy of the app on the device, so it opens at once and works without internet.
//
// There is no version number to look after. Each time the app is opened, every file is fetched again in the
// background, and the new set replaces the old one only when all of it has arrived. So a change you publish
// shows up the next time the app is opened.

// Other projects can live at the same web address, so only names starting with ascii-wallpaper are touched.
const APP = "ascii-wallpaper";
const EXTRA = "ascii-wallpaper-extra";
const HOME = new URL("./", location).pathname;
const FILES = ["./", "style.css", "app.js", "manifest.webmanifest", "icons/icon-192.png"];

async function refresh() {
  const app = await caches.open(APP);
  await app.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })));
  await extras().catch(() => {}); // the app still works without these
}

// The fonts and the video library come from other sites and never change, so one copy of each is enough.
async function extras() {
  const app = await caches.open(APP), extra = await caches.open(EXTRA);
  const keep = async (url) => {
    const have = await extra.match(url, { ignoreVary: true });
    if (have) return have;
    const r = await fetch(url, { mode: "cors", credentials: "omit" });
    if (r.ok) await extra.put(url, r.clone());
    return r;
  };
  const page = await (await app.match("./")).text(), code = await (await app.match("app.js")).text();
  await keep(code.match(/https:\/\/cdn\.jsdelivr\.net[^"]+/)[0]);
  for (const [, url] of page.matchAll(/href="(https:\/\/fonts[^"]+)"/g)) {
    const css = await (await keep(url)).text();
    await Promise.all([...new Set(css.match(/https:\/\/fonts\.gstatic\.com[^)]+/g))].map(keep));
  }
}

async function stored(key, request) {
  for (const name of [APP, EXTRA]) {
    const hit = await (await caches.open(name)).match(key, { ignoreVary: true });
    if (hit) return hit;
  }
  return fetch(request);
}

// A photo sent from another app's share menu waits here until the page, which opens next, picks it up.
async function take(request) {
  const photo = (await request.formData()).get("photo");
  if (photo?.size) {
    const extra = await caches.open(EXTRA), headers = { "x-name": encodeURIComponent(photo.name) };
    await extra.put("shared-photo", new Response(photo, { headers }));
  }
  return Response.redirect("./", 303);
}

addEventListener("install", (e) => {
  skipWaiting();
  e.waitUntil(refresh());
});

addEventListener("activate", (e) => e.waitUntil(clients.claim()));

addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  const ours = url.origin === location.origin && url.pathname.startsWith(HOME);
  const name = ours ? url.pathname.slice(HOME.length) : null;
  if (r.method === "POST" && name === "share") return e.respondWith(take(r));
  if (r.method !== "GET") return;
  if (r.mode === "navigate") {
    if (name !== "" && name !== "index.html") return; // something else, such as a picture opened on its own
    e.respondWith(stored("./", r));
    // A little later, so the page that is opening now gets all of its files from the same set.
    return e.waitUntil(new Promise((ok) => setTimeout(ok, 3000)).then(refresh).catch(() => {}));
  }
  e.respondWith(stored(r, r));
});
