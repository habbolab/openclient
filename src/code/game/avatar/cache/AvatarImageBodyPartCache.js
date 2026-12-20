var AvatarImageBodyPartCache = class {
  static {
    __name(this, "AvatarImageBodyPartCache");
  }
  _cache = new HabboMap();
  _currentAction = null;
  _currentDirection = 0;
  _disposed = false;
  setAction(currentAction, t) {
    if (this._currentAction == null) {
      this._currentAction = currentAction;
    }
    this.getActionCache(this._currentAction)?.setLastAccessTime(t);
    this._currentAction = currentAction;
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
        let value = this._cache.getValue(r);
        if (value != null && t - value.getLastAccessTime() >= e) {
          value.dispose();
          this._cache.remove(r);
        }
      }
  }
  getAction() {
    return this._currentAction;
  }
  setDirection(currentDirection) {
    this._currentDirection = currentDirection;
  }
  getDirection() {
    return this._currentDirection;
  }
  getActionCache(activeActionData = null) {
    if (this._currentAction == null && activeActionData == null) return null;
    let t = activeActionData ?? this._currentAction;
    return t == null
      ? null
      : t.overridingAction !== ""
        ? (this._cache.getValue(t.overridingAction) ?? null)
        : (this._cache.getValue(t.id) ?? null);
  }
  updateActionCache(activeActionData, avatarImageActionCache) {
    let r = activeActionData.overridingAction !== "" ? activeActionData.overridingAction : activeActionData.id;
    this._cache.remove(r);
    this._cache.add(r, avatarImageActionCache);
  }
};
