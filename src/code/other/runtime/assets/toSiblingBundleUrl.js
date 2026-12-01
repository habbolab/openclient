function toSiblingBundleUrl(i) {
  try {
    let e = new URL(i);
    let t = e.search;
    return e.pathname.endsWith(".swf")
      ? ((e.pathname = e.pathname.slice(0, -4) + ".hab"), (e.search = t), e.toString())
      : e.pathname.endsWith(".hab")
        ? e.toString()
        : null;
  } catch {
    let [e, t = ""] = i.split("?");
    return e.endsWith(".swf") ? `${e.slice(0, -4)}.hab${t ? `?${t}` : ""}` : e.endsWith(".hab") ? i : null;
  }
}
__name(toSiblingBundleUrl, "toSiblingBundleUrl");
