function resolveAssetSourceName(i, e) {
  let t = e;
  let r = 8;
  for (; r-- > 0;) {
    let source = i[t]?.source;
    if (typeof source != "string" || source === "" || source === t) return t;
    t = source;
  }
  return t;
}
__name(resolveAssetSourceName, "resolveAssetSourceName");
