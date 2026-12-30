/** Opens any tabs that hide an element. */
export function openContainingTabs(element: Element): void {
  let panel = element.closest('[role="tabpanel"][hidden]');
  while (panel) {
    document.getElementById(panel.getAttribute("aria-labelledby") ?? "")?.click();
    panel = panel.parentElement?.closest('[role="tabpanel"][hidden]') ?? null;
  }
}

export function scrollToContent(element: Element, options?: ScrollIntoViewOptions): void {
  openContainingTabs(element);
  // The opened tabs render before the next frame.
  window.requestAnimationFrame(() => element.scrollIntoView(options));
}
