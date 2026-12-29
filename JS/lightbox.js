const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const imageCounter = document.getElementById("imageCounter");
const closeBtn = document.getElementById("closeLightbox");
const prevBtn = document.getElementById("prevImage");
const nextBtn = document.getElementById("nextImage");
const zoomInBtn = document.getElementById("zoomIn");
const zoomOutBtn = document.getElementById("zoomOut");
const fullscreenBtn = document.getElementById("fullscreenLightbox");
const downloadBtn = document.getElementById("downloadImage");
const shareBtn = document.getElementById("shareImage");
const copyLinkBtn = document.getElementById("copyImageLink");
const gallery = document.getElementById("gallery");

let currentIndex = 0;
let lightboxImages = [];
let zoomLevel = 1;
let touchStart = null;
let closeTimer = null;
let previouslyFocusedElement = null;
let savedBodyOverflow = "";
let savedDocumentOverflow = "";

function getGalleryImages() {
    return [...document.querySelectorAll("#galleryGrid .gallery-card img")];
}

function updateLightbox() {
    const selectedImage = lightboxImages[currentIndex];
    const card = selectedImage.closest(".gallery-card");
    const sourceUrl = selectedImage.dataset.sourceUrl || selectedImage.currentSrc || selectedImage.src;
    lightboxImage.dataset.sourceUrl = sourceUrl;
    delete lightboxImage.dataset.fallbackApplied;
    lightboxImage.src = selectedImage.dataset.fallbackApplied ? selectedImage.src : sourceUrl;
    lightboxImage.alt = selectedImage.alt;
    lightboxTitle.textContent = card?.querySelector("h3")?.textContent || selectedImage.alt || "Untitled Image";
    imageCounter.textContent = `${currentIndex + 1} / ${lightboxImages.length}`;
    lightboxImage.style.transform = "scale(1)";
    zoomLevel = 1;
}

lightboxImage.addEventListener("error", () => {
    if (lightboxImage.dataset.fallbackApplied) return;
    lightboxImage.dataset.fallbackApplied = "true";
    lightboxImage.alt = `${lightboxTitle.textContent || "Photograph"} (image unavailable)`;
    lightboxImage.src = imageFallbackData(lightboxTitle.textContent);
    window.showToast?.("This image could not load. Showing a placeholder instead.", "error");
});

function getSelectedImageUrl() {
    return lightboxImages[currentIndex]?.dataset.sourceUrl
        || lightboxImages[currentIndex]?.currentSrc
        || lightboxImages[currentIndex]?.src
        || "";
}

async function copyText(text) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    const didCopy = document.execCommand("copy");
    temporaryInput.remove();
    if (!didCopy) throw new Error("Clipboard access is unavailable");
}

async function copyImageLink() {
    try {
        await copyText(getSelectedImageUrl());
        window.showToast?.("Image link copied to clipboard.", "success");
    } catch {
        window.showToast?.("Could not copy the image link. Check clipboard permissions.", "error");
    }
}

async function shareImage() {
    const shareData = {
        title: lightboxTitle.textContent || "ImageVerse photograph",
        text: `View ${lightboxTitle.textContent || "this photograph"}`,
        url: getSelectedImageUrl()
    };

    if (!navigator.share) {
        try {
            await copyText(shareData.url);
            window.showToast?.("Sharing is unavailable here, so the image link was copied.", "success");
        } catch {
            window.showToast?.("Could not share or copy the image link.", "error");
        }
        return;
    }

    try {
        await navigator.share(shareData);
        window.showToast?.("Image shared.", "success");
    } catch (error) {
        if (error.name === "AbortError") return;
        window.showToast?.("Could not share the image. Try copying its link.", "error");
    }
}

function openLightbox(index) {
    lightboxImages = getGalleryImages();
    if (!lightboxImages.length) return;

    window.clearTimeout(closeTimer);
    currentIndex = index;
    previouslyFocusedElement = document.activeElement;
    savedBodyOverflow = document.body.style.overflow;
    savedDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    updateLightbox();
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.classList.add("active");
    closeBtn.focus();
}

