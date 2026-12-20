var CacheClass;
var AssetCache;
var initCache = __esm(() => {
  "use strict";

  initWarn();
  initConvertToList();
  CacheClass = class {
    static {
      __name(this, "CacheClass");
    }
    constructor() {
      this._parsers = [];
      this._cache = new Map();
      this._cacheMap = new Map();
    }
    reset() {
      this._cacheMap.clear();
      this._cache.clear();
    }
    has(e) {
      return this._cache.has(e);
    }
    get(e) {
      let t = this._cache.get(e);
      if (!t) {
        warn(`[Assets] Asset id ${e} was not found in the Cache`);
      }
      return t;
    }
    set(e, t) {
      let r = convertToList(e);
      let a;
      for (let i = 0; i < this.parsers.length; i++) {
        let f = this.parsers[i];
        if (f.test(t)) {
          a = f.getCacheableAssets(r, t);
          break;
        }
      }
      let map = new Map(Object.entries(a || {}));
      if (!a) {
        r.forEach((c) => {
          map.set(c, t);
        });
      }
      let o = [...map.keys()];
      let d = { cacheKeys: o, keys: r };
      r.forEach((c) => {
        this._cacheMap.set(c, d);
      });
      o.forEach((c) => {
        let f = a ? a[c] : t;
        if (this._cache.has(c) && this._cache.get(c) !== f) {
          warn("[Cache] already has key:", c);
        }
        this._cache.set(c, map.get(c));
      });
    }
    remove(e) {
      if (!this._cacheMap.has(e)) {
        warn(`[Assets] Asset id ${e} was not found in the Cache`);
        return;
      }
      let t = this._cacheMap.get(e);
      t.cacheKeys.forEach((a) => {
        this._cache.delete(a);
      });
      t.keys.forEach((a) => {
        this._cacheMap.delete(a);
      });
    }
    get parsers() {
      return this._parsers;
    }
  };
  AssetCache = new CacheClass();
});
