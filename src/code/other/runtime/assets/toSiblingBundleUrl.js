function toSiblingBundleUrl(bundleUrl) {
  try {
    let url = new URL(bundleUrl);
    let search = url.search;
    return url.pathname.endsWith(".swf")
      ? ((url.pathname = url.pathname.slice(0, -4) + ".hab"), (url.search = search), url.toString())
      : url.pathname.endsWith(".hab")
        ? url.toString()
        : null;
  } catch {
    let [path, query = ""] = bundleUrl.split("?");
    return path.endsWith(".swf")
      ? `${path.slice(0, -4)}.hab${query ? `?${query}` : ""}`
      : path.endsWith(".hab")
        ? bundleUrl
        : null;
  }
}
__name(toSiblingBundleUrl, "toSiblingBundleUrl");
