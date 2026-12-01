function createAssetLibraryHandle(i, e, t = true) {
  let r = null;
  let a = null;
  return {
    name: i,
    get() {
      return r;
    },
    load() {
      if (r != null) return Promise.resolve(r);
      if (a != null) return a;
      let s = globalThis.__habboResolveAssetLibraryUrl?.(e, i) ?? e;
      a = loadAssetLibraryFromUrl(s, i, t)
        .then((o) => {
          r = o;
          return o;
        })
        .catch((o) => {
          throw ((a = null), o);
        });
      return a;
    },
    reset() {
      r?.dispose();
      r = null;
      a = null;
    },
  };
}
__name(createAssetLibraryHandle, "createAssetLibraryHandle");
