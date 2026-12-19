/**
 * Light/dark theme handling.
 * With no stored choice the site follows the OS (prefers-color-scheme).
 * A choice made with the header toggle is stored and set as data-theme on <html>,
 * which styles.css maps to color-scheme.
 */
const STORAGE_KEY = 'theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return null;
  }
}

function isDark() {
  const theme = document.documentElement.dataset.theme || getStoredTheme();
  return theme ? theme === 'dark' : darkQuery.matches;
}

/** Applies a previously stored theme choice. Call as early as possible. */
export function applyStoredTheme() {
  const theme = getStoredTheme();
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
}

function createIcon(className, paths) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add(className);
  paths.forEach((d) => {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  });
  return svg;
}

/** Creates the header button that switches between light and dark. */
export function createThemeToggle() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-theme-toggle';
  button.setAttribute('aria-label', 'Dark theme');
  button.append(
    createIcon('icon-moon', ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z']),
    createIcon('icon-sun', [
      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
      'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    ]),
  );

  const sync = () => button.setAttribute('aria-pressed', isDark());
  sync();
  darkQuery.addEventListener('change', sync);

  button.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // storage unavailable: the choice lasts for this page view only
    }
    sync();
  });
  return button;
}
