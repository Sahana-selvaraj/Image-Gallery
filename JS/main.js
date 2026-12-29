const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const toastElement = document.getElementById("toast");
const backToTopButton = document.getElementById("backToTop");
let toastTimer = null;

function showToast(message, kind = "info") {
    toastElement.textContent = message;
    toastElement.dataset.kind = kind;
    toastElement.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastElement.classList.remove("visible"), 2800);
}

window.showToast = showToast;

function updateBackToTop() {
    const visible = window.scrollY > 520;
    backToTopButton.classList.toggle("visible", visible);
    backToTopButton.setAttribute("aria-hidden", String(!visible));
    backToTopButton.tabIndex = visible ? 0 : -1;
}

let scrollUpdatePending = false;
window.addEventListener("scroll", () => {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;
    window.requestAnimationFrame(() => {
        updateBackToTop();
        scrollUpdatePending = false;
    });
}, { passive: true });

backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
updateBackToTop();

function setTheme(theme, persist = true) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    themeToggle.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    if (persist) {
        try {
            localStorage.setItem("imageverse-theme", theme);
        } catch {
            // Theme switching remains available when storage is disabled.
        }
    }
}

let savedTheme = "light";
try {
    savedTheme = localStorage.getItem("imageverse-theme") || "light";
} catch {
    // Start with the redesigned light palette.
}
setTheme(savedTheme, false);

themeToggle.addEventListener("click", () => {
    setTheme(document.body.classList.contains("dark-theme") ? "light" : "dark");
});

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

let revealObserver = null;
if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
}

function observeReveals(root = document) {
    const elements = root.querySelectorAll(".reveal-on-scroll:not(.is-visible)");
    elements.forEach(element => {
        if (revealObserver) revealObserver.observe(element);
        else element.classList.add("is-visible");
    });
}

document.querySelectorAll(".hero-content, .hero-image, .section-heading, .collection-card, .gallery-header, .about").forEach(element => {
    element.classList.add("reveal-on-scroll");
});
observeReveals();

const sectionObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.querySelectorAll("a").forEach(link => {
            link.classList.toggle("active", link.hash === `#${entry.target.id}`);
        });
    });
}, { rootMargin: "-25% 0px -65% 0px" }) : null;

document.querySelectorAll("main section[id]").forEach(section => sectionObserver?.observe(section));
