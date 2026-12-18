/** Shows the chapter hidden by the inline script in app/layout.tsx (html[data-deep]) once the linked reel or project is in place. */
export function revealDeepLink() {
  document.documentElement.removeAttribute("data-deep");
}
