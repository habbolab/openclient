function collectAssetNames(i) {
  let e = new Set();
  for (let t of i) e.add(t.name);
  return e;
}
__name(collectAssetNames, "collectAssetNames");
