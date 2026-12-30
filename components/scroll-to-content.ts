/** Scrolls to an element, first opening any tabs that hide it. */
export function scrollToContent(element: Element, options?: ScrollIntoViewOptions): void {
  let panel = element.closest('[role="tabpanel"][hidden]');
  while (panel) {
    document.getElementById(panel.getAttribute("aria-labelledby") ?? "")?.click();
    panel = panel.parentElement?.closest('[role="tabpanel"][hidden]') ?? null;
  }
  // The opened panels render before the next frame.
  window.requestAnimationFrame(() => element.scrollIntoView(options));
}
