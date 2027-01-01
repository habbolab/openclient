function toGeneratedBundleUrl(url) {
  // patch 059-release-layout
  let [e, r = ""] = url.split("?");
  let i = e.replace(/\\/g, "/").match(/^(.*)\/bundles\/([^/]+)\.swf$/i);
  if (i == null) return null;
  return `${i[1]}/bundles/${toKebabCase(i[2]).replace(/^habbo-/, "")}.hab${r ? `?${r}` : ""}`;
  // end patch 059-release-layout
}
__name(toGeneratedBundleUrl, "toGeneratedBundleUrl");
