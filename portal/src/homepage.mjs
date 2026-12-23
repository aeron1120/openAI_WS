// Both Pages and the local portal server serve these files at the public URLs.
export function homepageAsset(pathname) {
  if (pathname === '/' || pathname === '/index.html') return '/introduction/';
  if (pathname === '/en/' || pathname === '/en/index.html') return '/introduction/en/';
  return null;
}
