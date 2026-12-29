const galleryConfig = { initialCount: 9, loadCount: 6 };
let visibleCount = galleryConfig.initialCount;
let currentImages = [...images];
let activeSort = "default";
let favoritesOnly = false;
let favoriteImageIds = new Set();

try {
    const savedFavorites = JSON.parse(localStorage.getItem("imageverse-favorites") || "[]");
    if (Array.isArray(savedFavorites)) favoriteImageIds = new Set(savedFavorites);
} catch {
    favoriteImageIds = new Set();
}

const galleryElement = document.getElementById("galleryGrid");
const imageCountElement = document.getElementById("imageCount");
const loadMoreButton = document.getElementById("loadMoreBtn");
const loadingElement = document.getElementById("galleryLoading");
const sortSelect = document.getElementById("sortImages");
const favoritesToggle = document.getElementById("favoritesToggle");
let isLoadingImages = false;

function imageFallbackData(title) {
    const safeTitle = String(title || "Image unavailable")
        .replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&apos;" })[character])
        .slice(0, 34);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640"><rect width="960" height="640" fill="#e7e4dc"/><circle cx="780" cy="105" r="190" fill="#d9defd"/><path d="M0 520 250 270l170 165 160-210 380 300v115H0z" fill="#a9b3e9"/><path d="m0 560 260-200 190 160 170-150 340 230v40H0z" fill="#7588db"/><text x="48" y="570" fill="#22283a" font-family="Arial,sans-serif" font-size="26" font-weight="700">IMAGE UNAVAILABLE</text><text x="48" y="608" fill="#4a5064" font-family="Arial,sans-serif" font-size="20">${safeTitle}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function updateFavoriteCount() {
    if (favoritesToggle) {
        favoritesToggle.textContent = `${favoritesOnly ? "Viewing saved" : "Saved"} (${favoriteImageIds.size})`;
    }
}

function toggleFavorite(imageId) {
    const wasSaved = favoriteImageIds.has(imageId);
    if (favoriteImageIds.has(imageId)) favoriteImageIds.delete(imageId);
    else favoriteImageIds.add(imageId);

    try {
        localStorage.setItem("imageverse-favorites", JSON.stringify([...favoriteImageIds]));
    } catch {
        // Favorites remain usable for this session if storage is unavailable.
    }
    updateFavoriteCount();
    const imageTitle = images.find(image => image.id === imageId)?.title || "Photograph";
    window.showToast?.(`${wasSaved ? "Removed from saved" : "Saved"}: ${imageTitle}`, "success");

    if (favoritesOnly) {
        applyFilters();
        return;
    }

    const card = galleryElement.querySelector(`[data-image-id="${imageId}"]`);
    const button = card?.querySelector(".favorite-toggle");
    if (button) {
        const isSaved = favoriteImageIds.has(imageId);
        button.setAttribute("aria-pressed", String(isSaved));
        button.setAttribute("aria-label", isSaved ? "Remove from saved photographs" : "Save photograph");
        button.textContent = isSaved ? "♥" : "♡";
        if (!wasSaved && isSaved) {
            button.classList.remove("is-just-saved");
            void button.offsetWidth;
            button.classList.add("is-just-saved");
            window.setTimeout(() => button.classList.remove("is-just-saved"), 500);
        }
    }
}

