# ImageVerse

ImageVerse is a responsive, client side photography gallery with an editorial paper and cobalt palette plus a persistent night theme. It uses the image collection in `JS/data.js` and loads photographs from Unsplash.

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server. Keep the `CSS` and `JS` folder names as written because the page references those paths.

## Features

- Responsive navigation and light/dark theme preference
- Curated collection links that filter the gallery
- Search across titles, categories, descriptions, and photographer names
- Category filtering, sorting, and incremental loading
- Saved photographs stored in the browser, with a saved only filter
- Reveal animations and active section navigation using `IntersectionObserver`
- Image lightbox with swipe, keyboard navigation, zoom, fullscreen, and download

The gallery content is maintained in `JS/data.js`. Each entry includes a title, category, description, photographer label, image URL, display size, and date.
