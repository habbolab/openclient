var WiredEnvironmentMessageParser = class {
  static {
    __name(this, "WiredEnvironmentMessageParser");
  }
  _enabledAchievements = null;
  _allowedInputKeys = null;
  _hasClickUserWired = false;
  _requiresSafetyWarning = false;
  flush() {
    this._hasClickUserWired = false;
    this._enabledAchievements = null;
    this._allowedInputKeys = null;
    this._requiresSafetyWarning = false;
    return true;
  }
  parse(wrapper) {
    this._hasClickUserWired = wrapper.readBoolean();
    this._enabledAchievements = [];
    if (wrapper.bytesAvailable > 0) {
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i += 1) this._enabledAchievements.push(wrapper.readString());
    }
    this._allowedInputKeys = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._allowedInputKeys.push(wrapper.readString());
    this._requiresSafetyWarning = wrapper.bytesAvailable > 0 && wrapper.readBoolean();
    return true;
  }
  get requiresSafetyWarning() {
    return this._requiresSafetyWarning;
  }
  get enabledAchievements() {
    return this._hasClickUserWired;
  }
  get hasClickUserWired() {
    return this._hasClickUserWired;
  }
  get enabledAchievementNames() {
    return this._enabledAchievements;
  }
};
