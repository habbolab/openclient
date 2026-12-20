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
    for (let directionCache of this._cache.getValues()) directionCache?.dispose();
    this._cache.dispose();
    this._lastAccessTime = 0;
  }
  getDirectionCache(direction) {
    return this._cache.getValue(String(direction)) ?? null;
  }
  updateDirectionCache(direction, avatarImageDirectionCache) {
    this._cache.remove(String(direction));
    this._cache.add(String(direction), avatarImageDirectionCache);
  }
  setLastAccessTime(lastAccessTime) {
    this._lastAccessTime = lastAccessTime;
  }
  getLastAccessTime() {
    return this._lastAccessTime;
  }
};
