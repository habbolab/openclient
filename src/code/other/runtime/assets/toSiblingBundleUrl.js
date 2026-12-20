function toSiblingBundleUrl(i) {
  try {
    let url = new URL(i);
    let search = url.search;
    return url.pathname.endsWith(".swf")
      ? ((url.pathname = url.pathname.slice(0, -4) + ".hab"), (url.search = search), url.toString())
      : url.pathname.endsWith(".hab")
        ? url.toString()
        : null;
  } catch {
    let [e, t = ""] = i.split("?");
    return e.endsWith(".swf") ? `${e.slice(0, -4)}.hab${t ? `?${t}` : ""}` : e.endsWith(".hab") ? i : null;
  }
}
__name(toSiblingBundleUrl, "toSiblingBundleUrl");
