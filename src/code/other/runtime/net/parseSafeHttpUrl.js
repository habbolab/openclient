function parseSafeHttpUrl(i, e) {
  if (!i.trim()) return null;
  try {
    let url = new URL(i, e);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}
__name(parseSafeHttpUrl, "parseSafeHttpUrl");
