const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const clearFilters = document.getElementById("clearFilters");
const searchBtn = document.getElementById("searchBtn");
const favoritesFilterButton = document.getElementById("favoritesToggle");

function applyFilters() {
    const searchText = searchInput.value.trim().toLocaleLowerCase();
    const selectedCategory = categoryFilter.value;

    currentImages = images.filter(image => {
        const searchableText = `${image.title} ${image.category} ${image.description} ${image.photographer}`.toLocaleLowerCase();
        const matchesSearch = searchableText.includes(searchText);
        const matchesCategory = selectedCategory === "All" || image.category === selectedCategory;
        const matchesFavorite = !favoritesOnly || favoriteImageIds.has(image.id);
        return matchesSearch && matchesCategory && matchesFavorite;
    });

    if (activeSort === "title") {
        currentImages.sort((a, b) => a.title.localeCompare(b.title));
    } else if (activeSort === "category") {
        currentImages.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    }
    visibleCount = galleryConfig.initialCount;
    renderGallery();
}

searchInput.addEventListener("input", applyFilters);
searchBtn.addEventListener("click", applyFilters);
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") applyFilters();
});
categoryFilter.addEventListener("change", applyFilters);
clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "All";
    activeSort = "default";
    document.getElementById("sortImages").value = "default";
    favoritesOnly = false;
    favoritesFilterButton.setAttribute("aria-pressed", "false");
    applyFilters();
});

favoritesFilterButton.addEventListener("click", () => {
    favoritesOnly = !favoritesOnly;
    favoritesFilterButton.setAttribute("aria-pressed", String(favoritesOnly));
    updateFavoriteCount();
    visibleCount = galleryConfig.initialCount;
    applyFilters();
});

document.querySelectorAll(".collection-card").forEach(card => {
    card.addEventListener("click", () => {
        const category = card.querySelector("h3")?.textContent.trim();
        const matchingCategory = category === "Portraits" ? "People" : category;
        if ([...categoryFilter.options].some(option => option.value === matchingCategory)) {
            categoryFilter.value = matchingCategory;
            applyFilters();
        }
    });
});