function createImageCard(image, index) {
    const card = document.createElement("article");
    card.className = `gallery-card ${image.size}`;
    card.classList.add("reveal-on-scroll");
    card.style.animationDelay = `${Math.min(index * 45, 360)}ms`;
    card.dataset.imageId = image.id;
    card.tabIndex = 0;
    card.setAttribute("aria-label", `Open ${image.title}`);

    const img = document.createElement("img");
    img.dataset.sourceUrl = image.image;
    img.addEventListener("load", () => card.classList.add("image-loaded"), { once: true });
    img.addEventListener("error", () => {
        card.classList.add("image-loaded", "image-error");
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "true";
        img.alt = `${image.title} (image unavailable)`;
        img.src = imageFallbackData(image.title);
    });
    img.src = image.image;
    img.alt = image.title;
    img.loading = "lazy";
    img.decoding = "async";

    const overlay = document.createElement("div");
    overlay.className = "gallery-overlay";
    const details = document.createElement("div");
    details.className = "image-details";
    const category = document.createElement("span");
    category.className = "image-category";
    category.textContent = image.category;
    const title = document.createElement("h3");
    title.textContent = image.title;
    const description = document.createElement("p");
    description.textContent = image.description;
    details.append(category, title, description);
    overlay.appendChild(details);

    const footer = document.createElement("div");
    footer.className = "gallery-card-footer";
    const photographer = document.createElement("span");
    photographer.textContent = image.photographer;
    const favoriteButton = document.createElement("button");
    const isSaved = favoriteImageIds.has(image.id);
    favoriteButton.type = "button";
    favoriteButton.className = "favorite-toggle";
    favoriteButton.setAttribute("aria-pressed", String(isSaved));
    favoriteButton.setAttribute("aria-label", isSaved ? "Remove from saved photographs" : "Save photograph");
    favoriteButton.textContent = isSaved ? "♥" : "♡";
    footer.append(photographer, favoriteButton);
    card.append(img, overlay, footer);

    return card;
}

function renderGallery() {
    galleryElement.replaceChildren();
    const fragment = document.createDocumentFragment();
    currentImages.slice(0, visibleCount).forEach((image, index) => {
        fragment.appendChild(createImageCard(image, index));
    });
    galleryElement.appendChild(fragment);

    if (currentImages.length === 0) {
        const empty = document.createElement("p");
        empty.className = "gallery-empty";
        empty.textContent = favoritesOnly
            ? "No saved photographs match these filters yet. Save an image with the heart button."
            : "No photographs match your search. Try another term or clear the filters.";
        galleryElement.appendChild(empty);
    }

    imageCountElement.textContent = `${currentImages.length} ${currentImages.length === 1 ? "photograph" : "photographs"}`;
    loadMoreButton.hidden = visibleCount >= currentImages.length;
    updateFavoriteCount();
    observeReveals(galleryElement);
}

function loadMoreImages() {
    if (isLoadingImages || visibleCount >= currentImages.length) return;
    isLoadingImages = true;
    loadMoreButton.disabled = true;
    loadingElement.classList.add("active");
    window.setTimeout(() => {
        visibleCount += galleryConfig.loadCount;
        renderGallery();
        loadingElement.classList.remove("active");
        loadMoreButton.disabled = false;
        isLoadingImages = false;
    }, 240);
}

function sortImages(sortType) {
    activeSort = sortType;
    if (sortType === "title") {
        currentImages.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortType === "category") {
        currentImages.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    } else {
        const order = new Map(images.map((image, index) => [image.id, index]));
        currentImages.sort((a, b) => order.get(a.id) - order.get(b.id));
    }
    renderGallery();
}

galleryElement.addEventListener("click", event => {
    const favoriteButton = event.target.closest(".favorite-toggle");
    if (!favoriteButton) return;
    event.preventDefault();
    event.stopPropagation();
    const card = favoriteButton.closest(".gallery-card");
    toggleFavorite(Number(card.dataset.imageId));
});

loadMoreButton.addEventListener("click", loadMoreImages);
sortSelect.addEventListener("change", event => sortImages(event.target.value));

const loadMoreSentinel = document.getElementById("loadMoreSentinel");
if ("IntersectionObserver" in window) {
    const infiniteScrollObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting) && !loadMoreButton.hidden) loadMoreImages();
    }, { rootMargin: "320px 0px", threshold: 0 });
    infiniteScrollObserver.observe(loadMoreSentinel);
}

renderGallery();
