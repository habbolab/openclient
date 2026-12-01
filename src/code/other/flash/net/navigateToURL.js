function navigateToURL(i, e = "_self", t = false) {
  if (typeof globalThis.window > "u") return;
  let r = parseSafeHttpUrl(i.url, window.document?.baseURI ?? window.location.href);
  if (!r) return;
  let a = Reflect.get(globalThis, "__flashNavigateToURL");
  if (typeof a == "function") {
    a(r.href);
    return;
  }
  if (e === "_self") {
    window.location.assign(r.href);
    return;
  }
  let s = window.open(r.href, e, e === "_blank" || e === "" ? "noopener" : void 0);
  if (t) {
    s?.focus();
  }
}
__name(navigateToURL, "navigateToURL_");