function closeLightbox() {
    if (!lightbox.classList.contains("active")) return;
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = savedBodyOverflow;
    document.documentElement.style.overflow = savedDocumentOverflow;
    previouslyFocusedElement?.focus();

    if (document.fullscreenElement === lightbox) {
        document.exitFullscreen?.().catch(() => {});
    }

    closeTimer = window.setTimeout(() => {
        if (!lightbox.classList.contains("active")) lightboxImage.removeAttribute("src");
    }, 320);
}

function nextImage() {
    if (!lightboxImages.length) return;
    currentIndex = (currentIndex + 1) % lightboxImages.length;
    updateLightbox();
}

function previousImage() {
    if (!lightboxImages.length) return;
    currentIndex = (currentIndex - 1 + lightboxImages.length) % lightboxImages.length;
    updateLightbox();
}

function setZoom(level) {
    zoomLevel = Math.max(1, Math.min(level, 3));
    lightboxImage.style.transform = `scale(${zoomLevel})`;
}

function zoomIn() {
    setZoom(zoomLevel + 0.25);
}

function zoomOut() {
    setZoom(zoomLevel - 0.25);
}

async function toggleFullscreen() {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else {
            await lightbox.requestFullscreen();
        }
    } catch (error) {
        fullscreenBtn.title = "Fullscreen is unavailable in this browser or context.";
    }
}

function updateFullscreenButton() {
    const isFullscreen = document.fullscreenElement === lightbox;
    fullscreenBtn.textContent = isFullscreen ? "⤢ Exit fullscreen" : "⛶ Fullscreen";
    fullscreenBtn.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
}

async function downloadImage() {
    const selectedImage = lightboxImages[currentIndex];
    if (!selectedImage) return;

    const safeTitle = (lightboxTitle.textContent || "image")
        .normalize("NFKD")
        .replace(/[^\w-]+/g, "-")
        .replace(/^-+|-+$/g, "") || "image";
    const imageUrl = selectedImage.dataset.sourceUrl || selectedImage.currentSrc || selectedImage.src;
    downloadBtn.disabled = true;
    downloadBtn.textContent = "Preparing…";

    try {
        const response = await fetch(imageUrl, { mode: "cors" });
        if (!response.ok) throw new Error("Image download failed");
        const blobUrl = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `${safeTitle}.jpg`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        window.showToast?.("Image download started.", "success");
    } catch {
        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = `${safeTitle}.jpg`;
        link.target = "_blank";
        link.rel = "noopener";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.showToast?.("Opened the image link. Use your browser to save it.", "info");
    } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = "⇩ Download";
    }
}

gallery.addEventListener("click", event => {
    const clickedCard = event.target.closest(".gallery-card");
    const clickedImage = clickedCard?.querySelector("img");
    if (!clickedImage) return;
    const index = getGalleryImages().indexOf(clickedImage);
    if (index !== -1) openLightbox(index);
});

gallery.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".gallery-card");
    if (!card || event.target !== card) return;
    event.preventDefault();
    const index = getGalleryImages().indexOf(card.querySelector("img"));
    if (index !== -1) openLightbox(index);
});

closeBtn.addEventListener("click", closeLightbox);
nextBtn.addEventListener("click", nextImage);
prevBtn.addEventListener("click", previousImage);
zoomInBtn.addEventListener("click", zoomIn);
zoomOutBtn.addEventListener("click", zoomOut);
fullscreenBtn.addEventListener("click", toggleFullscreen);
downloadBtn.addEventListener("click", downloadImage);
shareBtn.addEventListener("click", shareImage);
copyLinkBtn.addEventListener("click", copyImageLink);
document.addEventListener("fullscreenchange", updateFullscreenButton);

lightbox.addEventListener("dblclick", event => {
    if (event.target !== lightboxImage) return;
    setZoom(zoomLevel === 1 ? 2 : 1);
});

lightboxImage.addEventListener("touchstart", event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

lightboxImage.addEventListener("touchend", event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    if (deltaX < 0) nextImage();
    else previousImage();
}, { passive: true });

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
});

lightbox.addEventListener("touchmove", event => {
    if (event.target === lightbox) event.preventDefault();
}, { passive: false });

document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("active")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") nextImage();
    if (event.key === "ArrowLeft") previousImage();
    if (event.key === "+" || event.key === "=") zoomIn();
    if (event.key === "-") zoomOut();
});

updateFullscreenButton();
