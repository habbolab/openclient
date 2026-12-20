var NavigatorCache = class NavigatorCache {
  static {
    __name(this, "NavigatorCache");
  }
  static EXPIRATION_TIME = 4 * 1e3;
  _entriesByKey = new globalThis.Map();
  put(key, searchResultContainer) {
    this.removeExpiredEntries();
    let timer = getTimer();
    this._entriesByKey.set(key, new NavigatorCacheEntry(key, searchResultContainer, timer, this.expiresAt(timer)));
  }
  getEntry(key) {
    let entry = this._entriesByKey.get(key) ?? null;
    return entry == null ? null : entry.hasExpired(getTimer()) ? (this._entriesByKey.delete(key), null) : entry.payload;
  }
  removeEntry(key) {
    this._entriesByKey.delete(key);
  }
  removeExpiredEntries() {
    let timer = getTimer();
    for (let [key, entry] of this._entriesByKey.entries())
      if (entry == null || entry.hasExpired(timer)) {
        this._entriesByKey.delete(key);
      }
  }
  expiresAt(createdAt) {
    return createdAt + NavigatorCache.EXPIRATION_TIME;
  }
};
