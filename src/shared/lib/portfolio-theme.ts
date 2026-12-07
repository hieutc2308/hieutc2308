export const portfolioThemeKey = "portfolio-theme";

// Apply a saved preference before the browser paints the page.
export const portfolioThemeScript = `
try {
  if (localStorage.getItem(${JSON.stringify(portfolioThemeKey)}) === "light") {
    document.documentElement.dataset.theme = "light";
  }
} catch {}
`;
