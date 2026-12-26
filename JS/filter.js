const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const clearFilters = document.getElementById("clearFilters");
const searchBtn = document.getElementById("searchBtn");

function applyFilters() {

    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    currentImages = images.filter((image) => {

        const matchesSearch =
            image.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            image.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    visibleCount = galleryConfig.initialCount;

    renderGallery();
}

searchInput.addEventListener("input", applyFilters);

categoryFilter.addEventListener("change", applyFilters);

clearFilters.addEventListener("click", () => {

    searchInput.value = "";
    categoryFilter.value = "All";

    currentImages = [...images];
    visibleCount = galleryConfig.initialCount;

    renderGallery();

});

function searchImages() {
    const searchText = searchInput.value.toLowerCase();

    const filteredImages = images.filter(image =>
        image.title.toLowerCase().includes(searchText)
    );

    if (filteredImages.length === 0) {
        document.getElementById("gallery").innerHTML =
            "<h2>No images found!</h2>";
        return;
    }

    renderGallery(filteredImages);
}

searchBtn.addEventListener("click", searchImages);

searchInput.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        searchImages();
    }
});