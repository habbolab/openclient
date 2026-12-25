function resolveHttpRequestUrl(url, isAnonymousGet) {
  if (url === "" || httpRequestUrlResolver == null) return url;
  try {
    let resolvedUrl = httpRequestUrlResolver(url, isAnonymousGet);
    return resolvedUrl === "" ? url : resolvedUrl;
  } catch {
    return url;
  }
}
__name(resolveHttpRequestUrl, "resolveHttpRequestUrl");
