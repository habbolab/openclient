var NavigatorCache = class NavigatorCache {
  static {
    __name(this, "NavigatorCache");
  }
  static EXPIRATION_TIME = 4 * 1e3;
  _entriesByKey = new globalThis.Map();
  put(e, searchResultContainer) {
    this.removeExpiredEntries();
    let timer = getTimer();
    this._entriesByKey.set(e, new NavigatorCacheEntry(e, searchResultContainer, timer, this.expiresAt(timer)));
  }
  getEntry(e) {
    let t = this._entriesByKey.get(e) ?? null;
    return t == null ? null : t.hasExpired(getTimer()) ? (this._entriesByKey.delete(e), null) : t.payload;
  }
  removeEntry(e) {
    this._entriesByKey.delete(e);
  }
  removeExpiredEntries() {
    let timer = getTimer();
    for (let [t, r] of this._entriesByKey.entries())
      if (r == null || r.hasExpired(timer)) {
        this._entriesByKey.delete(t);
      }
  }
  expiresAt(e) {
    return e + NavigatorCache.EXPIRATION_TIME;
  }
};
