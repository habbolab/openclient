function resolveAssetSourceName(assets, name) {
  let currentName = name;
  let hopsLeft = 8;
  for (; hopsLeft-- > 0;) {
    let source = assets[currentName]?.source;
    if (typeof source != "string" || source === "" || source === currentName) return currentName;
    currentName = source;
  }
  return currentName;
}
__name(resolveAssetSourceName, "resolveAssetSourceName");
