/* =================================
   1. SELECT HTML ELEMENTS
================================= */

const themeToggle = document.getElementById("themeToggle");

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");


/* =================================
2. THEME TOGGLE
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
3. LOAD SAVED THEME
================================= */

const savedTheme = localStorage.getItem("imageverse-theme");

if (savedTheme === "light") {

document.body.classList.add("light-theme");

themeToggle.textContent = "☾";

}

/* =================================
4. MOBILE NAVIGATION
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