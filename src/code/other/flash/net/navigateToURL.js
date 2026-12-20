function navigateToURL(request, target = "_self", focusWindow = false) {
  if (typeof globalThis.window > "u") return;
  let safeUrl = parseSafeHttpUrl(request.url, window.document?.baseURI ?? window.location.href);
  if (!safeUrl) return;
  let navigateHook = Reflect.get(globalThis, "__flashNavigateToURL");
  if (typeof navigateHook == "function") {
    navigateHook(safeUrl.href);
    return;
  }
  if (target === "_self") {
    window.location.assign(safeUrl.href);
    return;
  }
  let openedWindow = window.open(safeUrl.href, target, target === "_blank" || target === "" ? "noopener" : void 0);
  if (focusWindow) {
    openedWindow?.focus();
  }
}
__name(navigateToURL, "navigateToURL_");
