function getBundleUrlCandidates(bundleName) {
  let candidates = [];
  let generatedUrl = toGeneratedBundleUrl(bundleName);
  let siblingUrl = toSiblingBundleUrl(bundleName);
  // patch 059-release-layout
  if (generatedUrl != null) {
    candidates.push(generatedUrl);
  }
  if (siblingUrl != null && !candidates.includes(siblingUrl)) {
    candidates.push(siblingUrl);
  }
  // end patch 059-release-layout
  return candidates;
}
__name(getBundleUrlCandidates, "getBundleUrlCandidates");
