function normalizeBaseUrl(baseUrl) {
  return baseUrl != null && baseUrl !== ""
    ? baseUrl.endsWith("/")
      ? baseUrl
      : `${baseUrl}/`
    : typeof document < "u" && document.baseURI !== ""
      ? new URL("./", document.baseURI).toString()
      : "/";
}
__name(normalizeBaseUrl, "normalizeBaseUrl");
