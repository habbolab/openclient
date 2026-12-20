function isWindowContainer(window) {
  if (window === null) return false;
  let candidate = window;
  return (
    typeof candidate.getChildAt == "function" && typeof candidate.numChildren == "number" && "iterator" in candidate
  );
}
__name(isWindowContainer, "isWindowContainer_");
function isDesktopWindow(window) {
  return window === null ? false : typeof window.getActiveWindow == "function";
}
__name(isDesktopWindow, "isDesktopWindow");
