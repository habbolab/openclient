function toGeneratedBundleUrl(a) {
<<<<<<< ours
  // patch 059-release-layout
  let [e, r = ""] = a.split("?");
  let i = e.replace(/\\/g, "/").match(/^(.*)\/bundles\/([^/]+)\.swf$/i);
  if (i == null) return null;
  return `${i[1]}/bundles/${toKebabCase(i[2]).replace(/^habbo-/, "")}.hab${r ? `?${r}` : ""}`;
  // end patch 059-release-layout
||||||| old release
  try {
    let e = new URL(a);
    if (!e.pathname.endsWith(".swf") || !e.pathname.includes("/local_include/")) return null;
    let t = e.pathname.split("/").pop() ?? "";
    let r = stripExtension(t);
    return r === ""
      ? null
      : ((e.pathname = e.pathname.replace(/\/local_include\/[^/]+\.swf$/i, `/generated/${toKebabCase(r)}.hab`)),
        e.toString());
  } catch {
    let [e, r = ""] = a.split("?");
    let i = e.replace(/\\/g, "/").match(/^(.*)\/local_include\/([^/]+)\.swf$/i);
    if (i == null) return null;
    let s = i[1] ?? "";
    let o = i[2] ?? "";
    return o === "" ? null : `${s}/generated/${toKebabCase(o)}.hab${r ? `?${r}` : ""}`;
  }
=======
  try {
    let e = new URL(a);
    if (!e.pathname.endsWith(".swf") || !e.pathname.includes("/local_include/")) return null;
    let t = e.pathname.split("/").pop() ?? "";
    let r = stripExtension(t);
    return r === ""
      ? null
      : ((e.pathname = e.pathname.replace(/\/local_include\/[^/]+\.swf$/i, `/generated/${toKebabCase(r)}.hab`)),
        e.toString());
  } catch {
    let [e, r = ""] = a.split("?");
    let i = e.replace(/\\/g, "/").match(/^(.*)\/local_include\/([^/]+)\.swf$/i);
    if (i == null) return null;
    let n = i[1] ?? "";
    let o = i[2] ?? "";
    return o === "" ? null : `${n}/generated/${toKebabCase(o)}.hab${r ? `?${r}` : ""}`;
  }
>>>>>>> new release
}
__name(toGeneratedBundleUrl, "toGeneratedBundleUrl");
