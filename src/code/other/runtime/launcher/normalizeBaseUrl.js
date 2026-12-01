function normalizeBaseUrl(i) {
  return i != null && i !== ""
    ? i.endsWith("/")
      ? i
      : `${i}/`
    : typeof document < "u" && document.baseURI !== ""
      ? new URL("./", document.baseURI).toString()
      : "/";
}
__name(normalizeBaseUrl, "normalizeBaseUrl");
