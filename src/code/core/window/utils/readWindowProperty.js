function readWindowProperty(i, e) {
  let t = i;
  return (typeof t.getProperty == "function" ? t.getProperty(e) : i[e]) ?? null;
}
__name(readWindowProperty, "readWindowProperty");
