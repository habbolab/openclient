async function loadAssetLibraryHandles(i) {
  let e = [];
  for (let t of i) e.push(await t.load());
  return e;
}
__name(loadAssetLibraryHandles, "loadAssetLibraryHandles");
