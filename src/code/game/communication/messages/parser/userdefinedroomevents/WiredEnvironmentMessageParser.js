var WiredEnvironmentMessageParser = class {
  static {
    __name(this, "WiredEnvironmentMessageParser");
  }
  _enabledAchievements = null;
  _hasClickUserWired = false;
  flush() {
    this._hasClickUserWired = false;
    this._enabledAchievements = null;
    return true;
  }
  parse(e) {
    this._hasClickUserWired = e.readBoolean();
    this._enabledAchievements = [];
    if (e.bytesAvailable > 0) {
      let t = e.readInteger();
      for (let r = 0; r < t; r += 1) this._enabledAchievements.push(e.readString());
    }
    // patch 080-protocol-140-compat
    if (e.bytesAvailable >= 4) {
      let t = e.readInteger();
      for (let r = 0; r < t; r += 1) e.readString();
    }
    if (e.bytesAvailable > 0) {
      e.readBoolean();
    }
    // end patch 080-protocol-140-compat
    return true;
  }
  get hasClickUserWired() {
    return this._hasClickUserWired;
  }
  get enabledAchievements() {
    return this._enabledAchievements;
  }
};
