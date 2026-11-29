export const portfolioThemeKey = "portfolio-theme";
export const privatePortfolioRoute = /^\/places(?:\/|$)/;

// Apply a saved preference before the browser paints the page.
export const portfolioThemeScript = `
if (${privatePortfolioRoute}.test(location.pathname)) {
  document.documentElement.setAttribute("data-fixed-dark", "");
}
try {
  if (localStorage.getItem(${JSON.stringify(portfolioThemeKey)}) === "light") {
    document.documentElement.dataset.theme = "light";
  }
} catch {}
`;
