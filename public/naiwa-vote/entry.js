'use strict';
// Previously /naiwa/ served the survivor ballot. Preserve bookmarks and private results links.
if (location.hash.startsWith('#results=') || new URLSearchParams(location.search).has('role')) {
  location.replace('/naiwa-survivors/' + location.search + location.hash);
}
