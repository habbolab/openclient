function resolveHttpRequestUrl(url, e) {
  if (url === "" || httpRequestUrlResolver == null) return url;
  try {
    let resolvedUrl = httpRequestUrlResolver(url, e);
    return resolvedUrl === "" ? url : resolvedUrl;
  } catch {
    return url;
  }
}
__name(resolveHttpRequestUrl, "resolveHttpRequestUrl");
