const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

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
