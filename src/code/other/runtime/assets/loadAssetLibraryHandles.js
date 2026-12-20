async function loadAssetLibraryHandles(handles) {
  let libraries = [];
  for (let handle of handles) libraries.push(await handle.load());
  return libraries;
}
__name(loadAssetLibraryHandles, "loadAssetLibraryHandles");
