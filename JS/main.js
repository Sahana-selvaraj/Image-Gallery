<CodeBlock language="javascript" editable>
/* =================================
   1. SELECT HTML ELEMENTS
================================= */


const galleryGrid = document.getElementById("galleryGrid");

const themeToggle = document.getElementById("themeToggle");

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");

/* =================================
2. RENDER GALLERY
================================= */

function renderGallery(imageList) {

galleryGrid.innerHTML = "";

imageList.forEach((image) => {

const card = document.createElement("article");

card.className = "gallery-card";

const img = document.createElement("img");

img.src = image.image;
img.alt = image.title;
img.loading = "lazy";

const info = document.createElement("div");

info.className = "gallery-card-info";

const title = document.createElement("h3");

title.textContent = image.title;

const description = document.createElement("p");

description.textContent = image.category;

info.append(title, description);

card.append(img, info);

galleryGrid.appendChild(card);

});

}

/* =================================
3. THEME TOGGLE
================================= */

themeToggle.addEventListener("click", () => {

document.body.classList.toggle("light-theme");

const isLight =
document.body.classList.contains("light-theme");

themeToggle.textContent = isLight ? "☾" : "☀";

localStorage.setItem("imageverse-theme",
isLight ? "light" : "dark");

});

/* =================================
4. LOAD SAVED THEME
================================= */

const savedTheme = localStorage.getItem("imageverse-theme");

if (savedTheme === "light") {

document.body.classList.add("light-theme");

themeToggle.textContent = "☾";

}

/* =================================
5. MOBILE NAVIGATION
================================= */

menuToggle.addEventListener("click", () => {

navLinks.classList.toggle("show");

});

/* CLOSE MOBILE MENU AFTER CLICK */

navLinks.querySelectorAll("a").forEach(link => {

link.addEventListener("click", () => {

navLinks.classList.remove("show");

});

});

/* =================================
6. INITIALIZE WEBSITE
================================= */

renderGallery(images);
</CodeBlock>