/* THEMES: dark, light and matrix */

const THEMES = ["dark", "light", "matrix"];
const themeButtons = document.querySelectorAll("[data-theme]");
const rain = document.getElementById("matrix-rain");
const rainContext = rain.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const GLYPHS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロワン0123456789ABCDEF";
const CELL = 18;

let drops = [];
let rainTimer;

function drawRain() {
    // Fade the old glyphs toward transparent, so the page background stays visible
    rainContext.globalCompositeOperation = "destination-out";
    rainContext.fillStyle = "rgba(0, 0, 0, 0.09)";
    rainContext.fillRect(0, 0, rain.width, rain.height);
    rainContext.globalCompositeOperation = "source-over";
    rainContext.fillStyle = "#39e67f";

    drops.forEach((row, column) => {
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        rainContext.fillText(glyph, column * CELL, row * CELL);
        drops[column] = row * CELL > rain.height && Math.random() > 0.96 ? 0 : row + 1;
    });
}

function updateRain() {
    clearInterval(rainTimer);
    if (!document.body.classList.contains("matrix") || document.hidden) return;

    // Setting the size also clears the canvas
    rain.width = rain.clientWidth;
    rain.height = rain.clientHeight;
    rainContext.font = `${CELL - 4}px monospace`;
    const rows = Math.ceil(rain.height / CELL);
    drops = Array.from({ length: Math.ceil(rain.width / CELL) }, () => Math.floor(Math.random() * rows));

    // Start with full trails. With reduced motion this still frame is all there is
    for (let i = 0; i < 40; i++) drawRain();
    if (!reducedMotion.matches) rainTimer = setInterval(drawRain, 70);
}

function setTheme(theme) {
    document.body.classList.toggle("light", theme === "light");
    document.body.classList.toggle("matrix", theme === "matrix");
    themeButtons.forEach(button => button.setAttribute("aria-pressed", button.dataset.theme === theme));
    updateRain();
}

function savedTheme() {
    try {
        const theme = localStorage.getItem("theme");
        return THEMES.includes(theme) ? theme : "dark";
    } catch (error) {
        return "dark";
    }
}

function chooseTheme(theme) {
    setTheme(theme);
    try { localStorage.setItem("theme", theme); } catch (error) { /* theme lasts until reload */ }
}

// Used by "Switch theme" in the Workspace panel
function toggleTheme() {
    chooseTheme(THEMES[(THEMES.indexOf(savedTheme()) + 1) % THEMES.length]);
}

themeButtons.forEach(button => {
    button.addEventListener("click", () => chooseTheme(button.dataset.theme));
});

new ResizeObserver(updateRain).observe(rain);
document.addEventListener("visibilitychange", updateRain);
reducedMotion.addEventListener("change", updateRain);

setTheme(savedTheme());
