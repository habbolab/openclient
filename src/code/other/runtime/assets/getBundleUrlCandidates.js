function getBundleUrlCandidates(a) {
  let e = [];
  let r = toGeneratedBundleUrl(a);
  let t = toSiblingBundleUrl(a);
  // patch 059-release-layout
  if (r != null) {
    e.push(r);
  }
  if (t != null && !e.includes(t)) {
    e.push(t);
  }
  // end patch 059-release-layout
  return e;
}
__name(getBundleUrlCandidates, "getBundleUrlCandidates");
