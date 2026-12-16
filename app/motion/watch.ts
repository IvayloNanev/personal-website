// One IntersectionObserver per option set, shared by every element that asks for the same options.
type Callback = (entry: IntersectionObserverEntry) => void;
type Shared = { io: IntersectionObserver; callbacks: Map<Element, Callback> };

const shared = new Map<string, Shared>();

/** Calls `callback` whenever `el` crosses the given threshold. Returns a function that stops watching. */
export function watch(el: Element, callback: Callback, options: { threshold?: number; rootMargin?: string } = {}) {
  const key = `${options.threshold ?? 0}|${options.rootMargin ?? "0px"}`;
  let entry = shared.get(key);
  if (!entry) {
    const callbacks = new Map<Element, Callback>();
    const io = new IntersectionObserver((entries) => {
      for (const item of entries) callbacks.get(item.target)?.(item);
    }, options);
    entry = { io, callbacks };
    shared.set(key, entry);
  }
  const { io, callbacks } = entry;
  callbacks.set(el, callback);
  io.observe(el);
  return () => {
    callbacks.delete(el);
    io.unobserve(el);
  };
}

/** True when the inline head script turned motion on (JavaScript running and no reduced-motion preference). */
export const motionOn = () => document.documentElement.classList.contains("js");
