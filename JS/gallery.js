
/* ==========================================
   IMAGEVERSE - DYNAMIC GALLERY ENGINE
========================================== */


/* 1. CONFIGURATION */

const galleryConfig = {
    initialCount: 6,
    loadCount: 3
};


/* 2. APPLICATION STATE */

let visibleCount = galleryConfig.initialCount;

let currentImages = [...images];


/* 3. DOM ELEMENTS */

const galleryElement =
    document.getElementById("galleryGrid");

const imageCountElement =
    document.getElementById("imageCount");

const loadMoreButton =
    document.getElementById("loadMoreBtn");

const loadingElement =
    document.getElementById("galleryLoading");

const sortSelect =
    document.getElementById("sortImages");


/* 4. GENERATE IMAGE CARD */

function createImageCard(image, index) {

    const card = document.createElement("article");

    card.className = `gallery-card ${image.size}`;

    card.style.animationDelay = `${index * 60}ms`;

    // Image element

    const img = document.createElement("img");

    img.src = image.image;

    img.alt = image.title;

    img.loading = "lazy";

    img.decoding = "async";

    // Image overlay

    const overlay = document.createElement("div");

    overlay.className = "gallery-overlay";

    const category = document.createElement("span");

    category.className = "image-category";

    category.textContent = image.category;

    const title = document.createElement("h3");

    title.textContent = image.title;

    const description = document.createElement("p");

    description.textContent = image.description;

    const details = document.createElement("div");

    details.className = "image-details";

    details.append(category, title, description);

    overlay.appendChild(details);

    // Image metadata footer

    const footer = document.createElement("div");

    footer.className = "gallery-card-footer";

    const photographer = document.createElement("span");

    photographer.textContent = image.photographer;

    const arrow = document.createElement("span");

    arrow.className = "image-arrow";

    arrow.textContent = "↗";

    footer.append(photographer, arrow);

    // Assemble card

    card.append(img, overlay, footer);

    // Store image ID for future lightbox integration

    card.dataset.imageId = image.id;

    return card;

}


/* 5. RENDER GALLERY */

function renderGallery() {

    galleryElement.innerHTML = "";

    const visibleImages =
        currentImages.slice(0, visibleCount);

    const fragment = document.createDocumentFragment();

    visibleImages.forEach((image, index) => {

        const card = createImageCard(image, index);

        fragment.appendChild(card);

    });

    galleryElement.appendChild(fragment);

    updateGalleryInfo();

}


/* 6. UPDATE GALLERY INFORMATION */

function updateGalleryInfo() {

    imageCountElement.textContent =
        `${currentImages.length} photographs`;

    const hasMore =
        visibleCount < currentImages.length;

    loadMoreButton.style.display =
        hasMore ? "inline-flex" : "none";

}


/* 7. LOAD MORE IMAGES */

function loadMoreImages() {

    loadMoreButton.disabled = true;

    loadingElement.classList.add("active");

    setTimeout(() => {

        visibleCount += galleryConfig.loadCount;

        renderGallery();

        loadingElement.classList.remove("active");

        loadMoreButton.disabled = false;

    }, 500);

}


/* 8. SORT IMAGES */

function sortImages(sortType) {

    const sortedImages = [...currentImages];

    if (sortType === "title") {

        sortedImages.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

    }

    else if (sortType === "category") {

        sortedImages.sort((a, b) =>
            a.category.localeCompare(b.category)
        );

    }

    currentImages = sortedImages;

    renderGallery();

}


/* 9. EVENT LISTENERS */

loadMoreButton.addEventListener(
    "click",
    loadMoreImages
);


sortSelect.addEventListener("change", (event) => {

    sortImages(event.target.value);

});


/* 10. INITIALIZE GALLERY */

renderGallery();
