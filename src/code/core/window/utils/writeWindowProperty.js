function writeWindowProperty(i, e, t) {
  let r = i;
  if (typeof r.setProperty == "function") {
    r.setProperty(e, t);
    return;
  }
  i[e] = t;
}
__name(writeWindowProperty, "writeWindowProperty");
