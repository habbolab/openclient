function parseSafeHttpUrl(i, e) {
  if (!i.trim()) return null;
  try {
    let t = new URL(i, e);
    return (t.protocol === "https:" || t.protocol === "http:") && !t.username && !t.password ? t : null;
  } catch {
    return null;
  }
}
__name(parseSafeHttpUrl, "parseSafeHttpUrl");
