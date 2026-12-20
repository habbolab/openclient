var AvatarImageBodyPartCache = class {
  static {
    __name(this, "AvatarImageBodyPartCache");
  }
  _cache = new HabboMap();
  _currentAction = null;
  _currentDirection = 0;
  _disposed = false;
  setAction(currentAction, lastAccessTime) {
    if (this._currentAction == null) {
      this._currentAction = currentAction;
    }
    this.getActionCache(this._currentAction)?.setLastAccessTime(lastAccessTime);
    this._currentAction = currentAction;
  }
  dispose() {
    if (!this._disposed) {
      for (let actionKey of this._cache.getKeys()) this._cache.getValue(actionKey)?.dispose();
      this._cache.dispose();
      this._currentAction = null;
      this._currentDirection = 0;
      this._disposed = true;
    }
  }
  disposeActions(maxAge, currentTime) {
    if (!this._disposed)
      for (let actionKey of this._cache.getKeys()) {
        let value = this._cache.getValue(actionKey);
        if (value != null && currentTime - value.getLastAccessTime() >= maxAge) {
          value.dispose();
          this._cache.remove(actionKey);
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
    let actionData = activeActionData ?? this._currentAction;
    return actionData == null
      ? null
      : actionData.overridingAction !== ""
        ? (this._cache.getValue(actionData.overridingAction) ?? null)
        : (this._cache.getValue(actionData.id) ?? null);
  }
  updateActionCache(activeActionData, avatarImageActionCache) {
    let actionKey = activeActionData.overridingAction !== "" ? activeActionData.overridingAction : activeActionData.id;
    this._cache.remove(actionKey);
    this._cache.add(actionKey, avatarImageActionCache);
  }
};
