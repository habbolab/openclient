function toGeneratedBundleUrl(url) {
  // patch 059-release-layout
  let [path, query = ""] = url.split("?");
  let match = path.replace(/\\/g, "/").match(/^(.*)\/bundles\/([^/]+)\.swf$/i);
  if (match == null) return null;
  return `${match[1]}/bundles/${toKebabCase(match[2]).replace(/^habbo-/, "")}.hab${query ? `?${query}` : ""}`;
  // end patch 059-release-layout
}
__name(toGeneratedBundleUrl, "toGeneratedBundleUrl");
