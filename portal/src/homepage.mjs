// Both Pages and the local portal server serve these files at the public URLs.
export function homepageAsset(pathname) {
  if (pathname === '/' || pathname === '/index.html') return '/introduction/';
  if (pathname === '/en/' || pathname === '/en/index.html') return '/introduction/en/';
  return null;
}

// Match page bookmarks only. Files (including workshop calendars), admin
// tools, APIs and downloads keep their existing routes.
export function publicDestination(pathname) {
  const match = /^\/(en\/)?(about|roadmap|studio|showcase|recap|workshops|learn)(?:\/([^/.]+))?(?:\/index\.html|\/)?$/.exec(pathname);
  if (!match) return null;
  const [, language, section, slug] = match;
  const root = language ? '/en/' : '/';
  let target = 'program';
  switch (section) {
    case 'about': target = 'leads'; break;
    case 'showcase': target = 'recap/12-22'; break;
    case 'recap':
      target = 'recap';
      if (slug === 'ws1-1026') target += '/10-26';
      if (slug === 'ax-hackathon-1031') target += '/10-31';
      if (slug === 'ws2-1102') target += '/11-02';
      if (slug === 'studio-1102') target = 'program';
      break;
    case 'workshops':
    case 'learn':
      if (slug === '01') target = 'recap/10-26';
      if (slug === '02') target = 'recap/11-02';
      if (slug === '03' || slug === '04') target = 'recap/12-20';
      break;
  }
  return root + '#' + target;
}
