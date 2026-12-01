function resolveHttpRequestUrl(i, e) {
  if (i === "" || httpRequestUrlResolver == null) return i;
  try {
    let t = httpRequestUrlResolver(i, e);
    return t === "" ? i : t;
  } catch {
    return i;
  }
}
__name(resolveHttpRequestUrl, "resolveHttpRequestUrl");
