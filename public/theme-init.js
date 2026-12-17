(() => {
  try {
    const stored = window.localStorage.getItem("pixelmart-theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const isDark = stored === "dark" || (stored !== "light" && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
})();
