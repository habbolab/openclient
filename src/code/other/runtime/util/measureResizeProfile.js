function measureResizeProfile(i, e, t, r) {
  if (getResizeProfile() == null) return e();
  let s = globalThis.performance?.now?.() ?? Date.now();
  try {
    return e();
  } finally {
    let o = globalThis.performance?.now?.() ?? Date.now();
    recordResizeProfileSample(i, o - s, t, r);
  }
}
__name(measureResizeProfile, "measureResizeProfile");
