var AvatarImageActionCache = class {
  static {
    __name(this, "AvatarImageActionCache");
  }
  _cache = new HabboMap();
  _lastAccessTime = 0;
  constructor() {
    this.setLastAccessTime(getTimer());
  }
  dispose() {
    for (let e of this._cache.getValues()) e?.dispose();
    this._cache.dispose();
    this._lastAccessTime = 0;
  }
  getDirectionCache(e) {
    return this._cache.getValue(String(e)) ?? null;
  }
  updateDirectionCache(e, avatarImageDirectionCache) {
    this._cache.remove(String(e));
    this._cache.add(String(e), avatarImageDirectionCache);
  }
  setLastAccessTime(lastAccessTime) {
    this._lastAccessTime = lastAccessTime;
  }
  getLastAccessTime() {
    return this._lastAccessTime;
  }
};
