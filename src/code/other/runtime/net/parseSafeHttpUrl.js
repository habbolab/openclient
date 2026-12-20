function parseSafeHttpUrl(urlText, baseUrl) {
  if (!urlText.trim()) return null;
  try {
    let url = new URL(urlText, baseUrl);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}
__name(parseSafeHttpUrl, "parseSafeHttpUrl");
