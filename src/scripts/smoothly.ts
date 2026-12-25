/** Make a change to the page with a cross-fade, where the browser can and the visitor has not asked for less motion. */
export const smoothly = (change: () => void) => {
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) change();
  else document.startViewTransition(change);
};
