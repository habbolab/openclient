var AvatarImageBodyPartCache = class {
  static {
    __name(this, "AvatarImageBodyPartCache");
  }
  _cache = new HabboMap();
  _currentAction = null;
  _currentDirection = 0;
  _disposed = false;
  setAction(e, t) {
    if (this._currentAction == null) {
      this._currentAction = e;
    }
    this.getActionCache(this._currentAction)?.setLastAccessTime(t);
    this._currentAction = e;
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._cache.getKeys()) this._cache.getValue(e)?.dispose();
      this._cache.dispose();
      this._currentAction = null;
      this._currentDirection = 0;
      this._disposed = true;
    }
  }
  disposeActions(e, t) {
    if (!this._disposed)
      for (let r of this._cache.getKeys()) {
        let a = this._cache.getValue(r);
        if (a != null && t - a.getLastAccessTime() >= e) {
          a.dispose();
          this._cache.remove(r);
        }
      }
  }
  getAction() {
    return this._currentAction;
  }
  setDirection(e) {
    this._currentDirection = e;
  }
  getDirection() {
    return this._currentDirection;
  }
  getActionCache(e = null) {
    if (this._currentAction == null && e == null) return null;
    let t = e ?? this._currentAction;
    return t == null
      ? null
      : t.overridingAction !== ""
        ? (this._cache.getValue(t.overridingAction) ?? null)
        : (this._cache.getValue(t.id) ?? null);
  }
  updateActionCache(e, t) {
    let r = e.overridingAction !== "" ? e.overridingAction : e.id;
    this._cache.remove(r);
    this._cache.add(r, t);
  }
};
