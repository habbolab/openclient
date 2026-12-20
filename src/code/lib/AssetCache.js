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
    has(key) {
      return this._cache.has(key);
    }
    get(key) {
      let asset = this._cache.get(key);
      if (!asset) {
        warn(`[Assets] Asset id ${key} was not found in the Cache`);
      }
      return asset;
    }
    set(keyOrKeys, value) {
      let keys = convertToList(keyOrKeys);
      let cacheableAssets;
      for (let i = 0; i < this.parsers.length; i++) {
        let parser = this.parsers[i];
        if (parser.test(value)) {
          cacheableAssets = parser.getCacheableAssets(keys, value);
          break;
        }
      }
      let map = new Map(Object.entries(cacheableAssets || {}));
      if (!cacheableAssets) {
        keys.forEach((key) => {
          map.set(key, value);
        });
      }
      let cacheKeys = [...map.keys()];
      let cacheEntry = { cacheKeys, keys };
      keys.forEach((key) => {
        this._cacheMap.set(key, cacheEntry);
      });
      cacheKeys.forEach((cacheKey) => {
        let expected = cacheableAssets ? cacheableAssets[cacheKey] : value;
        if (this._cache.has(cacheKey) && this._cache.get(cacheKey) !== expected) {
          warn("[Cache] already has key:", cacheKey);
        }
        this._cache.set(cacheKey, map.get(cacheKey));
      });
    }
    remove(key) {
      if (!this._cacheMap.has(key)) {
        warn(`[Assets] Asset id ${key} was not found in the Cache`);
        return;
      }
      let entry = this._cacheMap.get(key);
      entry.cacheKeys.forEach((cacheKey) => {
        this._cache.delete(cacheKey);
      });
      entry.keys.forEach((key) => {
        this._cacheMap.delete(key);
      });
    }
    get parsers() {
      return this._parsers;
    }
  };
  AssetCache = new CacheClass();
});
