function resolveAssetSourceName(i, e) {
  let t = e;
  let r = 8;
  for (; r-- > 0;) {
    let a = i[t]?.source;
    if (typeof a != "string" || a === "" || a === t) return t;
    t = a;
  }
  return t;
}
__name(resolveAssetSourceName, "resolveAssetSourceName");
